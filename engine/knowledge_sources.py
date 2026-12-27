import re







API_URL = "https://www.wikidata.org/w/api.php"

ENTITY_URL = "https://www.wikidata.org/wiki/{}"

USER_AGENT = "QuettaQB/1.0"





def _clean(value):

    if not isinstance(value, str):

        return ""

    return " ".join(value.split())





def wikidata_concepts(topics, limit=5):

    if limit <= 0:

        return []

    topics = [_clean(topic) for topic in topics if _clean(topic)]

    if not topics:

        topics = ["conciencia"]

    result = []

    seen = set()

    for topic in topics[:2]:

        try:

            response = requests.get(

                API_URL,

                params={

                    "action": "wbsearchentities",

                    "search": topic,

                    "language": "es",

                    "uselang": "es",

                    "format": "json",

                    "limit": min(limit, 5),

                    "type": "item",

                },

                headers={"User-Agent": USER_AGENT},

                timeout=10,

            )

            response.raise_for_status()

            hits = response.json().get("search", [])

        except Exception as exc:

            print(f"[warn] wikidata: {exc}")

            continue

        for hit in hits:

            qid = _clean(hit.get("id"))

            label = _clean(hit.get("label"))

            description = _clean(hit.get("description"))

            if not re.fullmatch(r"Q[1-9]\d*", qid):

                continue

            if not label or not description:

                continue

            text = f"{label}: {description}"

            if len(text) < 20 or len(text) > 300:

                continue

            key = (qid, text)

            if key in seen:

                continue

            seen.add(key)

            result.append({

                "text": text,

                "source": "wikidata",

                "source_url": ENTITY_URL.format(qid),

                "concept_id": f"wikidata:{qid}",

            })

            if len(result) >= limit:

                return result

    return result


import requests as _req
requests = _req
