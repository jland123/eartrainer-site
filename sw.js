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
const BUILD = '6530afa1d6';
const ASSETS = ["assets/AccountCard-B9ghGA6N.js","assets/CosmeticPreview-qDN37mFC.js","assets/CustomSongs-U_AhXWKU.js","assets/DailyPage-B3gSPS1f.js","assets/DailyPage-Ca-W3RTN.css","assets/DailySongPage-B0StHW_k.js","assets/DailySongPage-qwf0_Y4M.css","assets/DrumPad-ClSuWUa-.js","assets/DuelOfferCard-B_kW7JJR.js","assets/DuelPage-CzJ9DJiD.css","assets/DuelPage-IxaYtSHR.js","assets/GateAccount-DLawvE9d.js","assets/Hotkeys-ByfyM9Be.js","assets/Icon-C-0txwdJ.js","assets/InfoPages-LgYgNVp0.js","assets/LeaguePage-D2OvQlHH.css","assets/LeaguePage-DhymfWOo.js","assets/LearnNav-Cnd899qK.js","assets/NoteTiles-CKhYEWEW.js","assets/OnlineLocked-DBxvraKb.js","assets/PianoRoll-C7SnP9UK.js","assets/PracticeHub-CzKEzGQv.js","assets/PracticeLocked-BDnD9jHl.js","assets/ProPage-Db_-ISVb.js","assets/ProfilePage-lezBJBiF.js","assets/ProgressChart-2uRqnfdH.js","assets/ProgressPage-BipmRb3Y.js","assets/Quickfire-Dd2xsMm5.css","assets/Quickfire-g3ZNpYz2.js","assets/RandomPractice-DnlQV11g.js","assets/Replay-Bt13TLxY.js","assets/RewardsPage-Cd09MXJy.js","assets/RoadmapPage-DWXDwCuV.js","assets/SectionPage-BjYNhvz6.js","assets/SessionRunner-D6hNXGUs.js","assets/SettingsForm-HXPHjqr7.js","assets/SettingsPage-BTC6-55R.js","assets/ShareGift-CgeMzXPM.js","assets/SongLibrary-C68jtVDF.js","assets/SongPractice-MK6duZqq.js","assets/StillFree-BZlMhnJt.js","assets/TrainingPage-DJNe0VCx.js","assets/actions-CPwuR4D3.js","assets/appInfo-D4Z6pwdI.js","assets/appStore-Ccy0fs4a.js","assets/audio-DGPF7UZn.css","assets/audio-sbcYDEAk.js","assets/catalog-o0knPIGy.js","assets/contact-DP_lx1De.js","assets/content-WYRbjLAc.js","assets/cosmetics-CjRJGgLt.js","assets/dailySchedule-yOuRH5a1.js","assets/dist-CVPAM7_G.js","assets/duel-D24dan-M.js","assets/earProfile-CuAgclLf.js","assets/key-CHN7rbmX.js","assets/main-B1XiFxPk.js","assets/main-BQ4QCSx1.css","assets/matchEar-UQxGmM5j.js","assets/melody-C0SLBuBg.js","assets/platform-Y4U5OOrB.js","assets/practice-BnL22eLC.css","assets/practiceLimit-DTdeixh1.js","assets/presets-CmQSKUyp.js","assets/react-FxhyDkwW.js","assets/roadmap-DagBwEyx.js","assets/rolldown-runtime-XKyaHtl9.js","assets/rounds-CyoMH_zJ.js","assets/rules-BaablwUC.css","assets/rules-BvlnltcG.js","assets/run-CBKXuxNE.js","assets/schedule-DWclCeEP.js","assets/serverError-CRa6eI2t.js","assets/settings-C4O0EfET.js","assets/store-C7uLL2yI.js","assets/survival-D4G6eJvQ.js","assets/sync-B5B1OA2P.js","assets/take-52lmhm-l.js","assets/typeInfo-BzzjkWGr.js","assets/usage-Da6UyHhy.js"];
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
