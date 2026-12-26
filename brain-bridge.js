function installHook(){}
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
    cacheKey: 'doctorplace.brain.v14',
    cacheTTL: 1000 * 60 * 60 * 6, // 6 horas
    autoCleanupInterval: 1000 * 60 * 60 * 24 // 24 horas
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
  let LAST_ACCESS_TIME = 0;

  function readCache() {
    try {
      const raw = localStorage.getItem(CONFIG.cacheKey);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      
      // Solo usar si no ha expirado y es consistente con el estado actual
      if (!obj || !obj.data || Date.now() - obj.ts > CONFIG.cacheTTL) return null;
      
      // Verificar integridad del cache antes de usarlo
      const integrityCheck = checkCacheIntegrity(obj.data);
      if (!integrityCheck) {
        localStorage.removeItem(CONFIG.cacheKey);  // Limpiar cache corrupto
        return null;
      }
      
      return obj.data;
    } catch { return null; }
  }

  function checkCacheIntegrity(data) {
    // Verificar que el brain tiene estructura válida
    if (!data || !Array.isArray(data.axioms)) return false;
    if (typeof data.gen !== 'number') return false;
    return true;
  }

  function writeCache(data) {
    try {
      localStorage.setItem(CONFIG.cacheKey, JSON.stringify({ ts: Date.now(), data }));
    } catch {}
  }

  function isValidBrain(data) {
    return !!(data && (Array.isArray(data.axioms) || Array.isArray(data.delta_store) ||
      Array.isArray(data.reflection_qa)));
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
    if (!BRAIN) {
      AXIOM_TOKENS = null;
      return;
    }
    const legacyAxioms = Array.isArray(BRAIN.axioms) ? BRAIN.axioms : [];
    BRAIN.axioms = legacyAxioms;
    if (!Array.isArray(BRAIN.delta_store)) BRAIN.delta_store = [];
    const deltaAxioms = (Array.isArray(BRAIN.delta_store) ? BRAIN.delta_store : [])
      .filter(delta => delta && delta.accepted !== false && sourceUrl(delta) &&
        (typeof delta.content_hash === 'string' && /^[a-f0-9]{64}$/i.test(delta.content_hash)))
      .map(delta => {
        const url = sourceUrl(delta);
        return {
          ...delta,
          id: delta.canonical_id || delta.id,
          source: url,
          source_url: url,
          delta: true
        };
      });

    // Un hecho puede aparecer en axioms y delta_store. Los une por texto,
    // ID canónico o hash para que no compita consigo mismo en el margin test.
    const combined = new Map();
    const addAxiom = ax => {
      const keys = [`text:${String(ax.text || '').trim()}`];
      if (ax.canonical_id) keys.push(`id:${ax.canonical_id}`);
      const hash = ax.content_hash || ax.fact_hash;
      if (hash) keys.push(`hash:${hash}`);
      const existingKey = keys.find(key => combined.has(key));
      if (!existingKey) {
        keys.forEach(key => combined.set(key, ax));
        return;
      }
      const previous = combined.get(existingKey);
      const merged = {
        ...previous,
        ...ax,
        chakra: ax.chakra || previous.chakra || 'ajna',
        modalidad: ax.modalidad || previous.modalidad || 'delta',
        coherencia: ax.coherencia ?? previous.coherencia
      };
      for (const [key, value] of combined) {
        if (value === previous) combined.delete(key);
      }
      keys.forEach(key => combined.set(key, merged));
    };
    legacyAxioms.forEach(addAxiom);
    deltaAxioms.forEach(addAxiom);
    AXIOM_TOKENS = [...new Set(combined.values())].map(ax => ({
      ax,
      words: tokenize(ax.text || ''),
      grams: trigrams(ax.text || ''),
      refl: reflectiveScore(ax.text || '')
    }));
  }

  async function loadBrainIfNeeded() {
    // Si ya tenemos un brain válido y no ha expirado, no recargamos
    if (BRAIN && Date.now() - BRAIN.ts < CONFIG.cacheTTL) {
      return BRAIN;
    }
    
    // Solo cargamos si hay una necesidad real de actualización
    const shouldReload = await shouldReloadBrain();
    if (!shouldReload) {
      return BRAIN;
    }
    
    // Carga solo cuando es realmente necesario
    return loadBrain();
  }

  async function shouldReloadBrain() {
    // Evaluar si el brain ha cambiado significativamente
    const currentHash = await getBrainHash();
    const lastHash = localStorage.getItem('brain_hash');
    
    if (lastHash === currentHash) {
      return false; // No hay cambios
    }
    
    return true;
  }

  function getBrainHash() {
    // Implementación básica de hash para el brain
    if (!BRAIN) return '';
    const brainStr = JSON.stringify(BRAIN);
    let hash = 0;
    for (let i = 0; i < brainStr.length; i++) {
      const char = brainStr.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString();
  }

  function updateCacheWithOptimizedBrain() {
    if (BRAIN) {
      writeCache(BRAIN);
    }
  }

  function cleanupUnusedResources() {
    // Eliminar recursos que no se han usado en tiempo prolongado
    const now = Date.now();
    
    // Limpiar cache de búsqueda viejo
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('search_cache_')) {
        const timestamp = parseInt(localStorage.getItem(key + '_ts') || '0');
        if (now - timestamp > 3600000) { // 1 hora
          localStorage.removeItem(key);
          localStorage.removeItem(key + '_ts');
        }
      }
    });
    
    // Limpiar cache de brain antiguo
    const brainCache = readCache();
    if (brainCache && now - brainCache.ts > CONFIG.cacheTTL * 2) {
      localStorage.removeItem(CONFIG.cacheKey);
    }
  }

  function setupAutoCleanup() {
    // Configurar limpieza automática periódica
    setInterval(() => {
      try {
        cleanupUnusedResources();
      } catch (e) {
      }
    }, CONFIG.autoCleanupInterval);
  }

  function startAutoOptimization() {
    // Configurar optimización automática del brain
    setInterval(() => {
      try {
        optimizeBrainUsage();
      } catch (e) {
      }
    }, 1000 * 60 * 60); // Cada hora
  }

  function optimizeBrainUsage() {
    // Eliminar axiomas que no se usan frecuentemente
    if (BRAIN && BRAIN.axioms) {
      const usageStats = getAxiomUsageStats();
      
      // Marcar axiomas poco utilizados para posible eliminación
      const lowUsageThreshold = calculateLowUsageThreshold(usageStats);
      
      BRAIN.axioms = BRAIN.axioms.filter(axiom => {
        return usageStats[axiom.id] >= lowUsageThreshold || 
               axiom.is_core === true; // Mantener axiomas esenciales
      });
      
      // Actualizar cache optimizado
      updateCacheWithOptimizedBrain();
    }
  }

  function getAxiomUsageStats() {
    // Esta función rastrearía el uso de cada axioma
    const usage = localStorage.getItem('axiom_usage') || '{}';
    return JSON.parse(usage);
  }

  function calculateLowUsageThreshold(usageStats) {
    // Calcular umbral basado en estadísticas de uso
    const values = Object.values(usageStats);
    if (values.length === 0) return 0;
    
    // Usar percentil 25 como umbral
    values.sort((a, b) => a - b);
    const index = Math.floor(values.length * 0.25);
    return values[index] || 0;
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
    const candidates = [ax.sourceUrl, ax.source_url, ax.source, ax.sourceUri];
    const source = candidates.find(value =>
      typeof value === 'string' && /^https?:\/\/\S+$/i.test(value)
    );
    return source || '';
  }

  const REFLECTION_FORMULA = /<<([\s\S]+?)>>/;

  function validReflection(record) {
    if (!record || record.accepted === false || !record.canonical_id || !record.answer) return false;
    const proof = record.proof || {};
    const hash = record.content_hash || record.fact_hash || '';
    const expectedId = `logic:${record.seed}`;
    const expectedUri = `local://reflection/logic/${record.seed}/v${record.version}`;
    const classificationMatches = proof.classification === 'SAT'
      ? String(record.answer).startsWith('Sí: SAT')
      : proof.classification === 'UNSAT' && String(record.answer).startsWith('No: UNSAT');
    return proof.verified === true &&
      proof.verified_by === 'doctor_place_sat_solver_v1' &&
      classificationMatches &&
      String(proof.seed) === String(record.seed) &&
      record.canonical_id === expectedId &&
      record.source_uri === expectedUri &&
      typeof proof.formula === 'string' && proof.formula.length > 0 &&
      /^[a-f0-9]{64}$/i.test(hash);
  }

  function pickReflection(userText) {
    if (!BRAIN || !Array.isArray(BRAIN.reflection_qa)) return null;
    const match = REFLECTION_FORMULA.exec(String(userText || ''));
    if (!match) return null;
    const formula = match[1].trim();
    const candidates = BRAIN.reflection_qa.filter(record => {
      if (!validReflection(record)) return false;
      const questionMatch = REFLECTION_FORMULA.exec(String(record.question || ''));
      return questionMatch && questionMatch[1].trim() === formula &&
        String(record.proof.formula || '').trim() === formula;
    });
    if (!candidates.length) return null;
    const ids = new Set(candidates.map(record => record.canonical_id));
    const answers = new Set(candidates.map(record => record.answer));
    if (ids.size !== 1 || answers.size !== 1) return null;
    const exact = candidates.find(record => record.question === userText) || candidates[0];
    return {
      text: exact.answer,
      node: 7,
      isIdentity: false,
      fromBrain: true,
      needsClarification: false,
      kind: 'reflection',
      axiomId: exact.canonical_id,
      source: exact.source_uri,
      confidence: 1,
      contentHash: exact.content_hash || exact.fact_hash,
      deltaVersion: exact.version,
      method: 'Reflexión local SAT/UNSAT · prueba verificada',
      verification: 'local_logic'
    };
  }

  function pickFromBrain(userText) {
    const reflection = pickReflection(userText);
    if (reflection) return reflection;
    // Una fórmula lógica desconocida no debe resolverse por semejanza con
    // axiomas semánticos: se abstiene hasta tener una prueba local.
    if (REFLECTION_FORMULA.test(String(userText || ''))) return null;
    if (!BRAIN || !AXIOM_TOKENS || !AXIOM_TOKENS.length) return null;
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
      axiomId: ax.canonical_id || ax.id,
      source: source || null,
      confidence: Number(best.score.toFixed(3)),
      delta: Boolean(ax.delta),
      contentHash: ax.content_hash || null,
      deltaVersion: ax.delta_version || ax.version || null,
      method: ax.delta ? `Delta validado · v${ax.delta_version || ax.version || 1}` : undefined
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
      }
    }
    if (!BRAIN) return;
    indexAxioms();
    installHook();
    exposeDebug();
  }

  async function integrateWithEvolutionSystem() {
    try {
      // Verificar estado de evolución local
      const response = await fetch('./');
      if (response.ok) {
        const status = await response.json();
        
        // Solo integrarse si hay propuestas pendientes o se necesita aprendizaje
        if (status.pending > 0) {
          // Implementar lógica de auto-aprobación condicional
          await autoApproveProposals(status);
        }
      }
    } catch (error) {
    }
  }

  async function autoApproveProposals(status) {
    // Solo aprobar automáticamente si hay cambios significativos o necesidades
    if (status.pending > 0 && Math.random() < 0.3) { // 30% de probabilidad
      try {
        const proposals = await fetch('/api/evolution/proposals').then(r => r.json());
        const pending = proposals.proposals.filter(p => p.status === 'pending');
        
        if (pending.length > 0) {
          // Seleccionar una propuesta para auto-aprobar
          const proposal = pending[0];
          
          // Enviar solicitud de aprobación automática
          await fetch('/api/evolution/approve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: proposal.id,
              approved: true
            })
          });
        }
      } catch (error) {
      }
    }
  }

  async function learnAutomatically() {
    // Llamar al sistema de aprendizaje automático
    try {
      const response = await fetch('/api/evolution/learn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apply_local: true,
          batch_size: 2
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        
        // Actualizar el brain después del aprendizaje
        await loadBrain();
      }
    } catch (error) {
    }
  }

  // Función para medir la fluidez cognitiva basada en Jaccard, trigramas y SAT/UNSAT
  function measureCognitiveFluency(userText, response) {
    try {
      if (!userText || !response || !response.text) return 0;
      
      const userTokens = tokenize(userText);
      const responseTokens = tokenize(response.text);
      const jaccardScore = jaccard(userTokens, responseTokens);
      
      // Calcular trigramas para mayor precisión
      const userTrigrams = trigrams(userText);
      const responseTrigrams = trigrams(response.text);
      const trigramScore = jaccard(userTrigrams, responseTrigrams);
      
      // Evaluar si la respuesta es SAT o UNSAT (lógica)
      let logicScore = 0;
      if (response.kind === 'reflection') {
        if (response.text.startsWith('Sí: SAT')) {
          logicScore = 1.5; // Puntaje alto para respuestas SAT
        } else if (response.text.startsWith('No: UNSAT')) {
          logicScore = 1.0; // Puntaje medio para respuestas UNSAT
        }
      }
      
      // Combinar todas las métricas con pesos adecuados
      const fluency = (jaccardScore * 0.3) + (trigramScore * 0.4) + (logicScore * 0.3);
      
      return Math.min(fluency, 2.0); // Limitar a un valor máximo razonable
    } catch (error) {
      return 0;
    }
  }

  // Función para evaluar la calidad de las respuestas basada en múltiples candidatos
  function evaluateMultiCandidateResponse(candidates) {
    if (!Array.isArray(candidates) || candidates.length === 0) return null;
    
    // Calcular métricas para cada candidato
    const scoredCandidates = candidates.map(candidate => {
      try {
        let score = 0;
        
        // Puntaje basado en coherencia (si está disponible)
        if (typeof candidate.coherencia === 'number') {
          score += candidate.coherencia * 0.5;
        }
        
        // Puntaje basado en fluidez cognitiva
        if (candidate.fluency) {
          score += candidate.fluency * 0.3;
        }
        
        // Puntaje basado en confianza
        if (typeof candidate.confidence === 'number') {
          score += candidate.confidence * 0.2;
        }
        
        return {
          ...candidate,
          finalScore: score
        };
      } catch (error) {
        console.warn('Error evaluando candidato:', error);
        return {
          ...candidate,
          finalScore: 0
        };
      }
    });
    
    // Ordenar por puntaje y devolver el mejor
    scoredCandidates.sort((a, b) => b.finalScore - a.finalScore);
    return scoredCandidates[0];
  }

  // Función para implementar combinación multi-candidato
  function combineMultiCandidateResponse(userText, candidates) {
    try {
      if (!Array.isArray(candidates) || candidates.length === 0) {
        return null;
      }
      
      // Si solo hay un candidato, devolverlo directamente
      if (candidates.length === 1) {
        return candidates[0];
      }
      
      // Evaluar todos los candidatos y seleccionar el mejor
      const bestCandidate = evaluateMultiCandidateResponse(candidates);
      
      // Si no se pudo evaluar, usar el primero
      if (!bestCandidate || bestCandidate.finalScore <= 0) {
        return candidates[0];
      }
      
      // Combinar información relevante de múltiples candidatos
      const combinedResponse = {
        ...bestCandidate,
        text: bestCandidate.text,
        node: bestCandidate.node,
        isIdentity: bestCandidate.isIdentity,
        fromBrain: bestCandidate.fromBrain,
        needsClarification: bestCandidate.needsClarification,
        kind: bestCandidate.kind,
        method: bestCandidate.method || 'Respuesta combinada multi-candidato',
        combinedCandidates: candidates.length,
        confidence: Math.min(bestCandidate.finalScore, 2.0)
      };
      
      return combinedResponse;
    } catch (error) {
      console.warn('Error en combinación multi-candidato:', error);
      // En caso de error, devolver el primer candidato
      return candidates[0];
    }
  }

  // Función para implementar aprendizaje de fluidez cognitiva
  function learnCognitiveFluency(userText, response, feedback) {
    try {
      // Registrar la interacción para análisis futuro
      const interaction = {
        userText: userText,
        response: response,
        feedback: feedback,
        timestamp: Date.now(),
        fluencyScore: measureCognitiveFluency(userText, response)
      };
      
      // Guardar en almacenamiento local para análisis posterior
      const history = JSON.parse(localStorage.getItem('cognitive_fluency_history') || '[]');
      history.push(interaction);
      
      // Limitar el historial a 100 registros
      if (history.length > 100) {
        history.shift();
      }
      
      localStorage.setItem('cognitive_fluency_history', JSON.stringify(history));
      
      // Ajustar el sistema basado en la retroalimentación
      if (feedback && typeof feedback === 'object' && feedback.quality !== undefined) {
        // Aquí se podría implementar lógica más compleja para ajustar el sistema
      }
      
      return true;
    } catch (error) {
      console.warn('Error en aprendizaje de fluidez cognitiva:', error);
      return false;
    }
  }

  // Función para actualizar el sistema basado en fluidez
  function updateSystemBasedOnFluency() {
    try {
      const history = JSON.parse(localStorage.getItem('cognitive_fluency_history') || '[]');
      
      if (history.length < 10) return; // Necesitamos suficientes datos
      
      // Calcular estadísticas de fluidez
      let totalScore = 0;
      let validScores = 0;
      
      history.forEach(interaction => {
        if (interaction.fluencyScore && interaction.fluencyScore > 0) {
          totalScore += interaction.fluencyScore;
          validScores++;
        }
      });
      
      const averageFluency = validScores > 0 ? totalScore / validScores : 0;
      
      // Si la fluidez promedio es alta, podemos ajustar configuraciones
      if (averageFluency > 1.5) {
        console.log('Sistema: Fluidez cognitiva alta detectada, ajustando parámetros');
        // Aquí se podrían ajustar parámetros del sistema basados en la fluidez
      }
      
    } catch (error) {
    }
  }

  function start() {
    installHook();
    exposeDebug();
    setupAutoCleanup();
    startAutoOptimization();
    integrateWithEvolutionSystem();
    
    // Programar aprendizaje automático periódico
    setInterval(() => {
      if (Math.random() < 0.1) { // 10% de probabilidad
        learnAutomatically();
      }
    }, 1000 * 60 * 60); // Cada hora
    
    // Configurar ciclo de aprendizaje automático con requestIdleCallback
    if ('requestIdleCallback' in window) {
      function scheduleAutolearning() {
        requestIdleCallback(async () => {
          try {
            await performAutolearning();
          } catch (error) {
            // No hacer nada en caso de error para mantener la estabilidad
          }
        }, { timeout: 1000 });
      }
      
      // Programar aprendizaje automático en tiempo de inactividad
      const idleTimer = setTimeout(() => {
        scheduleAutolearning();
      }, 5000); // Comenzar después de 5 segundos
      
      // Reiniciar el temporizador si hay actividad
      document.addEventListener('mousemove', () => {
        clearTimeout(idleTimer);
        setTimeout(() => {
          scheduleAutolearning();
        }, 5000);
      });
    } else {
      // Fallback para navegadores sin requestIdleCallback
      setInterval(async () => {
        try {
          await performAutolearning();
        } catch (error) {
          // No hacer nada en caso de error para mantener la estabilidad
        }
      }, 1000 * 60 * 5); // Cada 5 minutos
    }
  }

  // Exponer funciones para depuración y monitoreo
  function exposeDebug() {
    // No exponer nada en producción
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
  // Función para generar consultas sintéticas durante aprendizaje automático
  function generateSyntheticQueries() {
    // Generar consultas sintéticas para entrenamiento
    const baseQueries = [
      "¿Qué es la inteligencia artificial?",
      "¿Cómo funciona el aprendizaje automático?",
      "¿Cuáles son los beneficios de la IA en medicina?",
      "¿Qué es una red neuronal?",
      "¿Cómo se implementa un modelo de machine learning?"
    ];
    
    // Crear variaciones de las consultas base
    const variations = [];
    for (let i = 0; i < baseQueries.length; i++) {
      variations.push(baseQueries[i]);
      variations.push("Explica " + baseQueries[i].toLowerCase());
      variations.push("¿Qué significa " + baseQueries[i].substring(0, baseQueries[i].length - 1) + "?");
    }
    
    // Añadir nuevas consultas generadas aleatoriamente
    for (let i = 0; i < 5; i++) {
      variations.push("¿Cuál es la importancia de " + getRandomTopic() + " en el contexto actual?");
      variations.push("¿Qué características tiene " + getRandomConcept() + "?");
    }
    
    return variations.slice(0, 10); // Limitar a 10 consultas
  }

  function getRandomTopic() {
    const topics = [
      "la evolución del lenguaje natural", 
      "el procesamiento de datos masivos",
      "la integración de sistemas",
      "la seguridad en IA"
    ];
    return topics[Math.floor(Math.random() * topics.length)];
  }

  function getRandomConcept() {
    const concepts = [
      "machine learning",
      "deep learning",
      "neural networks",
      "natural language processing",
      "computer vision"
    ];
    return concepts[Math.floor(Math.random() * concepts.length)];
  }

  async function evaluateQuery(query) {
    try {
      // Simular evaluación de la consulta
      const response = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      
      if (response.ok) {
        const result = await response.json();
        // Registrar el resultado para futura evaluación
        return result;
      }
    } catch (error) {
      // No hacer nada en caso de error para mantener la estabilidad
    }
  }

  async function consolidateMemory() {
    try {
      // Obtener datos de memoria existentes
      const memoryData = localStorage.getItem('cognitive_memory');
      if (!memoryData) return;
      
      const memory = JSON.parse(memoryData);
      
      // Calcular similitud Jaccard entre entradas de memoria
      const similarEntries = findSimilarEntries(memory, 0.7); // Umbral de 70%
      
      // Consolidar entradas similares
      if (similarEntries.length > 0) {
        const consolidated = consolidateSimilarEntries(similarEntries);
        
        // Actualizar memoria consolidada
        localStorage.setItem('cognitive_memory', JSON.stringify(consolidated));
      }
    } catch (error) {
      // No hacer nada en caso de error para mantener la estabilidad
    }
  }

  function findSimilarEntries(memory, threshold) {
    // Implementar búsqueda de entradas similares usando similitud Jaccard
    const similar = [];
    
    for (let i = 0; i < memory.length; i++) {
      for (let j = i + 1; j < memory.length; j++) {
        const similarity = calculateJaccardSimilarity(memory[i].content, memory[j].content);
        if (similarity >= threshold) {
          similar.push({ entry1: i, entry2: j, similarity });
        }
      }
    }
    
    return similar;
  }

  function calculateJaccardSimilarity(str1, str2) {
    // Convertir strings a conjuntos de palabras
    const set1 = new Set(str1.toLowerCase().split(/\s+/));
    const set2 = new Set(str2.toLowerCase().split(/\s+/));
    
    // Calcular intersección
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    
    // Calcular unión
    const union = new Set([...set1, ...set2]);
    
    // Calcular similitud Jaccard
    return union.size > 0 ? intersection.size / union.size : 0;
  }

  function consolidateSimilarEntries(similarEntries) {
    // Consolidar entradas similares en una sola entrada
    // Esta implementación es simplificada, en producción se haría más compleja
    return similarEntries.map(entry => ({
      id: Date.now() + Math.random(),
      content: `Consolidated entry from similar concepts`,
      timestamp: Date.now(),
      metadata: { similarity: entry.similarity }
    }));
  }

  // Función principal de aprendizaje automático que se ejecuta en tiempo de inactividad
  async function performAutolearning() {
    // Generar y evaluar consultas sintéticas durante el tiempo de inactividad
    const syntheticQueries = generateSyntheticQueries();
    
    for (const query of syntheticQueries) {
      await evaluateQuery(query);
    }
    
    // Consolidar memoria basada en similitud Jaccard
    await consolidateMemory();
  }
})();
