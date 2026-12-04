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
const BUILD = 'b995b3e57f';
const ASSETS = ["assets/AccountCard-Nr1DIqD5.js","assets/CosmeticPreview-BOp_CAbv.js","assets/CustomSongs-625AHljn.js","assets/DailyPage-Ca-W3RTN.css","assets/DailyPage-pfIFvAgG.js","assets/DailySongPage-C1uaP4at.js","assets/DailySongPage-qwf0_Y4M.css","assets/DrumPad-B4rM3X-H.js","assets/DuelOfferCard-Bgz3i3Yd.js","assets/DuelPage-CMlDoG3Q.js","assets/DuelPage-CzJ9DJiD.css","assets/GateAccount-ztioCGA9.js","assets/Hotkeys-CzgbXlVk.js","assets/Icon-C-0txwdJ.js","assets/InfoPages-KxVyMiiu.js","assets/LeaguePage-D2OvQlHH.css","assets/LeaguePage-DN-qtLgB.js","assets/LearnNav-Cnd899qK.js","assets/NoteTiles-B9bvUUZ-.js","assets/OnlineLocked-CyLsJELJ.js","assets/PianoRoll-C1WvtbZM.js","assets/PracticeHub-LfLWYYtK.js","assets/PracticeLocked-DprdO09U.js","assets/ProPage-DPas4Cfb.js","assets/ProfilePage-CwxLbHXn.js","assets/ProgressChart-D0tEO5pE.js","assets/ProgressPage-CyO5SSym.js","assets/Quickfire-C1oJ_gbs.js","assets/Quickfire-Dd2xsMm5.css","assets/RandomPractice-CIyOWkxd.js","assets/Replay-ChdvnAcH.js","assets/RewardsPage-C53Gb8RN.js","assets/RoadmapPage-BX5A9rLX.js","assets/SectionPage-DVm-w5km.js","assets/SessionRunner-CCoO1uaP.js","assets/SettingsForm-D-00xQou.js","assets/SettingsPage-CgF5eCpE.js","assets/ShareGift-BtyiW9_d.js","assets/SongLibrary-uPLIPiu3.js","assets/SongPractice-BAOae239.js","assets/StillFree-H49OPpKk.js","assets/TrainingPage-C_8lyab_.js","assets/actions-BHJMIR8j.js","assets/appInfo-BlordGk3.js","assets/appStore-BsoK98wI.js","assets/audio-DGPF7UZn.css","assets/audio-oReeHjnG.js","assets/catalog-CRYsZ63F.js","assets/contact-DP_lx1De.js","assets/content-WYRbjLAc.js","assets/cosmetics-BZvYdy_H.js","assets/dailySchedule-DrA4MrTl.js","assets/dist-CVPAM7_G.js","assets/duel-CnY_CV2p.js","assets/earProfile-CuAgclLf.js","assets/key-CHN7rbmX.js","assets/main-BbFBIrxh.js","assets/main-CFcmPfx3.css","assets/matchEar-Cm9IYsoZ.js","assets/melody-C0SLBuBg.js","assets/platform-BaPeXYHI.js","assets/practice-BnL22eLC.css","assets/practiceLimit-DBBedg-T.js","assets/presets-CmQSKUyp.js","assets/price-BaablwUC.css","assets/price-DlBtNEie.js","assets/react-FxhyDkwW.js","assets/roadmap-DczE6oqx.js","assets/rolldown-runtime-XKyaHtl9.js","assets/rounds-CyoMH_zJ.js","assets/run-E9VweaIw.js","assets/schedule-DWclCeEP.js","assets/serverError-CRa6eI2t.js","assets/settings-C4O0EfET.js","assets/store-C7uLL2yI.js","assets/survival-C0bxqbdY.js","assets/sync-BBASlGiE.js","assets/take-52lmhm-l.js","assets/typeInfo-BzzjkWGr.js","assets/usage-C0nFa19Q.js"];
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
