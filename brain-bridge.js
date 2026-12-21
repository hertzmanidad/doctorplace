(function () {
  const CONFIG = {
    sources: [
      'https://ipfs.filebase.io/ipns/k51qzi5uqu5dgdpm9oqodom3ko0qsu0gj8pq3nnuq31fmlgaaflaag63s7z1hyqx',
      'https://w3s.link/ipns/k51qzi5uqu5dgdpm9oqodom3ko0qsu0gj8pq3nnuq31fmlgaaflaag63s7z1hyqx',
      'https://nftstorage.link/ipns/k51qzi5uqu5dgdpm9oqodom3ko0qsu0gj8pq3nnuq31fmlgaaflaag63s7z1hyqx',
      'https://gateway.pinata.cloud/ipns/k51qzi5uqu5dgdpm9oqodom3ko0qsu0gj8pq3nnuq31fmlgaaflaag63s7z1hyqx',
      'https://ipfs.filebase.io/ipfs/QmPLbueATMyzvEg3dQF57SCUgpJcow1p9Vpc6VMxMqrEu8',
      'https://w3s.link/ipfs/QmPLbueATMyzvEg3dQF57SCUgpJcow1p9Vpc6VMxMqrEu8',
      'https://nftstorage.link/ipfs/QmPLbueATMyzvEg3dQF57SCUgpJcow1p9Vpc6VMxMqrEu8',
      './brain.json',
      './engine/brain.json',
    ],
    timeout: 8000,
    dbWeight: 0.35,
    cacheKey: 'doctorplace.brain.v1',
    cacheTTL: 1000 * 60 * 60 * 3,
  };

  const CHAKRA_IDX = {
    base: 0, regen: 1, raiz: 2, sacro: 3, plexo: 4,
    corazon: 5, garganta: 6, ajna: 7, corona: 8,
  };

  const THEME_MAP = {
    perdon:     ['raiz', 'regen', 'corona'],
    conversion: ['sacro', 'garganta', 'plexo'],
    compasion:  ['corazon', 'regen', 'plexo'],
    amor:       ['corazon', 'corona', 'regen'],
    justicia:   ['garganta', 'raiz', 'ajna'],
    paz:        ['corona', 'garganta', 'corazon'],
    generic:    ['ajna', 'plexo', 'corona'],
  };

  const AXIOM_TO_THEME = {
    raiz: 'perdon', regen: 'compasion', sacro: 'conversion',
    plexo: 'conversion', corazon: 'amor', garganta: 'justicia',
    ajna: 'paz', corona: 'paz', base: 'paz',
  };

  let BRAIN = null;

  function readCache() {
    try {
      const raw = localStorage.getItem(CONFIG.cacheKey);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (Date.now() - obj.ts > CONFIG.cacheTTL) return null;
      return obj.data;
    } catch { return null; }
  }

  function writeCache(data) {
    try {
      localStorage.setItem(CONFIG.cacheKey,
        JSON.stringify({ ts: Date.now(), data }));
    } catch {}
  }

  async function fetchTimeout(url) {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), CONFIG.timeout);
    try {
      const r = await fetch(url, {
        signal: ctrl.signal,
        cache: 'no-store',
        mode: 'cors',
      });
      clearTimeout(to);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      clearTimeout(to);
      throw e;
    }
  }

  async function trySources() {
    for (const url of CONFIG.sources) {
      try {
        const data = await fetchTimeout(url);
        if (data && Array.isArray(data.axioms)) {
          console.log('[brain] fuente:', url, '· gen', data.gen,
                      '· axioms', data.axioms.length);
          return data;
        }
      } catch (e) {
        console.warn('[brain] fallo:', url, e.message);
      }
    }
    return null;
  }

  async function loadBrain() {
    BRAIN = readCache();
    if (!BRAIN) {
      BRAIN = await trySources();
      if (BRAIN) writeCache(BRAIN);
    }
    if (!BRAIN) {
      console.warn('[brain] sin backend — el chat sigue standalone');
      return;
    }
    installHook();
    exposeDebug();
  }

  function installHook() {
    if (window.__brainHooked) return;
    if (typeof window.generateResponse !== 'function') {
      setTimeout(installHook, 200);
      return;
    }
    window.__brainHooked = true;

    try {
      if (typeof IDENTITY_RESPONSES !== 'undefined' && Array.isArray(IDENTITY_RESPONSES)) {
        for (const ax of BRAIN.axioms) {
          if (ax.modalidad === 'ser' && !IDENTITY_RESPONSES.includes(ax.text)) {
            IDENTITY_RESPONSES.push(ax.text);
          }
        }
      }
    } catch (e) { console.warn('[brain] identity merge:', e.message); }

    try {
      if (typeof THEME_BODIES === 'object') {
        for (const ax of BRAIN.axioms) {
          const theme = AXIOM_TO_THEME[ax.chakra];
          const bucket = THEME_BODIES[theme];
          if (bucket && !bucket.includes(ax.text)) {
            bucket.push(ax.text);
          }
        }
      }
    } catch (e) { console.warn('[brain] theme merge:', e.message); }

    try {
      const origPick = window.pickNodeForTheme;
      window.pickNodeForTheme = function (theme) {
        if (Math.random() < 0.6 && BRAIN.axioms.length) {
          const pool = THEME_MAP[theme] || THEME_MAP.generic;
          const present = pool.filter(c =>
            BRAIN.axioms.some(a => a.chakra === c));
          if (present.length) {
            const ch = present[Math.floor(Math.random() * present.length)];
            const idx = CHAKRA_IDX[ch];
            if (typeof idx === 'number') return idx;
          }
        }
        return origPick(theme);
      };
    } catch (e) { console.warn('[brain] pickNode:', e.message); }

    try {
      const origGen = window.generateResponse;
      window.generateResponse = function (text) {
        if (Math.random() < CONFIG.dbWeight) {
          const dbResp = pickFromBrain(text);
          if (dbResp) return dbResp;
        }
        return origGen(text);
      };
    } catch (e) { console.warn('[brain] generateResponse:', e.message); }

    console.log('[brain] hook instalado');
  }

  function pickFromBrain(userText) {
    if (!BRAIN || !BRAIN.axioms.length) return null;
    const lower = (userText || '').toLowerCase();
    const userWords = new Set(lower.match(/[a-záéíóúñü]{4,}/g) || []);
    if (userWords.size === 0) return null;

    const scored = BRAIN.axioms.map(ax => {
      const axWords = new Set(
        ax.text.toLowerCase().match(/[a-záéíóúñü]{4,}/g) || []);
      let score = 0;
      for (const w of userWords) if (axWords.has(w)) score += 2;
      if (ax.modalidad === 'ser') score += 1;
      score += (ax.coherencia || 0);
      return { ax, score };
    }).sort((a, b) => b.score - a.score);

    const best = scored[0];
    if (!best || best.score < 2) return null;
    const nodeIdx = CHAKRA_IDX[best.ax.chakra];
    return {
      text: best.ax.text,
      node: typeof nodeIdx === 'number' ? nodeIdx : 8,
      isIdentity: best.ax.modalidad === 'ser',
      fromBrain: true,
      axiomId: best.ax.id,
    };
  }

  function exposeDebug() {
    window.DOCTOR_BRAIN = {
      get: () => BRAIN,
      reload: async () => {
        localStorage.removeItem(CONFIG.cacheKey);
        window.__brainHooked = false;
        await loadBrain();
      },
      sources: CONFIG.sources,
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadBrain);
  } else {
    loadBrain();
  }
})();
