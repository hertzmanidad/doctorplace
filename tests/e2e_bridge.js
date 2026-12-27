const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(root + '/index.html', 'utf8');
const inline = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const bridge = fs.readFileSync(root + '/brain-bridge.js', 'utf8');
const legacyBrain = JSON.parse(fs.readFileSync(root + '/tests/fixtures/brain.json', 'utf8'));

function makeSandbox(brain, failFetch = false) {
  const elements = new Map();
  const ctx = new Proxy({}, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return () => {};
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    }
  });
  function element(id) {
    if (elements.has(id)) return elements.get(id);
    const el = {
      id,
      style: {},
      classList: { add() {}, remove() {} },
      addEventListener() {},
      focus() {},
      value: '',
      innerHTML: '',
      scrollHeight: 0,
      scrollTop: 0,
      clientWidth: 800,
      clientHeight: 900,
      getBoundingClientRect: () => ({ left: 0, top: 0 }),
      setPointerCapture() {}
    };
    if (id === 'c') {
      el.getContext = () => ctx;
      el.width = 800;
      el.height = 900;
    }
    elements.set(id, el);
    return el;
  }
  const document = {
    readyState: 'complete',
    getElementById: element,
    addEventListener() {}
  };
  const storage = new Map();
  const sandbox = {
    console,
    document,
    localStorage: {
      getItem: key => storage.has(key) ? storage.get(key) : null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    },
    fetch: async () => {
      if (failFetch) throw new Error('offline');
      return { ok: true, json: async () => brain };
    },
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
    requestAnimationFrame() {},
    devicePixelRatio: 1,
    performance: { now: () => Date.now() },
    setTimeout,
    clearTimeout,
    AbortController
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(inline, sandbox, { filename: 'index-inline.js' });
  vm.runInContext(bridge, sandbox, { filename: 'brain-bridge.js' });
  return sandbox;
}

async function ready(sandbox) {
  await new Promise(resolve => setTimeout(resolve, 80));
  assert.strictEqual(typeof sandbox.generateResponse, 'function');
}

(async () => {
  const sandbox = makeSandbox(legacyBrain);
  await ready(sandbox);

  const greeting = sandbox.generateResponse('Hola!');
  assert.strictEqual(greeting.kind, 'greeting');
  assert.strictEqual(greeting.needsClarification, false);

  const identity = sandbox.generateResponse('Cómo te llamas?');
  assert.strictEqual(identity.kind, 'identity');
  assert.ok(identity.text.startsWith('Soy Doctor Place'));
  assert.ok(!identity.text.includes('Quetta QB'));
  assert.strictEqual(identity.needsClarification, false);

  const acknowledgement = sandbox.generateResponse('ok');
  assert.strictEqual(acknowledgement.kind, 'conversation');
  assert.strictEqual(acknowledgement.needsClarification, false);

  const affection = sandbox.generateResponse('te amo');
  assert.strictEqual(affection.kind, 'conversation');
  assert.strictEqual(affection.needsClarification, false);
  assert.ok(affection.text.includes('Gracias'));

  const thanks = sandbox.generateResponse('gracias');
  assert.strictEqual(thanks.kind, 'conversation');
  assert.strictEqual(thanks.needsClarification, false);

  const mathOne = sandbox.generateResponse('5+5?');
  assert.strictEqual(mathOne.kind, 'math');
  assert.strictEqual(mathOne.text, '5+5 = 10');
  assert.strictEqual(mathOne.method, 'Cálculo determinista local');
  assert.strictEqual(mathOne.needsClarification, false);

  const mathTwo = sandbox.generateResponse('10+10');
  assert.strictEqual(mathTwo.text, '10+10 = 20');

  const mathWords = sandbox.generateResponse('¿cuánto es (2+3)*4?');
  assert.strictEqual(mathWords.text, '(2+3)*4 = 20');

  const unknown = sandbox.generateResponse('¿cuál es la capital de Francia?');
  assert.strictEqual(unknown.needsClarification, true);

  const legacy = sandbox.generateResponse('¿qué es un telecentro?');
  assert.strictEqual(legacy.needsClarification, true);
  assert.ok(!legacy.text.includes('Un telecentro'));

  const photosynthesis = legacyBrain.axioms.find(ax => (ax.source_url || '').includes('Q11982'));
  assert.ok(photosynthesis, 'fixture sin axioma de Wikidata');
  const factual = sandbox.generateResponse(photosynthesis.text);
  assert.strictEqual(factual.fromBrain, true);
  assert.strictEqual(factual.source, 'https://www.wikidata.org/wiki/Q11982');
  assert.strictEqual(factual.delta, true);

  assert.ok(legacyBrain.reflection_qa.length > 0, 'fixture sin Q&A de reflexión');
  {
    const record = legacyBrain.reflection_qa[0];
    const reflected = sandbox.generateResponse(record.question);
    assert.strictEqual(reflected.kind, 'reflection');
    assert.strictEqual(reflected.text, record.answer);
    assert.strictEqual(reflected.source, record.source_uri);
    assert.strictEqual(reflected.needsClarification, false);
    const formula = record.question.match(/<<([\s\S]+?)>>/)[1];
    const paraphrase = `Reflexión local: clasifica <<${formula}>> como SAT o UNSAT y justifica con la prueba.`;
    const paraphrased = sandbox.generateResponse(paraphrase);
    assert.strictEqual(paraphrased.kind, 'reflection');
    assert.strictEqual(paraphrased.text, record.answer);
    assert.strictEqual(paraphrased.axiomId, record.canonical_id);
    const unknownFormula = sandbox.generateResponse('¿Es satisfacible la fórmula <<(x1)>>?');
    assert.strictEqual(unknownFormula.needsClarification, true);
  }

  const ambientLength = vm.runInContext('conversation.length', sandbox);
  sandbox.breatheFromOutside();
  sandbox.breatheFromOutside();
  assert.strictEqual(vm.runInContext('conversation.length', sandbox), ambientLength + 2);

  const ui = makeSandbox(legacyBrain);
  await ready(ui);
  ui.renderMessages();
  assert.ok(ui.document.getElementById('messages').innerHTML.includes('Cuando uno Es y Está'));
  function sendThroughUi(text) {
    ui.document.getElementById('ta').value = text;
    ui.sendMessage();
    return vm.runInContext('conversation', ui).at(-1);
  }
  const uiOk = sendThroughUi('ok');
  assert.strictEqual(uiOk.role, 'doctor');
  assert.strictEqual(uiOk.kind, 'conversation');
  assert.strictEqual(uiOk.needsClarification, false);
  assert.ok(ui.document.getElementById('messages').innerHTML.includes('msg-meta'));
  const uiAffection = sendThroughUi('te amo');
  assert.strictEqual(uiAffection.kind, 'conversation');
  assert.ok(!uiAffection.text.includes('No encuentro una respuesta'));
  const uiMath = sendThroughUi('5+5?');
  assert.strictEqual(uiMath.text, '5+5 = 10');

  await sandbox.DOCTOR_BRAIN.reload();
  assert.strictEqual(sandbox.generateResponse('Hola!').kind, 'greeting');
  assert.strictEqual(sandbox.generateResponse('Cómo te llamas?').kind, 'identity');

  const offline = makeSandbox(legacyBrain, true);
  await ready(offline);
  assert.strictEqual(offline.generateResponse('Hola!').kind, 'greeting');
  assert.strictEqual(offline.generateResponse('¿cuál es la capital de Francia?').needsClarification, true);

  const sourcedBrain = {
    gen: 1,
    ts: 1,
    axioms: [{
      id: 'a1',
      text: 'La fotosíntesis convierte la luz en energía química.',
      chakra: 'garganta',
      modalidad: 'ser',
      coherencia: 0.9,
      source: 'https://example.org/fotosintesis'
    }],
    resonance: []
  };
  const sourced = makeSandbox(sourcedBrain);
  await ready(sourced);
  const answer = sourced.generateResponse('¿qué es la fotosíntesis y cómo convierte la luz en energía química?');
  assert.strictEqual(answer.fromBrain, true);
  assert.strictEqual(answer.source, 'https://example.org/fotosintesis');

  const invalidBrain = JSON.parse(JSON.stringify(legacyBrain));
  invalidBrain.reflection_qa[0].proof.verified = false;
  const invalidReflection = makeSandbox(invalidBrain);
  await ready(invalidReflection);
  assert.strictEqual(
    invalidReflection.generateResponse(invalidBrain.reflection_qa[0].question).needsClarification,
    true
  );

  const deltaOnly = makeSandbox({
    gen: 1,
    axioms: [],
    delta_store: legacyBrain.delta_store,
    reflection_qa: []
  });
  await ready(deltaOnly);
  const deltaAnswer = deltaOnly.generateResponse(photosynthesis.text);
  assert.strictEqual(deltaAnswer.fromBrain, true);
  assert.strictEqual(deltaAnswer.delta, true);

  const unsourcedDelta = makeSandbox({
    gen: 1,
    axioms: [],
    delta_store: [{...legacyBrain.delta_store[0], source_url: '', source: 'wikidata'}],
    reflection_qa: []
  });
  await ready(unsourcedDelta);
  assert.strictEqual(unsourcedDelta.generateResponse(photosynthesis.text).needsClarification, true);

  console.log('HTML + bridge E2E: legacy, fuente, delta, reflexión, holdout negativo, invalid proof y offline OK');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
