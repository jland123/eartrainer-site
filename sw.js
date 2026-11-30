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
const BUILD = 'b5b6c3473b';
const ASSETS = ["assets/CosmeticPreview-gYLXxG7v.js","assets/CustomSongs-DtHb9sCg.js","assets/DailyPage-CGOw5KTK.js","assets/DailyPage-Ca-W3RTN.css","assets/DailySongPage-Bgpk6NhJ.js","assets/DailySongPage-CxzVmzXG.css","assets/DrumPad-DDSn9KDK.js","assets/DuelOfferCard-BQcFpa9y.js","assets/DuelPage-CutSR8YX.css","assets/DuelPage-D1RjeaNe.js","assets/Hotkeys-B6Vys1oJ.js","assets/Icon-CBeg3cC5.js","assets/InfoPages-DmGdbWtR.js","assets/LeaguePage-CMDOb5rY.css","assets/LeaguePage-DtpYa-hB.js","assets/NoteTiles-BiOJaJMh.js","assets/OnlineLocked-T_S2YaOs.js","assets/PianoKeyboard-C2xX0bih.js","assets/PianoRoll-CuGa4aK_.js","assets/PracticeHub-CTP1VnJM.js","assets/PracticeLocked-CQ1Y-DKs.js","assets/ProPage-BZNb_qZs.js","assets/ProParts-oyXh1Hzo.js","assets/ProParts-uW785frH.css","assets/ProfilePage-BdKLNJBM.js","assets/ProgressChart-DKm8-mWv.js","assets/ProgressPage-DNRY8wY5.js","assets/RandomPractice-BgS9JaB4.js","assets/RewardsPage-BaVxRY-D.js","assets/RoadmapPage-JbxbdHSu.js","assets/SectionPage-B2yA171U.js","assets/SessionRunner-fmmV9hV4.js","assets/SettingsForm-MfsgU3ps.js","assets/SettingsPage-DVxmO5te.js","assets/ShareGift-D3DPYKGf.js","assets/SongLibrary-CE7-fxuW.js","assets/SongPractice-_dZaCoQ0.js","assets/StillFree-ett5Gh1F.js","assets/TrainingPage-lYSJLyUc.js","assets/actions-CsJoElrq.js","assets/appInfo-CVjq4h_z.js","assets/appStore-wVTuEEeH.js","assets/contact-DP_lx1De.js","assets/content--83YF1gN.js","assets/cosmetics-CZCNiALJ.js","assets/dailySchedule-BGvZg6TR.js","assets/dist-CVPAM7_G.js","assets/duel-BOMZ0vQf.js","assets/instrument-sans-Chlbrycc.css","assets/instrument-sans-D0OXMkCW.js","assets/key-cW5v7nxm.js","assets/main-BF6q415N.js","assets/main-CjPkOzks.css","assets/matchEar-C5BiDOlA.js","assets/melody-4CWPSwm0.js","assets/practice-8FL5g0Ag.css","assets/practiceLimit-IlGZG9Aa.js","assets/presets-BkkoBIf7.js","assets/price-C9QrHvNl.js","assets/purchase-DxZ-Njd7.js","assets/react-yghMKqPI.js","assets/roadmap-CX7xamxd.js","assets/rolldown-runtime-XKyaHtl9.js","assets/rounds-YnH9UuZh.js","assets/schedule-DWclCeEP.js","assets/serverError-Ba4r7ucF.js","assets/settings-CiFN7yh9.js","assets/survival-CHPzMz8e.js","assets/take-52lmhm-l.js","assets/typeInfo-CKkRYcdi.js","assets/usage-Gn6c_A7c.js"];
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
