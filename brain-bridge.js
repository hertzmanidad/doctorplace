(function () {
  const IPNS = 'k51qzi5uqu5dgdpm9oqodom3ko0qsu0gj8pq3nnuq31fmlgaaflaag63s7z1hyqx';
  const BUST = Date.now();

  const CONFIG = {
    sources: [
      `./brain.json?v=${BUST}`,
      `https://raw.githubusercontent.com/hertzmanidad/doctorplace/main/brain.json?t=${BUST}`,
      `./engine/brain.json?v=${BUST}`,
      `https://ipfs.filebase.io/ipns/${IPNS}`,
      `https://ipfs.io/ipns/${IPNS}`
    ],
    timeout: 4500,
    raceWindow: 2200,
    dbWeight: 0.45,
    cacheKey: 'doctorplace.brain.v5',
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

  let BRAIN = null;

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
            if (pending === 0) {
              clearTimeout(windowTimer);
              finish();
            }
          })
          .catch(() => {
            pending--;
            if (pending === 0) {
              clearTimeout(windowTimer);
              finish();
            }
          });
      });
    });
  }

  function installHook() {
    if (window.__brainHooked) return;
    if (typeof window.generateResponse !== 'function') {
      setTimeout(installHook, 100);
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
    } catch {}

    try {
      if (typeof THEME_BODIES === 'object' && THEME_BODIES) {
        for (const ax of BRAIN.axioms) {
          const theme = AXIOM_TO_THEME[ax.chakra];
          const bucket = THEME_BODIES[theme];
          if (bucket && !bucket.includes(ax.text)) bucket.push(ax.text);
        }
      }
    } catch {}

    try {
      const origPick = window.pickNodeForTheme;
      window.pickNodeForTheme = function (theme) {
        if (Math.random() < 0.7 && BRAIN.axioms.length) {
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
      window.generateResponse = function (text) {
        if (Math.random() < CONFIG.dbWeight) {
          const dbResp = pickFromBrain(text);
          if (dbResp) return dbResp;
        }
        return origGen(text);
      };
    } catch {}

    console.log('[brain] hook instalado · gen', BRAIN.gen, '· axioms', BRAIN.axioms.length);
  }

  function pickFromBrain(userText) {
    if (!BRAIN || !BRAIN.axioms.length) return null;
    const lower = (userText || '').toLowerCase();
    const userWords = new Set(lower.match(/[a-záéíóúñü]{4,}/g) || []);
    if (!userWords.size) return null;

    const scored = BRAIN.axioms.map(ax => {
      const axWords = new Set((ax.text.toLowerCase().match(/[a-záéíóúñü]{4,}/g) || []));
      let score = 0;
      for (const w of userWords) if (axWords.has(w)) score += 2;
      if (ax.modalidad === 'ser') score += 1;
      score += (Number(ax.coherencia) || 0);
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
      axiomId: best.ax.id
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
    if (!BRAIN) {
      console.warn('[brain] sin backend — standalone');
      return;
    }
    installHook();
    exposeDebug();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadBrain);
  } else {
    loadBrain();
  }
})();
