// Offline support (brief: Practice and a downloaded Daily Melody work offline).
// - Install precaches the page, the content, and every built JS/CSS file (the build fills in ASSETS and BUILD,
//   see vite.config.ts), so one visit is enough to open any page offline; the piano samples come along too.
// - Registration (src/serviceWorker.ts): a returning visitor registers at load as always; a first visit only after
//   the player's first interaction (or first sound) and the chosen instrument's samples, so a visitor who leaves
//   without touching the page downloads none of this.
// - Pages and content: network-first (fresh when online), the cached copy when offline. A page request that
//   hangs for 4 s on a bad connection is answered from the cache while the network keeps trying in the background.
// - Hashed build files: cache-first (their names change whenever their content does).
// - Instrument samples: cache-first in their own cache, which survives app updates (the files never change;
//   bump AUDIO if one ever does).
const BUILD = 'a535dc6738';
const ASSETS = ["assets/AccountCard-G4mIT8sr.js","assets/CosmeticPreview-BKcDiPQz.js","assets/CustomSongs-jYDX685u.js","assets/DailyPage-BnbR8rQY.js","assets/DailyPage-Ca-W3RTN.css","assets/DailySongPage-D0ahV_nh.js","assets/DailySongPage-qwf0_Y4M.css","assets/DrumPad-DPc0zEwf.js","assets/DuelOfferCard-BdmQXfQ8.js","assets/DuelPage-CzJ9DJiD.css","assets/DuelPage-DyZWvbqC.js","assets/GateAccount-CNzldhmY.js","assets/Hotkeys-DQcuO0uR.js","assets/Icon-C-0txwdJ.js","assets/InfoPages-CXKbBOHL.js","assets/LeaguePage-Bo-FdG5J.js","assets/LeaguePage-D2OvQlHH.css","assets/LearnNav-Cnd899qK.js","assets/NoteTiles-8m6n9mTh.js","assets/OnlineLocked-BMUL_Rxi.js","assets/PianoRoll-CkAlZBL2.js","assets/PracticeHub-DuWVh6Aw.js","assets/PracticeLocked-CZDXvckS.js","assets/ProPage-DdEkFw_j.js","assets/ProfilePage-cD0vCm9I.js","assets/ProgressChart-37adIXoo.js","assets/ProgressPage-Bg-1_uDI.js","assets/Quickfire-C0RgLa9I.js","assets/Quickfire-Dd2xsMm5.css","assets/RandomPractice-Blz6cPbz.js","assets/Replay-3KwyIXVB.js","assets/RewardsPage-CRpc7k8V.js","assets/RoadmapPage-CXUDf_wW.js","assets/SectionPage-DKXipu7X.js","assets/SessionRunner-Bhzzx1fo.js","assets/SettingsForm-f9jdxL_D.js","assets/SettingsPage-ks5X8xjV.js","assets/ShareGift-xoozVIN_.js","assets/SongLibrary-dbNG53ov.js","assets/SongPractice-Cx_A6Xjn.js","assets/StillFree-Dp-xChZg.js","assets/TrainingPage-Cxxsdx5q.js","assets/actions-DlpqbkCU.js","assets/appInfo-DAcEZ44X.js","assets/appStore-CmiuXMwE.js","assets/audio-CQn_xAZx.js","assets/audio-DGPF7UZn.css","assets/catalog-o0knPIGy.js","assets/contact-DP_lx1De.js","assets/content-WYRbjLAc.js","assets/cosmetics-CjRJGgLt.js","assets/dailySchedule-yOuRH5a1.js","assets/dist-CVPAM7_G.js","assets/dist-ZWQzrzai.js","assets/duel-Cy5wGflU.js","assets/earProfile-CuAgclLf.js","assets/esm-wDjMadRH.js","assets/key-CHN7rbmX.js","assets/main-DAd6xwNM.js","assets/main-DLbHRbYE.css","assets/matchEar-CH578HZ7.js","assets/melody-C0SLBuBg.js","assets/platform-DsjLLEzw.js","assets/practice-BnL22eLC.css","assets/practiceLimit-BSjzZvyv.js","assets/presets-CmQSKUyp.js","assets/price-91mj1pUD.js","assets/price-BaablwUC.css","assets/react-FxhyDkwW.js","assets/roadmap-DagBwEyx.js","assets/rolldown-runtime-XKyaHtl9.js","assets/rounds-CyoMH_zJ.js","assets/run-DCpL5uzd.js","assets/schedule-DWclCeEP.js","assets/settings-C4O0EfET.js","assets/store-C7uLL2yI.js","assets/survival-D4G6eJvQ.js","assets/take-52lmhm-l.js","assets/typeInfo-BzzjkWGr.js","assets/usage-IzYuPlrR.js","assets/web-D0EZotxK.js"];
const APP = `eartrainer-v18-${BUILD}`;
const AUDIO = 'eartrainer-audio-v1';
const SHELL = ['./content/content.v1.json', './icon.svg', './icon-180.png', './icon-192.png', './manifest.webmanifest'];
const PIANO = ['A2', 'C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6', 'Ds6', 'Fs6', 'A6', 'C7'].map((n) => `./audio/piano/${n}.mp3`);
const PAGE_TIMEOUT_MS = 4000;
// One entry per URL, so the Vary header (some servers send `Vary: Origin`, and module scripts carry an Origin) must not cause misses.
const MATCH = { ignoreVary: true };

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const app = await caches.open(APP);
      // The page itself skips the HTTP cache so it always matches the ASSETS of this build.
      await app.addAll([new Request('./', { cache: 'reload' }), ...SHELL, ...ASSETS.map((a) => `./${a}`)]);
      // Best effort: the page usually fetched these already (HTTP cache), and a missing one must not block the update.
      const audio = await caches.open(AUDIO);
      await Promise.allSettled(PIANO.map(async (u) => (await audio.match(u, MATCH)) || audio.add(u)));
    })(),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== APP && k !== AUDIO).map((k) => caches.delete(k)));
      // Lets the page request start while the worker boots.
      await self.registration.navigationPreload?.enable().catch(() => {});
      await self.clients.claim();
    })(),
  );
});

/** Only good, same-origin responses are cached: a 404 or 500 must not replace the working offline copy. */
function store(e, cacheName, key, res) {
  if (res.ok && res.type === 'basic') {
    const copy = res.clone();
    e.waitUntil(caches.open(cacheName).then((c) => c.put(key, copy)));
  }
  return res;
}

function cacheFirst(e, cacheName) {
  return caches.match(e.request, MATCH).then((hit) => hit || fetch(e.request).then((res) => store(e, cacheName, e.request, res)));
}

/** Network first; the cached copy (then `fallback`) when the network fails, or after `timeoutMs` if one is cached. */
function networkFirst(e, key, fallback, timeoutMs, network) {
  const fromCache = () => caches.match(key, MATCH).then((hit) => hit || (fallback ? caches.match(fallback, MATCH) : undefined));
  const net = (network ?? fetch(e.request)).then((res) => store(e, APP, key, res));
  e.waitUntil(net.catch(() => {}));
  return new Promise((resolve) => {
    let settled = false;
    const answer = (res) => {
      if (settled || !res) return;
      settled = true;
      resolve(res);
    };
    const timer = timeoutMs ? setTimeout(() => fromCache().then(answer), timeoutMs) : 0;
    net.then(
      (res) => {
        clearTimeout(timer);
        answer(res);
      },
      () => {
        clearTimeout(timer);
        fromCache().then((hit) => answer(hit || Response.error()));
      },
    );
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/assets/')) return e.respondWith(cacheFirst(e, APP));
  if (url.pathname.includes('/audio/')) return e.respondWith(cacheFirst(e, AUDIO));
  if (req.mode === 'navigate') {
    // Hash routing: every page is the same document, kept under './' whatever its query string.
    const scope = new URL(self.registration.scope);
    const isApp = url.pathname === scope.pathname || url.pathname === `${scope.pathname}index.html`;
    const network = Promise.resolve(e.preloadResponse).then((r) => r || fetch(req));
    return e.respondWith(networkFirst(e, isApp ? './' : req, './', PAGE_TIMEOUT_MS, network));
  }
  e.respondWith(networkFirst(e, req, null, 0));
});
