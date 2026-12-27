import json, re, urllib.parse, urllib.request

def detect_language(text: str) -> tuple[str, str]:
    t = text.strip()
    if re.search(r"[\u4e00-\u9fff]", t):
        return ("zh", "zh-CN")
    if re.search(r"[\u3040-\u30ff]", t):
        return ("ja", "ja-JP")
    if re.search(r"[\uac00-\ud7af]", t):
        return ("ko", "ko-KR")
    if re.search(r"[\u0600-\u06ff]", t):
        return ("ar", "ar-SA")
    if re.search(r"[\u0400-\u04ff]", t):
        return ("ru", "ru-RU")
    low = " " + re.sub(r"[^a-zàáâãäåçèéêëìíîïñòóôõöùúûüýÿ\s]", " ", t.lower()) + " "
    if any(w in low for w in (" the ", " what ", " how ", " why ", " explain ", " hello ", " is ", " are ")) and not any(w in low for w in (" que ", " qué ", " como ", " cómo ", " hola ")):
        return ("en", "en-US")
    if any(w in low for w in (" qu est ", " comment ", " pourquoi ", " bonjour ", " explique ", " avec ", " dans ")) or re.search(r"[àâçèêëîïôûùüÿœ]", low):
        return ("fr", "fr-FR")
    if any(w in low for w in (" was ist ", " wie ", " warum ", " hallo ", " erkläre ", " und ", " der ", " die ", " das ")) or "ß" in low:
        return ("de", "de-DE")
    if any(w in low for w in (" che cos ", " come ", " perché ", " ciao ", " spiega ", " sono ", " della ")):
        return ("it", "it-IT")
    if any(w in low for w in (" o que ", " como ", " por que ", " olá ", " explique ", " você ", " não ")) or re.search(r"[ãõ]", low):
        return ("pt", "pt-PT")
    if any(w in low for w in (" què és ", " com ", " per què ", " hola ", " explica ", " això ", " amb ")) or "l·l" in low:
        return ("ca", "ca-ES")
    return ("es", "es-ES")

def fetch_native_wiki(topic: str, lang: str) -> list[str]:
    facts = []
    try:
        url = f"https://{lang}.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(topic)}"
        req = urllib.request.Request(url, headers={"User-Agent": "AN01-Polyglot/1.0"})
        with urllib.request.urlopen(req, timeout=5) as r:
            ext = json.loads(r.read().decode("utf-8", errors="ignore")).get("extract", "")
            for s in re.split(r"(?<=[.!?。！？])\s*", ext):
                s = re.sub(r"\s+", " ", s).strip()
                if 20 <= len(s) <= 280:
                    facts.append(s)
    except Exception:
        pass
    return facts[:3]

def polish_universal_prose(text: str, lang: str) -> str:
    if not text:
        return ""
    p = re.sub(r"[ \t]+", " ", text).strip()
    p = re.sub(r"\bSAT_100\b", "formal verification", p) if lang != "es" else re.sub(r"\bSAT_100\b", "verificación lógica", p)
    if lang == "es":
        from rae_linguistic_guard import polish_spanish_academic
        return polish_spanish_academic(p)
    if lang == "fr":
        p = re.sub(r"\s*([;:?!])", r" \1", p)
    return p
