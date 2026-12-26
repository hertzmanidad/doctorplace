from pathlib import Path
import sys
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "engine"))

import knowledge_sources
import pulse


class FakeResponse:
    def __init__(self, payload):
        self.payload = payload

    def raise_for_status(self):
        return None

    def json(self):
        return self.payload


class SourceAdapterTest(unittest.TestCase):
    def test_wikidata_validation_and_dedup(self):
        payload = {
            "search": [
                {
                    "id": "Q11982",
                    "label": "Fotosíntesis",
                    "description": "proceso biológico que convierte la luz en energía química",
                },
                {"id": "Q1", "label": "Sin descripción"},
                {"id": "invalido", "label": "Entidad", "description": "válida"},
                {
                    "id": "Q11982",
                    "label": "Fotosíntesis",
                    "description": "proceso biológico que convierte la luz en energía química",
                },
            ]
        }
        with patch.object(knowledge_sources.requests, "get", return_value=FakeResponse(payload)):
            items = knowledge_sources.wikidata_concepts(["fotosíntesis"], limit=5)
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["concept_id"], "wikidata:Q11982")
        self.assertEqual(items[0]["source_url"], "https://www.wikidata.org/wiki/Q11982")

    def test_pulse_ingest_keeps_source_url(self):
        concept = {
            "text": "Fotosíntesis: proceso biológico",
            "source": "wikidata",
            "source_url": "https://www.wikidata.org/wiki/Q11982",
            "concept_id": "wikidata:Q11982",
        }
        with patch.object(pulse, "PILOT_MODE", True), \
             patch.object(pulse, "PILOT_MAX_ITEMS", 2), \
             patch.object(pulse, "pick_curiosity_topics", return_value=(["fotosíntesis"], [])), \
             patch.object(pulse, "ingest_wiki", return_value=[]), \
             patch.object(pulse, "wikidata_concepts", return_value=[concept]), \
             patch.object(pulse, "fetch_observer_messages", return_value=[]):
            items, observer = pulse.ingest(None, {})
        self.assertEqual(observer, [])
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["source_url"], concept["source_url"])


if __name__ == "__main__":
    unittest.main()
