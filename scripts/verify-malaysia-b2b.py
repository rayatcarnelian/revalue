import json
import os
import sys
import time
import urllib.request
from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
OUT_DIR = r"d:\revalue\screenshots\sprint-bc"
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
        "e2e": {},
        "screenshots": [],
    }

    with sync_playwright() as pw:
        browser = launch_browser(pw)

        # 1. Responsive & zero-overflow check (1440px, 768px, 390px)
        screens = [
            ("home", "/"),
            ("marketplace-two-tier", "/marketplace"),
            ("marketplace-ondemand", "/marketplace?tier=on-demand-reference"),
            ("pdp-tools", "/marketplace/stainless-steel-worktables-with-undershelf-150cm"),
            ("seller-studio", "/sell"),
            ("yes-sales-desk", "/yes-sales"),
        ]
        viewports = [("1440", 1440, 900), ("768", 768, 1024), ("390", 390, 844)]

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
                page.wait_for_timeout(200)
                dims = page.evaluate(
                    "() => ({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth })"
                )
                overflow = dims["scrollW"] > dims["innerW"] + 1
                entry = {
                    "screen": name,
                    "viewport": f"{w}x{h}",
                    "status": resp.status if resp else 0,
                    "overflow": overflow,
                }
                report["viewports_checked"].append(entry)
                if overflow:
                    report["overflow_failures"].append(entry)

                if vp_label == "1440" or (vp_label == "390" and name in ("home", "marketplace-two-tier", "yes-sales-desk")):
                    shot = os.path.join(OUT_DIR, f"{name}-{vp_label}px.png")
                    page.screenshot(path=shot, full_page=(vp_label == "1440" and name == "home"))
                    report["screenshots"].append(shot)
            ctx.close()

        # 2. End-to-End Malaysia Hunt-and-Quote + Yes Sales Desk Loop
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        # 2a. Zero-Dead-End unlisted custom search -> Submit sourcing quote for Penang
        page.goto(BASE + "/marketplace?q=spiral+mixer+ipoh", wait_until="networkidle")
        report["e2e"]["zero_dead_end_banner_visible"] = page.locator(
            "text=Want us to source"
        ).is_visible()
        page.get_by_role("button", name="Source this for me").click()
        page.wait_for_timeout(200)
        page.fill("#inq-name", "Farah Lim")
        page.fill("#inq-biz", "Ipoh Artisan Bakery (Demo)")
        page.fill("#inq-email", "farah@example.com")
        page.fill("#inq-phone", "016-5551234")
        page.select_option("#inq-region", "penang-northern")
        page.fill("#inq-budget", "4200")
        page.get_by_role("button", name="Submit quote request").click()
        page.wait_for_selector("text=Live inside Yes Sales Sourcing Desk")
        report["e2e"]["custom_sourcing_quote_submitted"] = True

        # 2b. Quote Basket: add 1 Tier-2 smallware item + open drawer
        page.goto(BASE + "/marketplace?q=gasket", wait_until="networkidle")
        page.get_by_role("button", name="Basket", exact=True).first.click()
        page.wait_for_timeout(250)
        page.get_by_role("button", name="Open Quote Basket (1 items)").click()
        page.wait_for_timeout(200)
        basket_shot = os.path.join(OUT_DIR, "quote-basket-1440px.png")
        page.screenshot(path=basket_shot)
        report["screenshots"].append(basket_shot)
        report["e2e"]["quote_basket_item_visible"] = page.locator(
            "text=Commercial chiller magnetic door gaskets"
        ).first.is_visible()

        # 2c. Yes Sales Sourcing Desk -> Find Ipoh Artisan Bakery ticket -> Draft Dealer Hunt -> Deals Kanban -> CSV Import
        page.goto(BASE + "/yes-sales", wait_until="networkidle")
        report["e2e"]["ticket_live_in_sourcing_desk"] = page.locator(
            "text=Ipoh Artisan Bakery (Demo)"
        ).first.is_visible()
        desk_shot = os.path.join(OUT_DIR, "yes-sales-sourcing-desk-1440px.png")
        page.screenshot(path=desk_shot)
        report["screenshots"].append(desk_shot)

        # Click Hunt WA on matched Penang dealer
        page.get_by_role("button", name="Hunt WA").first.click()
        page.wait_for_selector("text=Communications & Supervised Message Drafts")
        report["e2e"]["dealer_hunt_draft_created"] = True

        # Open Deals Kanban
        page.get_by_role("button", name="Deals").click()
        page.wait_for_timeout(200)
        deals_shot = os.path.join(OUT_DIR, "yes-sales-deals-kanban-1440px.png")
        page.screenshot(path=deals_shot)
        report["screenshots"].append(deals_shot)
        report["e2e"]["deals_kanban_loaded"] = page.locator("text=D-301").is_visible()

        # Open Research Imports -> Load sample Grok CSV -> Import
        page.get_by_role("button", name="Research Imports").click()
        page.wait_for_timeout(150)
        page.get_by_role("button", name="Load sample Grok CSV").click()
        page.get_by_role("button", name="Validate & import CSV").click()
        page.wait_for_selector("text=Klang Valley Stainless Buyback Demo 1")
        report["e2e"]["grok_csv_imported"] = True

        # Open Approval Queue and verify pending items
        page.get_by_role("button", name="Approval Queue").click()
        page.wait_for_timeout(200)
        approvals_shot = os.path.join(OUT_DIR, "yes-sales-approvals-1440px.png")
        page.screenshot(path=approvals_shot)
        report["screenshots"].append(approvals_shot)
        report["e2e"]["approval_queue_loaded"] = page.locator("text=Human Approval Queue").is_visible()

        # Open Global Cmd+K Command Menu
        page.keyboard.press("Control+k")
        page.wait_for_timeout(150)
        report["e2e"]["cmd_k_palette_opened"] = page.locator(
            "input[placeholder*='Jump to module']"
        ).is_visible()

        ctx.close()
        browser.close()

    with open(os.path.join(OUT_DIR, "verification-results.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print(json.dumps(report, indent=2))
    if report["overflow_failures"] or report["console_errors"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
