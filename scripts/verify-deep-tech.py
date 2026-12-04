import json
import os
import sys
import time
import urllib.request
from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
OUT_DIR = r"d:\revalue\screenshots\deep-tech"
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

        # Desktop 1440px live E2E + screenshots
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        page.on(
            "console",
            lambda msg: report["console_errors"].append(msg.text) if msg.type == "error" else None,
        )

        # 1. Space-to-Kit Configurator (/kit-builder)
        page.goto(BASE + "/kit-builder", wait_until="networkidle")
        page.wait_for_timeout(200)
        shot_kit = os.path.join(OUT_DIR, "kit-builder-1440px.png")
        page.screenshot(path=shot_kit, full_page=True)
        report["screenshots"].append(shot_kit)

        # Load entire kit into Quote Basket -> verify live volumetric Lorry Gauge inside drawer
        page.get_by_role("button", name="Add all to Quote Basket").click()
        page.wait_for_timeout(300)
        shot_basket = os.path.join(OUT_DIR, "quote-basket-lorry-1440px.png")
        page.screenshot(path=shot_basket)
        report["screenshots"].append(shot_basket)
        report["checks"]["kit_loaded_with_lorry_fill"] = page.locator("text=m³").first.is_visible()

        # 2. Bilingual / Fuzzy typo search ("stanless worktabel" & "peti sejuk")
        page.goto(BASE + "/marketplace?q=stanless+worktabel", wait_until="networkidle")
        report["checks"]["fuzzy_typo_found_worktables"] = page.locator("text=RV-3001").first.is_visible()

        page.goto(BASE + "/marketplace?q=peti+sejuk", wait_until="networkidle")
        report["checks"]["bahasa_synonym_found_chillers"] = page.locator("text=REF-201").first.is_visible()

        # 3. PDP 3D Doorway/Lift Fit + Valuation/ESG + DPP Seal
        page.goto(
            BASE + "/marketplace/stainless-steel-worktables-with-undershelf-150cm",
            wait_until="networkidle",
        )
        page.locator("text=3D doorway").scroll_into_view_if_needed()
        page.wait_for_timeout(200)
        shot_pdp = os.path.join(OUT_DIR, "pdp-spatial-esg-1440px.png")
        page.screenshot(path=shot_pdp)
        report["screenshots"].append(shot_pdp)
        report["checks"]["pdp_dpp_seal_visible"] = page.locator("text=DPP-RV-3001-").first.is_visible()
        report["checks"]["pdp_spatial_fit_visible"] = page.locator("text=Fits assembled").first.is_visible()

        # 4. Seller Studio Smart WhatsApp NLP extraction
        page.goto(BASE + "/sell", wait_until="networkidle")
        page.get_by_role("button", name="Load sample Malaysian WhatsApp text").click()
        page.get_by_role("button", name="Extract & auto-fill").click()
        page.wait_for_timeout(200)
        shot_sell = os.path.join(OUT_DIR, "seller-studio-nlp-1440px.png")
        page.screenshot(path=shot_sell)
        report["screenshots"].append(shot_sell)
        report["checks"]["seller_nlp_extracted_3_lots"] = page.locator(
            "text=Extracted 3 structured lot(s)"
        ).is_visible()

        # 5. Yes Sales AI Intelligence & Hunt Playbook
        page.goto(BASE + "/yes-sales", wait_until="networkidle")
        page.get_by_role("button", name="AI Intelligence").click()
        page.wait_for_timeout(250)
        shot_ai = os.path.join(OUT_DIR, "yes-sales-ai-intelligence-1440px.png")
        page.screenshot(path=shot_ai, full_page=True)
        report["screenshots"].append(shot_ai)
        report["checks"]["yes_sales_playbook_visible"] = page.locator(
            "text=Unit-Economics Optimizer"
        ).is_visible()

        # 6. Mobile 390px overflow check on /kit-builder & /sell
        ctx_m = browser.new_context(viewport={"width": 390, "height": 844})
        pm = ctx_m.new_page()
        for route in ["/kit-builder", "/sell", "/marketplace?q=peti+sejuk"]:
            pm.goto(BASE + route, wait_until="networkidle")
            dims = pm.evaluate(
                "() => ({ s: document.documentElement.scrollWidth, i: window.innerWidth })"
            )
            if dims["s"] > dims["i"] + 1:
                report["overflow_failures"].append({"route": route, **dims})
        pm.goto(BASE + "/kit-builder", wait_until="networkidle")
        shot_kit_m = os.path.join(OUT_DIR, "kit-builder-390px.png")
        pm.screenshot(path=shot_kit_m)
        report["screenshots"].append(shot_kit_m)

        ctx_m.close()
        ctx.close()
        browser.close()

    print(json.dumps(report, indent=2))
    if report["overflow_failures"] or report["console_errors"] or not all(report["checks"].values()):
        sys.exit(1)


if __name__ == "__main__":
    main()
