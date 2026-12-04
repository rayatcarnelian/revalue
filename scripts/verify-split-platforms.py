import json
import os
import sys
import time
import urllib.error
import urllib.request
from playwright.sync_api import sync_playwright

REVALUE_BASE = "http://localhost:3000"
YESSALES_BASE = "http://localhost:3001"
OUT_DIR = r"d:\revalue\screenshots\split-platforms"
os.makedirs(OUT_DIR, exist_ok=True)


def wait_for_url(url: str, timeout_s: int = 45) -> None:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=3) as resp:
                if resp.status < 500:
                    return
        except urllib.error.HTTPError as err:
            if err.code < 500:
                return
        except Exception:
            time.sleep(0.8)
    raise RuntimeError(f"Server not ready at {url}")


def http_status(url: str) -> int:
    try:
        with urllib.request.urlopen(url, timeout=5) as resp:
            return resp.status
    except urllib.error.HTTPError as err:
        return err.code


def launch_browser(pw):
    for exe in [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    ]:
        if os.path.exists(exe):
            return pw.chromium.launch(executable_path=exe, headless=True)
    return pw.chromium.launch(headless=True)


def main():
    wait_for_url(REVALUE_BASE)
    wait_for_url(YESSALES_BASE)

    report = {"console_errors": [], "checks": {}, "screenshots": []}

    # 1. Hard server boundary checks
    report["checks"]["revalue_blocks_yes_sales_page_404"] = (
        http_status(REVALUE_BASE + "/yes-sales") == 404
    )
    report["checks"]["revalue_blocks_yes_sales_api_404"] = (
        http_status(REVALUE_BASE + "/api/yes-sales/state") == 404
    )
    report["checks"]["yes_sales_blocks_unauthed_api_401"] = (
        http_status(YESSALES_BASE + "/api/yes-sales/state") == 401
    )

    with sync_playwright() as pw:
        browser = launch_browser(pw)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        page.on(
            "console",
            lambda msg: report["console_errors"].append(msg.text) if msg.type == "error" else None,
        )

        # 2. Public ReValue (:3000) renders new logo and has ZERO /yes-sales links
        page.goto(REVALUE_BASE, wait_until="networkidle")
        page.wait_for_timeout(300)
        report["checks"]["revalue_logo_visible"] = page.locator("header img[alt='ReValue']").first.is_visible()
        report["checks"]["revalue_zero_yes_sales_links"] = (
            page.locator("a[href*='yes-sales']").count() == 0
        )
        shot_rv = os.path.join(OUT_DIR, "revalue-home-logo-1440px.png")
        page.screenshot(path=shot_rv)
        report["screenshots"].append(shot_rv)

        # 3. Submit a live dealer bid on Public ReValue (:3000/bid/BID-401)
        page.goto(REVALUE_BASE + "/bid/BID-401", wait_until="networkidle")
        page.fill("#bid-dealer", "SplitSync Steel Traders (Demo)")
        page.fill("#bid-area", "Shah Alam, Selangor")
        page.fill("#bid-price", "3300")
        page.fill("#bid-days", "2")
        page.fill("#bid-notes", "Synced live from ReValue :3000 to Yes Sales :3001.")
        page.get_by_role("button", name="Seal confidential dealer bid (Demo)").click()
        page.wait_for_selector("text=Blind wholesale bid", timeout=8000)
        report["checks"]["revalue_dealer_bid_sealed"] = page.locator("text=RM 3,300").first.is_visible()

        # 4. Private Yes Sales (:3001) shows Founder Login Gate first
        page.goto(YESSALES_BASE, wait_until="networkidle")
        page.wait_for_timeout(250)
        report["checks"]["yes_sales_shows_login_gate"] = page.locator(
            "text=Founder sign-in required"
        ).is_visible()
        report["checks"]["yes_sales_zero_public_header"] = (
            page.locator("text=Explore marketplace").count() == 0
        )
        shot_login = os.path.join(OUT_DIR, "yes-sales-login-1440px.png")
        page.screenshot(path=shot_login)
        report["screenshots"].append(shot_login)

        # 5. Sign in as Founder A and verify live synced RM 3,300 bid from :3000!
        page.get_by_role("button", name="Fill Founder A").click()
        page.get_by_role("button", name="Sign in to Yes Sales OS").click()
        page.wait_for_selector("text=Private Founder OS", timeout=10000)
        page.get_by_role("button", name="Blind Bid Rooms").click()
        page.wait_for_timeout(300)
        report["checks"]["cross_platform_live_sync_verified"] = page.locator(
            "text=SplitSync Steel Traders (Demo)"
        ).first.is_visible()
        shot_authed = os.path.join(OUT_DIR, "yes-sales-authed-1440px.png")
        page.screenshot(path=shot_authed)
        report["screenshots"].append(shot_authed)

        browser.close()

    print(json.dumps(report, indent=2))
    if report["console_errors"] or not all(report["checks"].values()):
        sys.exit(1)


if __name__ == "__main__":
    main()
