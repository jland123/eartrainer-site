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
const BUILD = '68123653b0';
const ASSETS = ["assets/AccountCard-rZRpsqFJ.js","assets/CosmeticPreview-DCzpTOH2.js","assets/CustomSongs-DNBnV5XU.js","assets/DailyPage-Ca-W3RTN.css","assets/DailyPage-Dt5buOmf.js","assets/DailySongPage-Clzk1LQ2.js","assets/DailySongPage-qwf0_Y4M.css","assets/DrumPad-CTxX7qlz.js","assets/DuelOfferCard-6hjNHTeA.js","assets/DuelPage-Co7THOkY.js","assets/DuelPage-CzJ9DJiD.css","assets/GateAccount-Dpy3ILGD.js","assets/Hotkeys-BviZ9lXH.js","assets/InfoPages-D7ZFspYa.js","assets/LeaguePage-BVKmA5UJ.js","assets/LeaguePage-D2OvQlHH.css","assets/NoteTiles-DPyL_EjY.js","assets/OnlineLocked-Cl3ui-QB.js","assets/PianoRoll-DP5NEK2Q.js","assets/PracticeHub-CwNf7IMp.js","assets/PracticeLocked-CM4KVS2L.js","assets/ProPage-DYGBvvJN.js","assets/ProfilePage-BcYUW4Bb.js","assets/ProgressChart-BPJDcP6Q.js","assets/ProgressPage-B3gqbgFj.js","assets/Quickfire-C38DG595.js","assets/Quickfire-DPMJ0sXh.css","assets/RandomPractice-D-z4OYkm.js","assets/Replay-Bo5wK6HG.js","assets/RewardsPage-D-e_Q38e.js","assets/RoadmapPage-WGo5SYOh.js","assets/SectionPage-BIFL1MFF.js","assets/SessionRunner-wqRGUBi3.js","assets/SettingsForm-CPhFxOWS.js","assets/SettingsPage-DUAGrNs4.js","assets/ShareGift-Y7KX8uzv.js","assets/SongLibrary-BafeuObH.js","assets/SongPractice-hBhbw74v.js","assets/StillFree-DyxWANs6.js","assets/TrainingPage-CpuI3QyY.js","assets/actions-EE2n-aTw.js","assets/appInfo-FdzipV5o.js","assets/appStore-CLt-o06v.js","assets/audio-DGPF7UZn.css","assets/audio-YSC8yS2g.js","assets/catalog-CWFjq6NS.js","assets/contact-DP_lx1De.js","assets/content-DItMA2rK.js","assets/cosmetics-BUx-ZT11.js","assets/dailySchedule-BHfhXJLu.js","assets/dist-CVPAM7_G.js","assets/duel-B-bfO6wX.js","assets/key-ceXw6opY.js","assets/main-BkQDLMuG.css","assets/main-DJAL_PoG.js","assets/matchEar-Cf6jeXT8.js","assets/melody-CFsl5xk7.js","assets/platform-CqXXayYW.js","assets/practice-Dt9OAr_z.css","assets/practiceLimit-IcFXMDHK.js","assets/presets-CDHmjxCw.js","assets/price-AZWELgk2.js","assets/price-BFAxkntU.css","assets/react-yghMKqPI.js","assets/roadmap-C_cjkRL0.css","assets/roadmap-DFwrec0o.js","assets/rolldown-runtime-XKyaHtl9.js","assets/rounds-D663c3Ik.js","assets/run-gg5PMXly.js","assets/schedule-DWclCeEP.js","assets/serverError-CRa6eI2t.js","assets/settings-DrP-PTuD.js","assets/store-CD6vZotU.js","assets/survival-B9rncOrq.js","assets/sync-DA1Y1tvz.js","assets/take-52lmhm-l.js","assets/typeInfo-CXch04XC.js","assets/usage-Bm6pONOV.js"];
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
