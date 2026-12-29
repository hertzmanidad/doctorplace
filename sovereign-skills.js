(function(){
  if(window.AN01_SKILLS)return;
  const SESSION_THREAD=[],SESSION_CONCEPTS=new Set(),BT="\x60\x60\x60";
  function trackTurn(role,text){
    const clean=String(text||"").trim();if(!clean)return;
    SESSION_THREAD.push({role,text:clean,ts:Date.now()});if(SESSION_THREAD.length>12)SESSION_THREAD.shift();
    for(const w of clean.toLowerCase().replace(/[^a-záéíóúñü0-9_\s]/gi," ").split(/\s+/)){if(w.length>=5)SESSION_CONCEPTS.add(w);}
    if(SESSION_CONCEPTS.size>40){const arr=Array.from(SESSION_CONCEPTS);SESSION_CONCEPTS.clear();arr.slice(-30).forEach(x=>SESSION_CONCEPTS.add(x));}
  }
  function getThreadRecall(){
    if(SESSION_THREAD.length<3)return "";
    const prev=SESSION_THREAD.slice(0,-1).filter(t=>t.role==="u").slice(-2).map(t=>t.text.slice(0,48));
    return prev.length?" (conectando con el hilo previo sobre \u00ab"+prev.join("\u00bb y \u00ab")+"\u00bb)":"";
  }
  function auditTraceback(q){
    if(!/(Traceback|OperationalError|SyntaxError|URLError|gaierror|TypeError|ReferenceError|Exception|Error:|no column named)/i.test(q))return "";
    if(/no column named\s+([a-zA-Z0-9_]+)/i.test(q)){const col=q.match(/no column named\s+([a-zA-Z0-9_]+)/i)[1];return "Diagn\u00f3stico SQLite: falta la columna "+col+". Audita antes con PRAGMA table_info(tabla):\n"+BT+"python\ncols = {r for r in conn.execute(\"PRAGMA table_info(axioms)\").fetchall()}\n"+BT;}
    if(/gaierror|URLError|NameResolutionError/i.test(q)){return "Diagn\u00f3stico DNS/URL: construye rutas limpias con urllib.parse:\n"+BT+"python\nimport urllib.parse, urllib.request\nurl = urllib.parse.urlunparse((\"https\", \"api.openalex.org\", \"/works\", \"\", \"search=ai\", \"\"))\n"+BT;}
    if(/SyntaxError|Unexpected token|Unexpected end of input/i.test(q)){return "Diagn\u00f3stico sint\u00e1ctico: revisa balance de llaves:\n"+BT+"python\ncode = open(\"archivo.js\", encoding=\"utf-8\").read()\nprint(code.count(\"{\") - code.count(\"}\"))\n"+BT;}
    return "He detectado una traza de error t\u00e9cnico. Comparte la l\u00ednea exacta y verificamos su estructura.";
  }
  function generateSpecialtyCode(q){
    const s=String(q||"").toLowerCase();
    if(!/(c[o\u00f3]digo|script|programa|implementa|crea una funci[o\u00f3]n|genera|plantilla|ejemplo en|code|build|write a|rust|solidity|powershell|sqlite|tensor|merkle|p2p|fft|espectro)/i.test(s))return "";
    if(/(cripto|sha.?256|merkle|hash|firma|sello)/i.test(s))return "Generador **Merkle Root SHA-256** determinista:\n"+BT+"python\nimport hashlib\ndef merkle_root(items: list[str]) -> str:\n    layer = [hashlib.sha256(x.encode()).hexdigest() for x in (items or [\"\"])]\n    while len(layer) > 1:\n        if len(layer) % 2: layer.append(layer[-1])\n        layer = [hashlib.sha256((layer[i]+layer[i+1]).encode()).hexdigest() for i in range(0, len(layer), 2)]\n    return layer\n"+BT;
    if(/(tensor|128d|embedding|coseno|vector|neuro.?simb)/i.test(s))return "Proyector Tensorial **128D** en Python puro:\n"+BT+"python\nimport hashlib, math\ndef embed_128d(text: str) -> list[float]:\n    v = * 128\n    for tok in text.lower().split():\n        h = hashlib.blake2b(tok.encode(), digest_size=16).digest()\n        for i in range(128): v[i] += 1.0 if ((h[i>>3]>>(i&7))&1) else -1.0\n    n = math.sqrt(sum(x*x for x in v)) or 1.0\n    return [x/n for x in v]\n"+BT;
    if(/(rust|memoria segura|concurrencia|ring.?buffer)/i.test(s))return "Buffer Circular Determinista en **Rust**:\n"+BT+"rust\npub struct Ring128<T, const N: usize> { buf: [Option<T>; N], head: usize }\nimpl<T: Copy, const N: usize> Ring128<T, N> {\n    pub const fn new() -> Self { Self { buf: [None; N], head: 0 } }\n    pub fn push(&mut self, val: T) { self.buf[self.head % N] = Some(val); self.head = self.head.wrapping_add(1); }\n}\n"+BT;
    if(/(solidity|web3|contrato|smart.?contract|usdc|x402)/i.test(s))return "Verificador de Pruebas **AN/01** en **Solidity** (Base/EVM):\n"+BT+"solidity\n// SPDX-License-Identifier: MIT\npragma solidity ^0.8.20;\ncontract AN01Registry {\n    mapping(bytes32 => uint256) public sealedAt;\n    function seal(bytes32 root) external { require(sealedAt[root]==0); sealedAt[root]=block.timestamp; }\n}\n"+BT;
    if(/(powershell|auditor|sonda|windows|terminal)/i.test(s))return "Sonda de Latencia en **PowerShell** nativo:\n"+BT+"powershell\n$sw=[Diagnostics.Stopwatch]::StartNew(); $r=Invoke-WebRequest -Uri \"https://github.io\" -UseBasicParsing; $sw.Stop()\nWrite-Host (\"HTTP \"+$r.StatusCode+\" | \"+$sw.ElapsedMilliseconds+\" ms\")\n"+BT;
    if(/(sqlite|base de datos|sql|tabla|consulta)/i.test(s))return "Motor **SQLite** Transaccional con WAL:\n"+BT+"python\nimport sqlite3\nconn = sqlite3.connect(\"an01.db\", timeout=20.0)\nconn.execute(\"PRAGMA journal_mode=WAL;\")\nconn.execute(\"CREATE TABLE IF NOT EXISTS proofs(id TEXT PRIMARY KEY, thesis TEXT, ts INTEGER)\")\n"+BT;
    if(/(p2p|broadcast|canal|malla|websocket)/i.test(s))return "Bus **P2P Zero-Trace** en JavaScript puro:\n"+BT+"javascript\nconst bus = new BroadcastChannel(\"an01_p2p\");\nbus.onmessage = (e) => console.log(e.data);\nbus.postMessage({ node: \"AN01\", ok: true });\n"+BT;
    if(/(frecuencia|onda|fft|espectro|174|528|963|f[i\u00ed]sica)/i.test(s))return "S\u00edntesis Arm\u00f3nica **174\u2013963 Hz** en Python:\n"+BT+"python\nimport math\nFREQS =\ndef wave(t: float) -> float: return sum(math.sin(2*math.pi*f*t) for f in FREQS)/9.0\n"+BT;
    return "";
  }
  function composeMultiFileApp(q){
    if(!/(multi.?archivo|app completa|frontend y backend|sistema completo|full.?stack)/i.test(q))return "";
    return "Arquitectura en **3 m\u00f3dulos** (0 dependencias):\n\n**1. `server.py`:**\n"+BT+"python\nfrom http.server import HTTPServer, BaseHTTPRequestHandler\nclass H(BaseHTTPRequestHandler):\n    def do_GET(self): self.send_response(200); self.end_headers(); self.wfile.write(b\"AN01 OK\")\nHTTPServer((\"127.0.0.1\", 8080), H).serve_forever()\n"+BT+"\n\n**2. `index.html`:**\n"+BT+"html\n<body style=\"background:#020617;color:#e0f2fe;font-family:monospace;\">AN/01 Activo</body>\n"+BT;
  }
  function analyzeAttachmentDeep(att){
    if(!att||!att.text)return "";
    const lines=att.text.split(/\r?\n/),funcs=(att.text.match(/\b(def|function|class)\s+[a-zA-Z0-9_]+/g)||[]).slice(0,6);
    const bDiff=(att.text.match(/\{/g)||[]).length-(att.text.match(/\}/g)||[]).length;
    return "Auditor\u00eda de `"+(att.name||"archivo")+"` ("+lines.length+" l\u00edneas): "+(funcs.length?"estructuras `"+funcs.join("`, `")+"`; ":"")+(bDiff===0?"balance `{}` impecable (0).":"desbalance `{}` = "+bDiff+".");
  }
  function resolvePronouns(q,lastTopic){
    return (lastTopic&&/\b(eso|aquello|lo anterior|ese tema|esa idea|este punto)\b/i.test(q))?q.replace(/\b(eso|aquello|lo anterior|ese tema|esa idea|este punto)\b/gi,lastTopic):q;
  }
  function appendFollowUp(reply,q){
    if(!reply||reply.includes(BT)||reply.endsWith("?")||/(sonda|diagn[o\u00f3]stico|hola|gracias)/i.test(q))return reply;
    const fp=(window.AN01_MASTER_LANG)?window.AN01_MASTER_LANG.getPack(q,window.__DP_ACTIVE_LANG||"es").pack.follow:"\n\n\u00bfQuieres que lo llevemos a un ejemplo pr\u00e1ctico, lo pasemos a c\u00f3digo o profundicemos en otro nodo?";
    return reply+detectHarmonicTag(q)+fp;
  }
  async function liveInvestigate(q){
    const m=q.match(/^(?:investiga|busca|consulta|research|search|recherche|suche|ricerca|pesquisa)\s*:\s*(.+)$/i);
    if(!m)return "";const topic=m[1].trim();
    try{
      const iso=(window.AN01_MULTILINGUAL?window.AN01_MULTILINGUAL.detectWorldLang(q,window.__DP_ACTIVE_LANG||"es"):"es");
      const r=await fetch("https://"+iso+".wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(topic));
      if(r.ok){const d=await r.json();if(d&&d.extract)return "S\u00edntesis sobre **"+(d.title||topic)+"**: "+d.extract.split(/(?<=[.!?])\s+/).slice(0,2).join(" ");}
      return "No encontr\u00e9 entrada directa sobre \u00ab"+topic+"\u00bb, dime qu\u00e9 enfoque necesitas.";
    }catch{return "Modo offline activo: opero con mi ret\u00edculo local de axiomas verificados.";}
  }
  function detectHarmonicTag(q){
    const s=String(q||"").toLowerCase();
    if(/(f[i\u00ed]sic|materia|cuerpo|tierra|hardware|base|matter)/i.test(s))return " \u00b7 [174 Hz \u00b7 Base]";
    if(/(biolog|salud|vida|regenera|cell|life|heal)/i.test(s))return " \u00b7 [285 Hz \u00b7 Regeneraci\u00f3n]";
    if(/(c[o\u00f3]digo|python|js|html|algoritm|ra[i\u00ed]z|security|code|logic)/i.test(s))return " \u00b7 [396 Hz \u00b7 Ra\u00edz]";
    if(/(m[u\u00fa]sica|armon|flujo|sacro|rhythm|flow|harmony)/i.test(s))return " \u00b7 [417 Hz \u00b7 Sacro]";
    if(/(sistema|plexo|red|protocolo|network|system|energy)/i.test(s))return " \u00b7 [528 Hz \u00b7 Plexo]";
    if(/(amor|empat|coraz[o\u00f3]n|coheren|[e\u00e9]tica|heart|ethics)/i.test(s))return " \u00b7 [639 Hz \u00b7 Coraz\u00f3n]";
    if(/(idioma|voz|lenguaje|comunica|garganta|voice|language)/i.test(s))return " \u00b7 [741 Hz \u00b7 Garganta]";
    if(/(geometr|cu[a\u00e1]ntic|ajna|visi[o\u00f3]n|ia|quantum|geometry)/i.test(s))return " \u00b7 [852 Hz \u00b7 Ajna]";
    if(/(verdad|concien|corona|unidad|truth|consciousness|unity)/i.test(s))return " \u00b7 [963 Hz \u00b7 Corona]";
    return "";
  }
  window.AN01_SKILLS={trackTurn,getThreadRecall,auditTraceback,generateSpecialtyCode,composeMultiFileApp,analyzeAttachmentDeep,resolvePronouns,appendFollowUp,liveInvestigate,getThreadSize:()=>SESSION_THREAD.length};
})();