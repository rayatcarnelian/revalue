import json
import os
import sys
import time
import urllib.request
from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
OUT_DIR = r"d:\revalue\screenshots\enterprise-ops"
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
    raise RuntimeError("Dev server not ready on http://localhost:3000")


def launch_browser(pw):
    for exe in [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    ]:
        if os.path.exists(exe):
            return pw.chromium.launch(executable_path=exe, headless=True)
    return pw.chromium.launch(headless=True)


def main():
    wait_for_server()
    report = {"overflow_failures": [], "console_errors": [], "checks": {}, "screenshots": []}

    with sync_playwright() as pw:
        browser = launch_browser(pw)

        # Desktop 1440px E2E + visual screenshots
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        page.on(
            "console",
            lambda msg: report["console_errors"].append(msg.text) if msg.type == "error" else None,
        )

        # 1. Malaysia Commercial Asset Price Index & Interstate Arbitrage Radar
        page.goto(BASE + "/market-index", wait_until="networkidle")
        page.wait_for_timeout(250)
        dims_idx = page.evaluate(
            "() => ({ s: document.documentElement.scrollWidth, i: window.innerWidth })"
        )
        if dims_idx["s"] > dims_idx["i"] + 1:
            report["overflow_failures"].append({"route": "/market-index@1440", **dims_idx})
        report["checks"]["market_index_svg_visible"] = page.locator("svg path").first.is_visible()
        report["checks"]["market_index_arbitrage_visible"] = page.locator(
            "text=Interstate"
        ).first.is_visible()
        shot_idx = os.path.join(OUT_DIR, "market-index-1440px.png")
        page.screenshot(path=shot_idx, full_page=True)
        report["screenshots"].append(shot_idx)

        # 2. Blind Multi-Dealer Reverse-Bid Portal (/bid/BID-401)
        page.goto(BASE + "/bid/BID-401", wait_until="networkidle")
        page.wait_for_timeout(250)
        dims_bid = page.evaluate(
            "() => ({ s: document.documentElement.scrollWidth, i: window.innerWidth })"
        )
        if dims_bid["s"] > dims_bid["i"] + 1:
            report["overflow_failures"].append({"route": "/bid/BID-401@1440", **dims_bid})
        shot_bid = os.path.join(OUT_DIR, "bid-portal-1440px.png")
        page.screenshot(path=shot_bid, full_page=True)
        report["screenshots"].append(shot_bid)

        # Submit live competing wholesale bid RM 3,450
        page.fill("#bid-dealer", "Klang Industrial Recovery (Demo)")
        page.fill("#bid-area", "Klang, Selangor")
        page.fill("#bid-price", "3450")
        page.fill("#bid-days", "2")
        page.fill("#bid-notes", "304 grade verified, inspected welds, lorry available.")
        page.get_by_role("button", name="Seal confidential dealer bid (Demo)").click()
        page.wait_for_selector("text=Blind wholesale bid", timeout=8000)
        report["checks"]["dealer_bid_sealed"] = page.locator("text=RM 3,450").first.is_visible()

        # 3. Yes Sales — Blind Bid Rooms (verify live RM 3,450 bid ranked #1)
        page.goto(BASE + "/yes-sales", wait_until="networkidle")
        page.get_by_role("button", name="Blind Bid Rooms").click()
        page.wait_for_timeout(300)
        report["checks"]["yes_sales_bid_ranked_live"] = page.locator(
            "text=Klang Industrial Recovery (Demo)"
        ).first.is_visible()
        shot_ys_bid = os.path.join(OUT_DIR, "yes-sales-bid-rooms-1440px.png")
        page.screenshot(path=shot_ys_bid, full_page=True)
        report["screenshots"].append(shot_ys_bid)

        # 4. Yes Sales — Deals -> 1-Click 4-Doc Commercial Deal Pack
        page.get_by_role("button", name="Deals").click()
        page.wait_for_timeout(250)
        page.get_by_role("button", name="Deal Pack (4 Docs)").first.click()
        page.wait_for_timeout(250)
        report["checks"]["deal_pack_4_docs_visible"] = (
            page.locator("text=1. Non-Binding Indicative Quotation").is_visible()
            and page.locator("text=2. Anti-Circumvention").is_visible()
            and page.locator("text=3. On-Site Visual Inspection").is_visible()
            and page.locator("text=4. Collection, Transport").is_visible()
        )
        page.locator("text=AUTOMATED DEAL PACK").scroll_into_view_if_needed()
        page.wait_for_timeout(150)
        shot_ys_pack = os.path.join(OUT_DIR, "yes-sales-deal-pack-1440px.png")
        page.screenshot(path=shot_ys_pack, full_page=True)
        report["screenshots"].append(shot_ys_pack)

        # 5. Yes Sales — Zero-Drop SLA Autopilot & Headcount Leverage OS
        page.get_by_role("button", name="SLA Autopilot & OS").click()
        page.wait_for_timeout(300)
        report["checks"]["sla_autopilot_visible"] = page.locator(
            "text=Zero-Drop SLA Autopilot"
        ).first.is_visible()
        report["checks"]["headcount_leverage_visible"] = page.locator(
            "text=Headcount"
        ).first.is_visible()
        shot_ys_auto = os.path.join(OUT_DIR, "yes-sales-autopilot-1440px.png")
        page.screenshot(path=shot_ys_auto, full_page=True)
        report["screenshots"].append(shot_ys_auto)

        # 6. Mobile 390px overflow & responsive capture
        ctx_m = browser.new_context(viewport={"width": 390, "height": 844})
        pm = ctx_m.new_page()
        pm.on(
            "console",
            lambda msg: report["console_errors"].append(f"[mobile] {msg.text}")
            if msg.type == "error"
            else None,
        )
        for route, shot_name in [
            ("/market-index", "market-index-390px.png"),
            ("/bid/BID-401", "bid-portal-390px.png"),
        ]:
            pm.goto(BASE + route, wait_until="networkidle")
            pm.wait_for_timeout(200)
            dims = pm.evaluate(
                "() => ({ s: document.documentElement.scrollWidth, i: window.innerWidth })"
            )
            if dims["s"] > dims["i"] + 1:
                report["overflow_failures"].append({"route": f"{route}@390", **dims})
            shot_m = os.path.join(OUT_DIR, shot_name)
            pm.screenshot(path=shot_m)
            report["screenshots"].append(shot_m)

        browser.close()

    print(json.dumps(report, indent=2))
    if (
        report["overflow_failures"]
        or report["console_errors"]
        or not all(report["checks"].values())
    ):
        sys.exit(1)


if __name__ == "__main__":
    main()
