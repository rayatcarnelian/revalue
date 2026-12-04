import json
import os
import sys
import time
import urllib.request
from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
OUT_DIR = r"d:\revalue\screenshots\sprint-a"
os.makedirs(OUT_DIR, exist_ok=True)


def wait_for_server(timeout_s: int = 45) -> None:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(BASE, timeout=3) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.8)
    raise RuntimeError("Dev server did not become ready on http://localhost:3000")


def launch_browser(pw):
    chrome_paths = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    ]
    for exe in chrome_paths:
        if os.path.exists(exe):
            return pw.chromium.launch(executable_path=exe, headless=True)
    return pw.chromium.launch(headless=True)


def main():
    wait_for_server()
    report = {
        "viewports_checked": [],
        "overflow_failures": [],
        "console_errors": [],
        "interactions": {},
        "screenshots": [],
    }

    with sync_playwright() as pw:
        browser = launch_browser(pw)

        # 1. Multi-viewport layout, overflow & screenshot sweep (1440px, 768px, 390px)
        screens = [
            ("home", "/"),
            ("marketplace", "/marketplace"),
            ("pdp-inspected", "/marketplace/stainless-steel-worktables-with-undershelf-150cm"),
            ("pdp-placeholder", "/marketplace/oak-and-steel-bar-stools-set-of-12"),
            ("clearances", "/clearances"),
            ("yes-sales", "/yes-sales"),
        ]
        viewports = [
            ("1440", 1440, 900),
            ("768", 768, 1024),
            ("390", 390, 844),
        ]

        for vp_label, w, h in viewports:
            ctx = browser.new_context(viewport={"width": w, "height": h})
            page = ctx.new_page()
            page.on(
                "console",
                lambda msg, vp=vp_label: report["console_errors"].append(
                    f"[{vp}] {msg.type}: {msg.text}"
                )
                if msg.type == "error"
                else None,
            )

            for name, route in screens:
                resp = page.goto(BASE + route, wait_until="networkidle")
                status = resp.status if resp else 0
                page.wait_for_timeout(250)
                dims = page.evaluate(
                    "() => ({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth })"
                )
                overflow = dims["scrollW"] > dims["innerW"] + 1
                entry = {
                    "screen": name,
                    "route": route,
                    "viewport": f"{w}x{h}",
                    "status": status,
                    "scrollWidth": dims["scrollW"],
                    "innerWidth": dims["innerW"],
                    "overflow": overflow,
                }
                report["viewports_checked"].append(entry)
                if overflow:
                    report["overflow_failures"].append(entry)

                # Save screenshots for key combinations (scroll first when full_page so lazy images decode)
                if vp_label in ("1440", "390") or name in ("home", "marketplace", "pdp-inspected"):
                    shot_path = os.path.join(OUT_DIR, f"{name}-{vp_label}px.png")
                    full_page = name in ("home", "pdp-inspected") and vp_label == "1440"
                    if full_page:
                        page.evaluate(
                            """async () => {
                                for (let y = 0; y < document.body.scrollHeight; y += 600) {
                                  window.scrollTo(0, y);
                                  await new Promise(r => setTimeout(r, 90));
                                }
                                window.scrollTo(0, 0);
                                await new Promise(r => setTimeout(r, 150));
                            }"""
                        )
                    page.screenshot(path=shot_path, full_page=full_page)
                    report["screenshots"].append(shot_path)

            # Capture mobile menu drawer screenshot at 390px
            if vp_label == "390":
                page.goto(BASE + "/", wait_until="networkidle")
                page.get_by_role("button", name="Open navigation menu").click()
                page.wait_for_timeout(250)
                drawer_shot = os.path.join(OUT_DIR, "mobile-menu-390px.png")
                page.screenshot(path=drawer_shot)
                report["screenshots"].append(drawer_shot)

            ctx.close()

        # 2. Functional E2E interaction verification on Desktop (1440x900)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        # 2a. Hero search -> Marketplace URL query
        page.goto(BASE + "/", wait_until="networkidle")
        page.fill("#hero-search-q", "stainless")
        page.locator("form[aria-label='Search marketplace demonstration catalog'] button[type='submit']").click()
        page.wait_for_url("**/marketplace?q=stainless**")
        page.wait_for_load_state("networkidle")
        cards_count = page.locator("article").count()
        report["interactions"]["hero_search_stainless_results"] = cards_count

        # 2b. Save two items + Compare two items -> verify /saved and /compare
        save_btns = page.locator("button[title='Save asset']")
        compare_btns = page.locator("button[title='Compare asset']")
        save_btns.nth(0).click()
        compare_btns.nth(0).click()
        compare_btns.nth(1).click()
        page.wait_for_timeout(300)

        page.goto(BASE + "/compare", wait_until="networkidle")
        compare_shot = os.path.join(OUT_DIR, "compare-1440px.png")
        page.screenshot(path=compare_shot)
        report["screenshots"].append(compare_shot)
        report["interactions"]["compare_columns_rendered"] = (
            page.locator("thead th").count() - 1
        )

        page.goto(BASE + "/saved", wait_until="networkidle")
        report["interactions"]["saved_cards_rendered"] = page.locator("article").count()

        # 2c. PDP Lightbox + Asset Passport + Quotation Inquiry submission -> Yes Sales check
        page.goto(
            BASE + "/marketplace/stainless-steel-worktables-with-undershelf-150cm",
            wait_until="networkidle",
        )
        page.get_by_role("button", name="Fullscreen", exact=True).click()
        page.wait_for_timeout(200)
        lightbox_visible = page.get_by_role("button", name="Close fullscreen viewer").is_visible()
        page.keyboard.press("Escape")
        page.wait_for_timeout(200)
        report["interactions"]["lightbox_open_and_escape_close"] = (
            lightbox_visible
            and not page.get_by_role("button", name="Close fullscreen viewer").is_visible()
        )

        page.get_by_role("button", name="Request quotation").first.click()
        page.wait_for_timeout(200)
        page.fill("#inq-name", "Playwright QA Tester")
        page.fill("#inq-biz", "Selera QA Kitchen (Demo)")
        page.fill("#inq-email", "qa-demo@example.com")
        page.fill("#inq-phone", "012-1112222")
        page.fill("#inq-msg", "Requesting a demonstration viewing and non-binding quotation for 4 worktables.")
        inquiry_modal_shot = os.path.join(OUT_DIR, "inquiry-dialog-1440px.png")
        page.screenshot(path=inquiry_modal_shot)
        report["screenshots"].append(inquiry_modal_shot)

        page.get_by_role("button", name="Record demonstration inquiry").click()
        page.wait_for_selector("text=Recorded locally as INQ-")
        journey_shot = os.path.join(OUT_DIR, "buyer-journey-1440px.png")
        page.screenshot(path=journey_shot)
        report["screenshots"].append(journey_shot)
        report["interactions"]["inquiry_recorded_and_journey_shown"] = True

        # Verify inquiry appears in /yes-sales
        page.goto(BASE + "/yes-sales", wait_until="networkidle")
        report["interactions"]["inquiry_visible_in_yes_sales"] = page.locator(
            "text=Selera QA Kitchen (Demo)"
        ).first.is_visible()

        # 2d. Security check: withheld listing renders 404 NotFound boundary and never exposes private text
        resp_withheld = page.goto(
            BASE + "/marketplace/undercounter-stainless-shelving-pending",
            wait_until="networkidle",
        )
        report["interactions"]["withheld_listing_http_status"] = (
            resp_withheld.status if resp_withheld else 0
        )
        report["interactions"]["withheld_listing_blocked_not_found_ui"] = page.locator(
            "text=404 · Record not available"
        ).is_visible()
        report["interactions"]["withheld_listing_zero_private_leak"] = (
            page.locator("text=awaiting seller authorization").count() == 0
        )

        ctx.close()
        browser.close()

    out_json = os.path.join(OUT_DIR, "verification-results.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print(json.dumps(report, indent=2))
    if report["overflow_failures"] or report["console_errors"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
