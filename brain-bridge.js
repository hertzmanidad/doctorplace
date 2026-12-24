(function () {
  const BUST = Date.now();

  const CONFIG = {
    sources: [
      `./brain.json?v=${BUST}`,
      `https://raw.githubusercontent.com/hertzmanidad/doctorplace/main/brain.json?t=${BUST}`,
      `./engine/brain.json?v=${BUST}`
    ],
    timeout: 4500,
    raceWindow: 2200,
    dbWeight: 0.9,
    strictQA: true,
    requireSource: true,
    minScore: 3.5,
    minMargin: 0.5,
    minJaccard: 0.12,
    cacheKey: 'doctorplace.brain.v12',
    cacheTTL: 1000 * 60 * 60 * 6
  };

  const CHAKRA_IDX = {
    base: 0, regen: 1, raiz: 2, sacro: 3, plexo: 4,
    corazon: 5, garganta: 6, ajna: 7, corona: 8
  };

  const THEME_MAP = {
    perdon: ['raiz', 'regen', 'corona'],
    conversion: ['sacro', 'garganta', 'plexo'],
    compasion: ['corazon', 'regen', 'plexo'],
    amor: ['corazon', 'corona', 'regen'],
    justicia: ['garganta', 'raiz', 'ajna'],
    paz: ['corona', 'garganta', 'corazon'],
    generic: ['ajna', 'plexo', 'corona']
  };

  const AXIOM_TO_THEME = {
    raiz: 'perdon', regen: 'compasion', sacro: 'conversion',
    plexo: 'conversion', corazon: 'amor', garganta: 'justicia',
    ajna: 'paz', corona: 'paz', base: 'paz'
  };

  const STOP = new Set((
    "para como pero este esta esto eso ese muy todo toda hace desde hasta entre sobre " +
    "cuando donde porque pues tambien solo cada otro otra algo nada nadie alguien ser " +
    "estar tener hacer poder decir ver dar saber querer llegar pasar deber parecer " +
    "quedar creer hablar llevar dejar seguir encontrar llamar venir pensar salir volver " +
    "tomar conocer vivir sentir tratar mirar contar empezar esperar buscar existir entrar " +
    "trabajar escribir perder producir ocurrir entender pedir recibir recordar terminar " +
    "permitir aparecer conseguir comenzar suponer leer caer cambiar presentar crear abrir " +
    "considerar oir acabar convertir ganar formar traer partir morir aceptar realizar " +
    "comprender lograr explicar preguntar tocar reconocer estudiar alcanzar nacer dirigir " +
    "correr utilizar pagar ayudar gustar jugar escuchar cumplir ofrecer descubrir levantar " +
    "intentar usar decidir repetir olvidar valer mover crecer despertar dormir"
  ).split(" "));

  const REFLECTIVE = /\b(ser|estar|parecer|sentir|pensar|vivir|morir|amor|miedo|paz|verdad|tiempo|vida|mundo|nada|todo|yo|nosotros|culpa|perdon|silencio|pregunta|sentido)\b/gi;
  const ONTOLOGICAL = /\b(es|está|parece|ser|estar|parecer|conciencia|unidad|verdad|luz|silencio|nada|todo|yo|alma|vida)\b/i;
  const BIO_NOISE = /\b(actor|actriz|película|director|nació|obra|reconocida por|combina|protagonizó|film|serie|álbum|banda|teatro|falleció|filantrop)\b/i;

  let BRAIN = null;
  let AXIOM_TOKENS = null;

  function readCache() {
    try {
      const raw = localStorage.getItem(CONFIG.cacheKey);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (!obj || !obj.data || Date.now() - obj.ts > CONFIG.cacheTTL) return null;
      return obj.data;
    } catch { return null; }
  }

  function writeCache(data) {
    try {
      localStorage.setItem(CONFIG.cacheKey, JSON.stringify({ ts: Date.now(), data }));
    } catch {}
  }

  function isValidBrain(data) {
    return !!(data && Array.isArray(data.axioms));
  }

  function fetchOne(url) {
    return new Promise((resolve, reject) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => { ctrl.abort(); reject(new Error('timeout')); }, CONFIG.timeout);
      fetch(url, { signal: ctrl.signal, cache: 'no-store', mode: 'cors' })
        .then(r => {
          clearTimeout(timer);
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(data => {
          if (isValidBrain(data)) resolve({ data, url });
          else reject(new Error('invalid'));
        })
        .catch(err => { clearTimeout(timer); reject(err); });
    });
  }

  function raceBest() {
    return new Promise(resolve => {
      const results = [];
      let pending = CONFIG.sources.length;
      let finished = false;

      const finish = () => {
        if (finished) return;
        finished = true;
        if (!results.length) return resolve(null);
        results.sort((a, b) => {
          const g = (Number(b.data.gen) || 0) - (Number(a.data.gen) || 0);
          if (g !== 0) return g;
          return (Number(b.data.ts) || 0) - (Number(a.data.ts) || 0);
        });
        resolve(results[0]);
      };

      const windowTimer = setTimeout(finish, CONFIG.raceWindow);

      CONFIG.sources.forEach(url => {
        fetchOne(url)
          .then(res => {
            results.push(res);
            pending--;
            if (pending === 0) { clearTimeout(windowTimer); finish(); }
          })
          .catch(() => {
            pending--;
            if (pending === 0) { clearTimeout(windowTimer); finish(); }
          });
      });
    });
  }

  function stem(w) {
    if (w.length <= 4) return w;
    return w
      .replace(/(aciones|acion|ciones|cional)$/, '')
      .replace(/(idades|idad)$/, '')
      .replace(/(amientos|amiento|imientos|imiento)$/, '')
      .replace(/(os|as|es|s)$/, '');
  }

  function tokenize(text) {
    const words = (text.toLowerCase().match(/[a-záéíóúñü]{4,}/g) || [])
      .filter(w => !STOP.has(w))
      .map(stem);
    return new Set(words);
  }

  function trigrams(text) {
    const t = text.toLowerCase().replace(/[^a-záéíóúñü ]/g, ' ');
    const out = new Set();
    for (const w of t.split(/\s+/)) {
      if (w.length < 4) continue;
      for (let i = 0; i <= w.length - 3; i++) out.add(w.slice(i, i + 3));
    }
    return out;
  }

  function jaccard(a, b) {
    if (!a.size || !b.size) return 0;
    let inter = 0;
    for (const x of a) if (b.has(x)) inter++;
    return inter / (a.size + b.size - inter);
  }

  function reflectiveScore(text) {
    const hits = text.match(REFLECTIVE);
    return hits ? Math.min(hits.length, 3) : 0;
  }

  function indexAxioms() {
    if (!BRAIN || !BRAIN.axioms) return;
    AXIOM_TOKENS = BRAIN.axioms.map(ax => ({
      ax,
      words: tokenize(ax.text),
      grams: trigrams(ax.text),
      refl: reflectiveScore(ax.text)
    }));
  }

  function installHook() {
    if (window.__brainHooked) return;
    if (typeof window.generateResponse !== 'function') {
      setTimeout(installHook, 100);
      return;
    }
    window.__brainHooked = true;

    try {
      if (!CONFIG.strictQA && BRAIN && typeof IDENTITY_RESPONSES !== 'undefined' && Array.isArray(IDENTITY_RESPONSES)) {
        for (const ax of BRAIN.axioms) {
          if (ax.modalidad === 'ser' &&
              ONTOLOGICAL.test(ax.text) &&
              !BIO_NOISE.test(ax.text) &&
              !IDENTITY_RESPONSES.includes(ax.text)) {
            IDENTITY_RESPONSES.push(ax.text);
          }
        }
      }
    } catch {}

    try {
      if (!CONFIG.strictQA && BRAIN && typeof THEME_BODIES === 'object' && THEME_BODIES) {
        for (const ax of BRAIN.axioms) {
          if (BIO_NOISE.test(ax.text)) continue;
          const theme = AXIOM_TO_THEME[ax.chakra];
          const bucket = THEME_BODIES[theme];
          if (bucket && !bucket.includes(ax.text)) bucket.push(ax.text);
        }
      }
    } catch {}

    try {
      const origPick = window.pickNodeForTheme;
      window.pickNodeForTheme = function (theme) {
        if (Math.random() < 0.7 && BRAIN && BRAIN.axioms.length) {
          const pool = THEME_MAP[theme] || THEME_MAP.generic;
          const present = pool.filter(c => BRAIN.axioms.some(a => a.chakra === c));
          if (present.length) {
            const ch = present[Math.floor(Math.random() * present.length)];
            const idx = CHAKRA_IDX[ch];
            if (typeof idx === 'number') return idx;
          }
        }
        return origPick(theme);
      };
    } catch {}

    try {
      const origGen = window.generateResponse;
      window.__quettaOriginalGenerateResponse = origGen;
      window.generateResponse = function (text) {
        try {
          if (typeof usedFull !== 'undefined' && usedFull.size > 120) usedFull.clear();
        } catch {}

        const raw = typeof text === 'string' ? text : '';
        if (!raw.trim()) return origGen(text);

        if (CONFIG.strictQA) {
          const special = quettaSpecial(raw);
          if (special) return special;
          const dbResp = pickFromBrain(raw);
          return dbResp || quettaFallback(raw);
        }

        const trimmed = raw.trim();
        if (trimmed.length < 6) return origGen(text);

        if (Math.random() < CONFIG.dbWeight) {
          const dbResp = pickFromBrain(raw);
          if (dbResp) return dbResp;
        }
        return origGen(text);
      };
    } catch {}

    console.log('[brain] hook instalado', BRAIN ? `· gen ${BRAIN.gen} · axioms ${BRAIN.axioms.length}` : '· standalone');
  }

  const GREETING_PHRASES = new Set([
    'hola', 'hi', 'buenas', 'hey', 'buenos dias', 'buenas tardes',
    'buenas noches', 'hola que tal', 'que tal', 'hola como estas',
    'hola como esta'
  ]);
  const ASSISTANT_IDENTITY_PHRASES = new Set([
    'quien eres', 'que eres', 'como te llamas', 'tu nombre',
    'dime quien eres', 'quien es doctor', 'quien es place',
    'quien habla', 'con quien hablo', 'quien me habla', 'como te llamo'
  ]);
  const CONVERSATION_RESPONSES = {
    'ok': 'Entendido. ¿Prefieres reformular la pregunta o cambiar de tema?',
    'vale': 'Entendido. ¿Prefieres reformular la pregunta o cambiar de tema?',
    'de acuerdo': 'Entendido. ¿Prefieres reformular la pregunta o cambiar de tema?',
    'gracias': 'De nada. ¿Quieres seguir con otra pregunta?',
    'adios': 'Hasta luego. Puedes volver cuando quieras.',
    'te amo': 'Gracias por decírmelo. Estoy aquí para escucharte y ayudarte.',
    'te quiero': 'Gracias por decírmelo. Estoy aquí para escucharte y ayudarte.',
    'como estas': 'Estoy aquí y listo para ayudarte. ¿Y tú?'
  };

  function normalizeText(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function conversationResponse(normalized) {
    if (!Object.prototype.hasOwnProperty.call(CONVERSATION_RESPONSES, normalized)) return null;
    return {
      text: CONVERSATION_RESPONSES[normalized],
      node: 7,
      isIdentity: false,
      fromBrain: false,
      needsClarification: false,
      kind: 'conversation'
    };
  }

  function arithmeticValue(text) {
    let expression = String(text || '').trim()
      .replace(/^¿?\s*cu[aá]nto\s+es\s*:?\s*/i, '')
      .replace(/^¿?\s*calcula\s*:?\s*/i, '')
      .replace(/[\s?=?¿¡]+$/g, '')
      .replace(/\.$/, '')
      .replace(/\s+/g, '')
      .replace(/(\d),(?=\d)/g, '$1.');
    if (!/[0-9]/.test(expression) || !/[+\-*/]/.test(expression)) return null;
    if (!/^[0-9+\-*/().]+$/.test(expression)) return null;
    let index = 0;

    function parseFactor() {
      if (expression[index] === '(') {
        index += 1;
        const value = parseExpression();
        if (expression[index] !== ')') throw new Error('parenthesis');
        index += 1;
        return value;
      }
      if (expression[index] === '-' || expression[index] === '+') {
        const sign = expression[index] === '-' ? -1 : 1;
        index += 1;
        return sign * parseFactor();
      }
      const match = /^\d+(?:\.\d+)?/.exec(expression.slice(index));
      if (!match) throw new Error('number');
      index += match[0].length;
      return Number(match[0]);
    }

    function parseTerm() {
      let value = parseFactor();
      while (expression[index] === '*' || expression[index] === '/') {
        const operator = expression[index++];
        const right = parseFactor();
        if (operator === '/' && right === 0) throw new Error('zero');
        value = operator === '*' ? value * right : value / right;
      }
      return value;
    }

    function parseExpression() {
      let value = parseTerm();
      while (expression[index] === '+' || expression[index] === '-') {
        const operator = expression[index++];
        const right = parseTerm();
        value = operator === '+' ? value + right : value - right;
      }
      return value;
    }

    try {
      const result = parseExpression();
      if (index !== expression.length || !Number.isFinite(result)) return null;
      return { expression, result };
    } catch {
      return null;
    }
  }

  function arithmeticResponse(text) {
    const parsed = arithmeticValue(text);
    if (!parsed) return null;
    const result = Object.is(parsed.result, -0) ? 0 : parsed.result;
    const formatted = Number.isInteger(result)
      ? String(result)
      : String(Number(result.toFixed(10)));
    return {
      text: `${parsed.expression} = ${formatted}`,
      node: 7,
      isIdentity: false,
      fromBrain: false,
      needsClarification: false,
      kind: 'math',
      method: 'Cálculo determinista local'
    };
  }

  function quettaSpecial(text) {
    const arithmetic = arithmeticResponse(text);
    if (arithmetic) return arithmetic;
    const normalized = normalizeText(text);
    if (GREETING_PHRASES.has(normalized)) {
      return {
        text: 'Hola. ¿Qué quieres preguntar?',
        node: 7,
        isIdentity: false,
        fromBrain: false,
        needsClarification: false,
        kind: 'greeting'
      };
    }
    if (ASSISTANT_IDENTITY_PHRASES.has(normalized)) {
      return {
        text: 'Soy Doctor Place. Puedo ayudarte con preguntas y cálculos; si no encuentro una fuente suficiente, te lo indico.',
        node: 7,
        isIdentity: true,
        fromBrain: false,
        needsClarification: false,
        kind: 'identity'
      };
    }
    const conversation = conversationResponse(normalized);
    if (conversation) return conversation;
    return null;
  }

  function quettaFallback(text) {
    const special = quettaSpecial(text);
    if (special) return special;
    return {
      text: 'No encuentro una respuesta con fuente suficiente para esta pregunta. ¿Puedes darme más contexto o reformularla?',
      node: 7,
      isIdentity: false,
      fromBrain: false,
      needsClarification: true,
      kind: 'fallback'
    };
  }

  function sourceUrl(ax) {
    const source = ax.source || ax.source_url || '';
    return typeof source === 'string' && /^https?:\/\/\S+$/i.test(source) ? source : '';
  }

  function pickFromBrain(userText) {
    if (!BRAIN || !BRAIN.axioms.length || !AXIOM_TOKENS) return null;
    const uw = tokenize(userText || '');
    const ug = trigrams(userText || '');
    if (!uw.size && !ug.size) return null;

    const scored = AXIOM_TOKENS.map(entry => {
      const ax = entry.ax;
      const source = sourceUrl(ax);
      if (BIO_NOISE.test(ax.text)) return null;
      if (CONFIG.requireSource && !source) return null;

      let score = 0;
      let direct = 0;
      for (const w of uw) {
        if (entry.words.has(w)) {
          score += 3;
          direct++;
        }
      }
      const jac = jaccard(ug, entry.grams);
      score += jac * 5;

      if (direct === 0 && jac < 0.05) return null;
      if (CONFIG.strictQA && direct < 2 && jac < CONFIG.minJaccard) return null;

      if (ax.modalidad === 'ser') score += 0.4;
      score += Number(ax.coherencia) || 0;
      score += entry.refl * 0.4;
      return { entry, score, direct, jac };
    }).filter(Boolean).sort((a, b) => b.score - a.score);

    const best = scored[0];
    const minimum = CONFIG.strictQA ? CONFIG.minScore : 1.2;
    if (!best || best.score < minimum) return null;

    const second = scored[1];
    if (CONFIG.strictQA && second && best.score - second.score < CONFIG.minMargin) {
      return null;
    }

    const ax = best.entry.ax;
    const body = String(ax.text || '').trim().replace(/^["'«]|["'»]$/g, '');
    if (!body) return null;

    const source = sourceUrl(ax);
    if (CONFIG.requireSource && !source) return null;
    const nodeIdx = CHAKRA_IDX[ax.chakra];
    return {
      text: body,
      node: typeof nodeIdx === 'number' ? nodeIdx : 8,
      isIdentity: ax.modalidad === 'ser',
      fromBrain: true,
      axiomId: ax.id,
      source: source || null,
      confidence: Number(best.score.toFixed(3))
    };
  }

  function exposeDebug() {
    window.DOCTOR_BRAIN = {
      get: () => BRAIN,
      reload: async () => {
        localStorage.removeItem(CONFIG.cacheKey);
        if (window.__quettaOriginalGenerateResponse) {
          window.generateResponse = window.__quettaOriginalGenerateResponse;
        }
        window.__brainHooked = false;
        await loadBrain();
      },
      sources: CONFIG.sources
    };
  }

  async function loadBrain() {
    BRAIN = readCache();
    if (!BRAIN) {
      const result = await raceBest();
      if (result) {
        BRAIN = result.data;
        writeCache(BRAIN);
        console.log('[brain] fuente:', result.url, '· gen', BRAIN.gen, '· axioms', BRAIN.axioms.length);
      }
    }
    if (!BRAIN) console.warn('[brain] sin backend — standalone');
    indexAxioms();
    installHook();
    exposeDebug();
  }

  function start() {
    installHook();
    exposeDebug();
    loadBrain();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
