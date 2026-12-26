from __future__ import annotations

import json
import os
from pathlib import Path
import re

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE_URL = os.environ.get("BASE_URL", "http://0.0.0.0:8765")
RESULT = Path(os.environ.get("RESULT_PATH", str(ROOT / "tests" / "browser_result.json")))


def main() -> None:
    errors: list[str] = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, args=["--no-sandbox"])
        page = browser.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        # El brain local es la unidad de prueba; no depende de GitHub.
        page.route("https://raw.githubusercontent.com/**", lambda route: route.abort())
        page.goto(BASE_URL.rstrip("/") + "/index.html", wait_until="domcontentloaded")
        page.wait_for_function(
            "window.DOCTOR_BRAIN && window.DOCTOR_BRAIN.get() && "
            "window.DOCTOR_BRAIN.get().axioms && window.__brainHooked",
            timeout=15000,
        )
        context = page.evaluate(
            """() => {
              const brain = DOCTOR_BRAIN.get();
              const reflection = brain.reflection_qa[0];
              const factual = brain.axioms.find(ax =>
                (ax.source_url || '').includes('Q11982'));
              return {
                gen: brain.gen,
                reflectionQuestion: reflection && reflection.question,
                reflectionAnswer: reflection && reflection.answer,
                reflectionSource: reflection && reflection.source_uri,
                factualText: factual && factual.text,
                factualSource: factual && factual.source_url
              };
            }"""
        )
        assert context["reflectionQuestion"], context
        assert context["factualText"], context

        reflected = page.evaluate(
            "question => generateResponse(question)", context["reflectionQuestion"]
        )
        assert reflected["kind"] == "reflection", reflected
        assert reflected["text"] == context["reflectionAnswer"], reflected
        assert reflected["source"] == context["reflectionSource"], reflected
        formula = re.search(r"<<([\s\S]+?)>>", context["reflectionQuestion"]).group(1)
        paraphrase = (
            f"Reflexión local: clasifica <<{formula}>> como SAT o UNSAT "
            "y justifica con la prueba."
        )
        paraphrased = page.evaluate(
            "question => generateResponse(question)", paraphrase
        )
        assert paraphrased["kind"] == "reflection", paraphrased
        assert paraphrased["text"] == context["reflectionAnswer"], paraphrased

        factual = page.evaluate(
            "question => generateResponse(question)", context["factualText"]
        )
        assert factual["fromBrain"] is True, factual
        assert factual["source"] == context["factualSource"], factual
        assert factual["delta"] is True, factual

        unknown = page.evaluate(
            "() => generateResponse('¿Es satisfacible la fórmula <<(x1)>>?')"
        )
        assert unknown["needsClarification"] is True, unknown

        # Ejecuta el mismo manejador de la interfaz y comprueba HTML renderizado.
        page.evaluate(
            """() => {
              document.getElementById('ta').value = '5+5?';
              sendMessage();
            }"""
        )
        messages = page.locator("#messages").inner_html()
        assert "5+5 = 10" in messages, messages
        assert not errors, errors

        result = {
            "browser": "chromium",
            "base_url": BASE_URL,
            "gen": context["gen"],
            "reflection": reflected,
            "paraphrase_reused": paraphrased["kind"] == "reflection",
            "factual": factual,
            "unknown_abstained": unknown["needsClarification"],
            "ui_math_rendered": True,
            "page_errors": errors,
            "status": "ok",
        }
        RESULT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(json.dumps(result, ensure_ascii=False, indent=2))
        browser.close()


if __name__ == "__main__":
    main()
