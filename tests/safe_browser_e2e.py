from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE_URL = os.environ.get("BASE_URL", "http://0.0.0.0:8766")
RESULT = ROOT / "tests" / "safe_browser_result.json"


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    before = digest(ROOT / "brain.json")
    errors: list[str] = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, args=["--no-sandbox"])
        page = browser.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.route("https://raw.githubusercontent.com/**", lambda route: route.abort())
        page.goto(BASE_URL.rstrip("/") + "/index.html", wait_until="domcontentloaded")
        page.wait_for_function("window.DOCTOR_BRAIN && window.DOCTOR_BRAIN.get()", timeout=15000)
        page.wait_for_function(
            "window.DOCTOR_BACKEND_STATUS && window.DOCTOR_BACKEND_STATUS.status === 'ok'",
            timeout=5000,
        )
        assert page.locator("#safe-evolution-panel").count() == 0
        page.locator("#start-btn").click()
        page.locator("#c").click(position={"x": 20, "y": 20})
        page.wait_for_selector("#chat-panel.show", timeout=5000)
        page.locator("#ta").fill("Hola!")
        page.locator("#send-btn").click()
        page.wait_for_function(
            "document.querySelector('#messages').textContent.includes('Hola. ¿Qué quieres preguntar?')"
        )
        assert not errors, errors
        browser.close()
    after = digest(ROOT / "brain.json")
    assert before == after, "el chat modificó brain.json"
    result = {
        "status": "ok",
        "browser": "chromium",
        "backend_connected": True,
        "panel_visible": False,
        "conversation_visible": True,
        "greeting_answered": True,
        "brain_unchanged": True,
        "page_errors": errors,
    }
    RESULT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
