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
const BUILD = 'dd77f4377b';
const ASSETS = ["assets/CosmeticPreview-DmCl1HOM.js","assets/CustomSongs-PgcOiWU-.js","assets/DailyPage-Ca-W3RTN.css","assets/DailyPage-DxjxyMLH.js","assets/DailySongPage-BB3KeGhr.js","assets/DailySongPage-qwf0_Y4M.css","assets/DrumPad-BgNqEmY1.js","assets/DuelOfferCard-CGblBGBB.js","assets/DuelPage-CzJ9DJiD.css","assets/DuelPage-RCVJWnVw.js","assets/Hotkeys-DKpAcJ3B.js","assets/Icon-CBeg3cC5.js","assets/InfoPages-BkQZeAyu.js","assets/LeaguePage-CiFDgpj0.js","assets/LeaguePage-D2OvQlHH.css","assets/NoteTiles-ChbkR94x.js","assets/OnlineLocked-B7yIfhx-.js","assets/PianoKeyboard-Drm-b6w7.js","assets/PianoRoll-B_qVydh0.js","assets/PracticeHub--1rTGAn9.js","assets/PracticeLocked-CCtYLj_5.js","assets/ProPage-BmLQ-KuX.js","assets/ProParts-CO5awGbN.js","assets/ProParts-DBHkTubp.css","assets/ProfilePage-BxO-O7Ob.js","assets/ProgressChart-DdPnMDX4.js","assets/ProgressPage-CoRwrvKk.js","assets/RandomPractice-DAd0uDlv.js","assets/RewardsPage-Wo6AWWct.js","assets/RoadmapPage-DOqfigeU.js","assets/SectionPage-Bbj6q3WM.js","assets/SessionRunner-CNoln_Bf.js","assets/SettingsForm-RQIgebcu.js","assets/SettingsPage-D5wLRb-M.js","assets/ShareGift-oI0fe0c1.js","assets/SongLibrary-DN42AtZY.js","assets/SongPractice-7dfD3VGA.js","assets/StillFree-BC8Z1f1L.js","assets/TrainingPage-C2L25L5z.js","assets/actions-DM-bMmNx.js","assets/appInfo-CVjq4h_z.js","assets/appStore-CdtAXxNN.js","assets/contact-DP_lx1De.js","assets/content-OX6VtMV1.js","assets/cosmetics-BuHRvu93.js","assets/dailySchedule-CkHpWHy1.js","assets/dist-CVPAM7_G.js","assets/duel-B09AMZ-V.js","assets/key-CTubDmOJ.js","assets/main-7tKvIj2o.js","assets/main-BYskSeMo.css","assets/matchEar-DLzjbMcw.js","assets/melody-iQ3f0FKV.js","assets/practice-Dt9OAr_z.css","assets/practiceLimit-HjcSolL2.js","assets/preload-helper-BFAxkntU.css","assets/preload-helper-Zx7lAds8.js","assets/presets-3rdDTpsj.js","assets/price-DgOaP1_V.js","assets/purchase-BBBtImny.js","assets/react-yghMKqPI.js","assets/roadmap-1jzkvQVF.js","assets/rolldown-runtime-XKyaHtl9.js","assets/rounds-Di3nZX7H.js","assets/schedule-DWclCeEP.js","assets/serverError-CvS1Qi3n.js","assets/settings-DF9kz8hL.js","assets/survival-BqAR6Xgu.js","assets/take-52lmhm-l.js","assets/typeInfo-CJ_7h-nb.js","assets/usage-51V1kqhM.js"];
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
