"""End-to-end tests against the served app. No external API or credentials."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url = os.getenv("STOCKLINE_URL", "http://127.0.0.1:8176/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("CHROME_CHANNEL") or None)
    for width in [1280, 390, 320]:
        page = browser.new_page(viewport={"width": width, "height": 900})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(url)
        q = page.locator
        values = q("#summary strong")
        expect(values).to_have_text(["40", "Never", "0"])
        if os.getenv("PREVIEW") and width != 320:
            page.screenshot(path=str(Path(os.environ["PREVIEW"]) / f"stock-{width}.png"),full_page=True)
        assert page.locator('body').evaluate('(b) => b.scrollWidth <= innerWidth')
        line = q("polyline").last
        original = line.get_attribute("points")
        q("#order").uncheck()
        expect(values).to_have_text(["0", "Day 17", "80"])
        expect(q("#shipment")).to_be_hidden()
        assert line.get_attribute("points") == q("polyline").first.get_attribute("points")
        q("#order").check()
        q("#arrival").press("End")
        expect(values).to_have_text(["112", "Day 17", "72"])
        q('[data-days="14"]').click()
        expect(values).to_have_text(["48", "Never", "0"])
        expect(q("#eta")).to_contain_text("after forecast")
        assert len(line.get_attribute("points").split()) == 15
        q("#cursor").press("End")
        expect(q("#inspect")).to_contain_text("Day 14 · 48 units")
        q("#sku").select_option("vase")
        expect(values).to_have_text(["0", "Day 6", "72"])
        q("#rate").press("Home")
        expect(values).to_have_text(["82", "Never", "0"])
        q("#arrival").press("Home")
        q("#quantity").press("End")
        expect(values).to_have_text(["382", "Never", "0"])
        q("#reset").click()
        expect(values).to_have_text(["40", "Never", "0"])
        assert line.get_attribute("points") == original
        q("#chart").click(position={"x":34,"y":60})
        expect(q("#inspect")).to_contain_text("Day 0 · 160 units")
        assert not errors, errors
        print(width, "PASS")
        page.close()
    browser.close()
