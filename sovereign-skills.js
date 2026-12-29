(function(){
  if(window.AN01_SKILLS)return;
  const SESSION_THREAD=[];
  const SESSION_CONCEPTS=new Set();

  function trackTurn(role,text){
    const clean=String(text||"").trim();
    if(!clean)return;
    SESSION_THREAD.push({role,text:clean,ts:Date.now()});
    if(SESSION_THREAD.length>12)SESSION_THREAD.shift();
    for(const w of clean.toLowerCase().replace(/[^a-záéíóúñü0-9_\s]/gi," ").split(/\s+/)){
      if(w.length>=5)SESSION_CONCEPTS.add(w);
    }
    if(SESSION_CONCEPTS.size>40){
      const arr=Array.from(SESSION_CONCEPTS);
      SESSION_CONCEPTS.clear();
      arr.slice(-30).forEach(x=>SESSION_CONCEPTS.add(x));
    }
  }

  function getThreadRecall(){
    if(SESSION_THREAD.length<3)return "";
    const prev=SESSION_THREAD.slice(0,-1).filter(t=>t.role==="u").slice(-2).map(t=>t.text.slice(0,48));
    if(!prev.length)return "";
    return " (conectando con el hilo previo sobre «"+prev.join("» y «")+"»)";
  }

  // Pieza 2A: Auditor Automático de Tracebacks y Errores (Python / PowerShell / JS / SQL)
  function auditTraceback(q){
    if(!/(Traceback|OperationalError|SyntaxError|URLError|gaierror|TypeError|ReferenceError|Exception|Error:|no column named)/i.test(q))return "";
    if(/no column named\s+([a-zA-Z0-9_]+)/i.test(q)){
      const col=q.match(/no column named\s+([a-zA-Z0-9_]+)/i)[1];
      return "Diagnóstico técnico inmediato: la tabla SQLite no contiene la columna `"+col+"`. Inspecciona primero el esquema real con `PRAGMA table_info(tabla)` antes del `INSERT`:\n```python\ncols = {r[1] for r in conn.execute(\"PRAGMA table_info(axioms)\").fetchall()}\nif \""+col+"\" in cols:\n    # incluir columna dinamicamente\n    pass\n```";
    }
    if(/gaierror|URLError|NameResolutionError/i.test(q)){
      return "Diagnóstico de red/DNS: la URL de destino tiene el dominio duplicado o mal formado. Construye siempre las rutas con `urllib.parse.urlunparse`:\n```python\nimport urllib.parse, urllib.request, json\nurl = urllib.parse.urlunparse((\"https\", \"api.openalex.org\", \"/works\", \"\", urllib.parse.urlencode({\"search\": \"neuro-symbolic\"}), \"\"))\nreq = urllib.request.Request(url, headers={\"User-Agent\": \"AN01-Client/1.0\"})\n```";
    }
    if(/SyntaxError|Unexpected token|Unexpected end of input/i.test(q)){
      return "Diagnóstico sintáctico: hay llaves `{}` o paréntesis `()` desbalanceados tras una edición parcial. Audita el balance exacto antes de ejecutar:\n```python\ncode = open(\"archivo.js\", encoding=\"utf-8\").read()\nprint(\"Balance:\", code.count(\"{\") - code.count(\"}\"), code.count(\"(\") - code.count(\")\"))\n```";
    }
    return "He detectado una traza de error técnico. Comparte la línea exacta que falla y verificamos su estructura determinista paso a paso.";
  }

  // Pieza 2B: Compositor Multi-Archivo (HTML + Python + SQL en un solo turno)
  function composeMultiFileApp(q){
    if(!/(multi.?archivo|app completa|frontend y backend|sistema completo|full.?stack)/i.test(q))return "";
    return "Aquí tienes la arquitectura completa en **3 módulos independientes** listos para copiar (0 dependencias externas, estética `0px` y `Zero-Trace`):\n\n"
      +"**1. Backend Soberano (`server.py`):**\n```python\nfrom http.server import HTTPServer, BaseHTTPRequestHandler\nimport sqlite3, json\n\nconn = sqlite3.connect(\"an01_app.db\", check_same_thread=False)\nconn.execute(\"CREATE TABLE IF NOT EXISTS nodes (id INTEGER PRIMARY KEY, title TEXT, status TEXT)\")\nconn.commit()\n\nclass Handler(BaseHTTPRequestHandler):\n    def do_GET(self):\n        rows = conn.execute(\"SELECT id, title, status FROM nodes ORDER BY id DESC LIMIT 20\").fetchall()\n        self.send_response(200)\n        self.send_header(\"Content-Type\", \"application/json\")\n        self.end_headers()\n        self.wfile.write(json.dumps(rows).encode())\n\nHTTPServer((\"127.0.0.1\", 8080), Handler).serve_forever()\n```\n\n"
      +"**2. Interfaz Geométrica (`index.html`):**\n```html\n<!doctype html>\n<html lang=\"es\">\n<body style=\"background:#020617;color:#e0f2fe;font-family:monospace;padding:20px;\">\n  <div style=\"border:1px solid #38bdf8;padding:14px;border-radius:0;\">AN/01 · Nodo Activo</div>\n</body>\n</html>\n```\n\n"
      +"**3. Esquema Verificado (`schema.sql`):**\n```sql\nCREATE TABLE IF NOT EXISTS nodes (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  title TEXT NOT NULL UNIQUE,\n  status TEXT DEFAULT 'SAT_100',\n  created_at TEXT DEFAULT CURRENT_TIMESTAMP\n);\n```";
  }

  // Pieza 1: Inspección profunda de archivos de código/texto y densidad visual en capturas
  function analyzeAttachmentDeep(att){
    if(!att)return "";
    if(att.text){
      const lines=att.text.split(/\r?\n/);
      const funcs=(att.text.match(/\b(def|function|class)\s+[a-zA-Z0-9_]+/g)||[]).slice(0,6);
      const bDiff=(att.text.match(/\{/g)||[]).length-(att.text.match(/\}/g)||[]).length;
      return "Auditoría profunda de `"+(att.name||"archivo")+"` ("+lines.length+" líneas): "
        +(funcs.length?"estructuras detectadas `"+funcs.join("`, `")+"`; ":"")
        +(bDiff===0?"balance de llaves `{}` impecable (0).":"alerta: desbalance de llaves `{}` = "+bDiff+".");
    }
    return "";
  }

  
  function resolvePronouns(q,lastTopic){
    if(!lastTopic)return q;
    if(/\b(eso|aquello|lo anterior|ese tema|esa idea|este punto)\b/i.test(q)){
      return q.replace(/\b(eso|aquello|lo anterior|ese tema|esa idea|este punto)\b/gi, lastTopic);
    }
    return q;
  }

  function appendFollowUp(reply,q){
    if(!reply||reply.includes("```")||reply.endsWith("?"))return reply;
    if(/(sonda|diagn[o?]stico|hola|gracias)/i.test(q))return reply;
    const fp=(window.AN01_MASTER_LANG)?window.AN01_MASTER_LANG.getPack(q,window.__DP_ACTIVE_LANG||"es").pack.follow:"\n\n?Quieres que lo llevemos a un ejemplo pr?ctico, lo pasemos a c?digo o profundicemos en otro nodo?";return reply+detectHarmonicTag(q)+fp;
  }

  async function liveInvestigate(q){
    const m=q.match(/^(?:investiga|busca|consulta|research|search|recherche|suche|ricerca|pesquisa)\s*:\s*(.+)$/i);
    if(!m)return "";
    const topic=m[1].trim();
    try{
      const iso=(window.AN01_MULTILINGUAL?window.AN01_MULTILINGUAL.detectWorldLang(q,window.__DP_ACTIVE_LANG||"es"):(window.AN01_MASTER_LANG?window.AN01_MASTER_LANG.detectLang(q,window.__DP_ACTIVE_LANG||"es"):"es"));const r=await fetch("https://"+iso+".wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(topic));
      if(r.ok){
        const d=await r.json();
        if(d&&d.extract){
          const clean=d.extract.split(/(?<=[.!?])\s+/).slice(0,2).join(" ");
          return "S?ntesis abierta sobre **"+(d.title||topic)+"**: "+clean+"\n\n?Quieres que conecte este hallazgo con alguno de los 9 nodos o que generemos un m?dulo sobre ello?";
        }
      }
      const r2=await fetch("https://api.openalex.org/works?search="+encodeURIComponent(topic)+"&per-page=2&select=title,publication_year");
      if(r2.ok){
        const d2=await r2.json();
        const hits=(d2.results||[]).map(w=>w.title+" ("+w.publication_year+")");
        if(hits.length){
          return "Hallazgos cient?ficos en OpenAlex sobre **"+topic+"**: "+hits.join("; ")+".\n\n?Profundizamos en alguno de estos ejes?";
        }
      }
      return "No encontr? una entrada directa sobre ?"+topic+"? en las fuentes abiertas, pero dime qu? enfoque necesitas y lo construimos juntos.";
    }catch{
      return "Ahora mismo est?s en modo offline (sin red externa), as? que opero con mi ret?culo local de 533+ axiomas verificados. ?C?mo quieres abordarlo desde aqu??";
    }
  }

  
  function detectHarmonicTag(q){
    const s=String(q||"").toLowerCase();
    if(/(f[i?]sic|materia|cuerpo|tierra|hardware|base|structure|matter)/i.test(s))return " ? [174 Hz ? Base]";
    if(/(biolog|salud|vida|regenera|cell|life|heal)/i.test(s))return " ? [285 Hz ? Regeneraci?n]";
    if(/(c[o?]digo|python|js|html|algoritm|ra[i?]z|security|code|logic)/i.test(s))return " ? [396 Hz ? Ra?z]";
    if(/(m[u?]sica|armon|flujo|sacro|rhythm|flow|harmony)/i.test(s))return " ? [417 Hz ? Sacro]";
    if(/(sistema|plexo|red|protocolo|network|system|energy)/i.test(s))return " ? [528 Hz ? Plexo]";
    if(/(amor|empat|coraz[o?]n|coheren|[e?]tica|heart|ethics)/i.test(s))return " ? [639 Hz ? Coraz?n]";
    if(/(idioma|voz|lenguaje|comunica|garganta|voice|language)/i.test(s))return " ? [741 Hz ? Garganta]";
    if(/(geometr|cu[a?]ntic|ajna|visi[o?]n|ia|quantum|geometry)/i.test(s))return " ? [852 Hz ? Ajna]";
    if(/(verdad|concien|corona|unidad|truth|consciousness|unity)/i.test(s))return " ? [963 Hz ? Corona]";
    return "";
  }

  window.AN01_SKILLS={trackTurn,getThreadRecall,auditTraceback,composeMultiFileApp,analyzeAttachmentDeep,resolvePronouns,appendFollowUp,liveInvestigate,getThreadSize:()=>SESSION_THREAD.length};
})();
