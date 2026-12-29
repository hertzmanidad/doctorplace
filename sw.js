const CACHE_NAME = "an01-immortal-v2";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./brain.json",
  "./slm_weights.json",
  "./dialog_rules.json",
  "./an01-transcendence-mesh.js",
  "./an01-multilingual.js",
  "./sovereign-master-lang.js",
  "./sovereign-skills.js",
  "./brain-bridge.js", "./supertelemetry.js", "./sovereign-worker.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(self.clients.claim().catch(()=>{}));
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
