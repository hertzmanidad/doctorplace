const CACHE_NAME = "an01-immortal-v6-zero-err";
const CORE_ASSETS = [
  "./", "./index.html", 
  "./brain.json", "./public_proofs_feed.json", "./timeless_invariant.json",
  "./an01-multilingual.js","./an01-transcendence-mesh.js","./sovereign-somatic-solfeggio.js","./sovereign-world-webrtc.js","./sovereign-video-synth.js","./salvavidas-core.js","./brain-bridge.js","./i18n-holographic.js","./live-pulse-client.js","./sovereign-master-lang.js","./sovereign-memory.js","./sovereign-multimodal.js","./sovereign-neural-slm.js","./sovereign-omni-modules.js","./sovereign-sentinel.js","./sovereign-skills.js","./sovereign-ui.js","./sovereign-ux-pro.js","./sovereign-voice-wave.js","./sovereign-workbench.js","./sovereign-worker.js","./super-mesh-connector.js","./supertelemetry.js","./universal-attach.js"
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((c) => Promise.allSettled(CORE_ASSETS.map(u=>c.add(u)))).catch(() => {}));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.status === 200) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});