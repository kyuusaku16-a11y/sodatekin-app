// Bump this version whenever an app-shell asset changes.
const CACHE = 'sodatekin-app-v01363-20261213-records';
// Reuse the previous cache in place so a catalog update needs no second copy of the 25 MB model/runtime.
const PHOTO_CACHE = 'sodatekin-app-20261118-v094-meal-photo-1';
const ASSETS = [
  './src/meal-dock.js', './src/meal-entry.js', './src/meal-entry.css',
  './src/menu-view.js',
  './src/daily-words.js', './src/day-badges.js', './src/day-badges-view.js', './src/day-share.js', './src/day-badges.css',
  './src/assets/share/x-logo.svg', './src/assets/share/line-round.png',
  './src/workout-routines.js', './src/workout-routines-view.js', './src/workout-routines.css',
  './src/assets/character/manager.webp', './src/xp-label.js', './src/weight-chart.js', './src/weight-entry-view.js', './src/spirit.js', './src/calorie-target.js', './src/calorie-view.js', './src/home-view.js', './src/today-log.js', './src/home-diet.css', './src/mobile.css', './src/weights.js', './src/diet-summary.js',
  './src/training-notebook.js', './src/training-notebook-view.js', './src/training-notebook.css',
  './src/studio.css', './src/studio-character.js', './src/studio-registration.js', './src/assets/character/studio-f-ink-hd.webp', './src/assets/character/studio-f-portrait.webp', './src/assets/scenes/studio.webp', './src/assets/scenes/background-previews.webp',
  './src/assets/scenes/rain-arcade.webp', './src/assets/scenes/glass-atelier.webp', './src/assets/scenes/moon-observatory.webp',
  './src/assets/character/growth/male-1.webp', './src/assets/character/growth/male-2.webp', './src/assets/character/growth/male-3.webp', './src/assets/character/growth/male-4.webp', './src/assets/character/growth/male-5.webp',
  './src/assets/character/growth/female-2.webp', './src/assets/character/growth/female-3.webp', './src/assets/character/growth/female-4.webp', './src/assets/character/growth/female-5.webp', './src/assets/character/growth/male-portrait.webp',
  './output/imagegen/lounge-companions/index.html',
  './output/imagegen/lounge-companions/catalog.js',
  './output/imagegen/lounge-companions/growth-front.webp',
  './output/imagegen/lounge-companions/growth-rear.webp',
  './output/imagegen/lounge-companions/home-preview.webp',
  './output/imagegen/lounge-companions/pose-growth.webp',
  './output/imagegen/lounge-companions/illustrations/female-warmup.webp',
  './output/imagegen/lounge-companions/illustrations/female-coffee.webp',
  './output/imagegen/lounge-companions/illustrations/selected/female-print-tee.webp',
  './output/imagegen/lounge-companions/illustrations/female-monochrome-duet.jpg',
  './output/imagegen/lounge-companions/illustrations/selected/female-back-patch.webp',
  './output/imagegen/lounge-companions/illustrations/selected/female-roof-print.webp',
  './output/imagegen/lounge-companions/illustrations/selected/female-garden-black.webp',
  './output/imagegen/lounge-companions/illustrations/selected/female-court-visor.webp',
  './output/imagegen/lounge-companions/illustrations/selected/female-parlor-apron.webp',
  './output/imagegen/lounge-companions/illustrations/selected/female-lantern-blue.webp',
  './output/imagegen/lounge-companions/illustrations/selected/female-crimson-costume.webp',
  './output/imagegen/lounge-companions/illustrations/female-lace-stage.webp',
  './output/imagegen/lounge-companions/illustrations/selected/female-arcade-turn.webp',
  './output/imagegen/lounge-companions/illustrations/female-seated.webp',
  './output/imagegen/lounge-companions/illustrations/female-welcome.webp',
  './output/imagegen/lounge-companions/illustrations/female-stretch.webp',
  './output/imagegen/lounge-companions/illustrations/female-water.webp',
  './output/imagegen/lounge-companions/illustrations/female-laces.webp',
  './output/imagegen/lounge-companions/illustrations/female-turn.webp',
  './output/imagegen/lounge-companions/illustrations/male-bench.webp',
  './output/imagegen/lounge-companions/illustrations/male-stretch.webp',
  './output/imagegen/lounge-companions/illustrations/female-window-ribbon.webp',
  './output/imagegen/lounge-companions/illustrations/selected/female-glasshouse-letter.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-black-tee.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-black-cat.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-window-headdress.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-blue-tie.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-lantern-path.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-lattice-window.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-street-frills.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-backlit-twins.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-sea-sofa.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-red-ribbon.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-white-wings.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-gilded-sofa.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-sports-duet.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-black-lace.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-blue-bow.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-seaside-frills.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-pink-heart.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-cafe-heart.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-red-sofa.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-pool-ribbon.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-avenue-tie.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-window-duet.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-pleated-ribbon.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-cat-cushion.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-blue-curtain.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-blonde-duet.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-morning-kitchen.webp',
  './output/imagegen/lounge-companions/illustrations/female-ink-gold-pompoms.webp',
  './output/imagegen/lounge-companions/illustrations/album-previews.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5329.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5330.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5332.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5334.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5336.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5337.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5338.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5339.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5341.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5342.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5343.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5344.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5345.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5346.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5347.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5348.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5349.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5350.webp',
  './output/imagegen/lounge-companions/illustrations/female-snapshot-5351.webp',
  './output/imagegen/lounge-companions/illustrations/female-previews.webp',
  './output/imagegen/lounge-companions/illustrations/male-previews.webp',
  './src/password-review.js', './src/album-review-crypto.js',
  './src/badges.js', './src/album.js', './src/album-gallery.js', './src/lounge-gallery.js', './src/lounge-gallery.css',
  './src/pose-growth.js', './src/pose-anatomy-male.js', './src/pose-anatomy-female.js',
  './src/studio-poses.js', './src/assets/character/poses/pose-thumbnails.webp', './src/assets/character/poses/welcome.webp', './src/assets/character/poses/stretch.webp', './src/assets/character/poses/rest.webp', './src/assets/character/poses/jacket.webp',
  './src/assets/character/poses/welcome-back.webp', './src/assets/character/poses/stretch-back.webp', './src/assets/character/poses/rest-back.webp', './src/assets/character/poses/jacket-back.webp',
  './src/assets/character/poses/hair.webp', './src/assets/character/poses/hair-back.webp', './src/assets/character/poses/water.webp', './src/assets/character/poses/water-back.webp', './src/assets/character/poses/boot.webp', './src/assets/character/poses/boot-back.webp',
  './src/assets/character/poses/turn.webp', './src/assets/character/poses/turn-back.webp',
  './src/assets/character/poses/male/pose-thumbnails.webp',
  './src/assets/character/poses/male/welcome.webp', './src/assets/character/poses/male/welcome-back.webp',
  './src/assets/character/poses/male/stretch.webp', './src/assets/character/poses/male/stretch-back.webp',
  './src/assets/character/poses/male/rest.webp', './src/assets/character/poses/male/rest-back.webp',
  './src/assets/character/poses/male/water.webp', './src/assets/character/poses/male/water-back.webp',
  './src/assets/character/poses/male/boot.webp', './src/assets/character/poses/male/boot-back.webp',
  './src/assets/character/growth/male-stage-thumbnails.webp', './src/assets/character/growth/female-stage-thumbnails.webp',
  './src/wardrobe.js',
  './src/journey-scene.js', './src/journey-scene-view.js', './src/journey-scene.css',
  './src/assets/scenes/journey-1.webp', './src/assets/scenes/journey-2.webp', './src/assets/scenes/journey-3.webp', './src/assets/scenes/journey-4.webp', './src/assets/scenes/journey-5.webp', './src/assets/scenes/journey-6.webp', './src/assets/scenes/journey-7.webp', './src/assets/scenes/journey-8.webp',
  './src/workout-growth-view.js', './src/exercise-catalog.js', './src/additional-exercises.js', './src/exercise-search.js', './src/hero.css',
  './src/ingredients.js', './src/ingredient-table.js', './src/ingredient-picker.js', './src/meal-diary.js',
  './src/record-celebration.js', './src/record-celebration-view.js', './src/record-celebration.css',
  './src/backup.js', './src/date-inputs.js', './src/workout-set-drafts.js',
  './src/companion-conversation.js', './src/companion-conversation-view.js',
  './src/part-progress.js', './src/part-progress-view.js', './src/part-progress.css',
  './src/growth-focus.js', './src/foods.js', './src/food-catalog.js', './src/food-menu.js', './src/food-products.js', './src/food-search.js', './src/food-entry.js', './src/meal-photo.js', './src/meal-photo-foods.js', './src/meal-photo-view.js', './src/meal-photo-worker.js', './src/food-view.js', './src/food.css',
  './', './index.html', './manifest.webmanifest',
  './src/version.js', './src/cosmetics.js', './src/milestones.js', './src/comparison.js', './src/record-context.js', './src/record-write-lock.js', './src/milestones.css',
  './src/app.js', './src/model.js', './src/profile.js', './src/rules.js', './src/growth.js', './src/companion.js', './src/continuity.js', './src/personal-bests.js', './src/data-safety.js', './src/insights.js', './src/speech-catalog.js', './src/collection.js', './src/collection-view.js', './src/forecast.js',
  './src/story-data.js', './src/story.js', './src/story-view.js', './src/story.css',
  './src/body-types.js', './src/body-mesh.js', './src/body-calibration.js', './src/body-type-view.js',
  './src/character.js', './src/character-mesh.js', './src/character-renderer.js',
  './src/weekly-digest.js', './src/weekly-digest-view.js', './src/weekly-digest.css',
  './src/workout-sets.js', './src/workout-sets-view.js', './src/workout-sets.css',
  './src/journey.js', './src/journey-view.js', './src/timer.js', './src/timer-view.js', './src/offline.js',
  './src/styles.css', './src/home.css', './src/character.css', './src/journey.css', './src/logbook.css',
  './src/assets/bodyarc-logo.svg', './src/assets/app-icon.svg',
  './src/assets/app-icon-192.png', './src/assets/app-icon-512.png', './src/assets/apple-touch-icon.png',
];
// The optional model and runtime enter the offline cache only when photo analysis uses them.
const photoAssets = new Set([
  './src/assets/meal-photo/ort.wasm.min.js', './src/assets/meal-photo/ort-wasm-simd-threaded.js',
  './src/assets/meal-photo/ort-wasm-simd-threaded.wasm', './src/assets/meal-photo/foodseg103.onnx',
].map(asset => new URL(asset, self.registration.scope).href));
self.addEventListener('install', event => {
  // Stable asset URLs may still point to the previous artwork in the HTTP cache.
  const requests = ASSETS.map(url => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(requests)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key === PHOTO_CACHE) {
        const photos = await caches.open(key);
        for (const request of await photos.keys()) if (!photoAssets.has(request.url)) await photos.delete(request);
      } else if (key.startsWith('sodatekin-app-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => { if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(photoAssets.has(event.request.url) ? PHOTO_CACHE : CACHE);
    const cached = await cache.match(event.request, {ignoreSearch:true});
    if (cached) return cached;
    if (event.request.mode === 'navigate') {
      try { return await fetch(event.request); }
      catch { return await cache.match('./index.html'); }
    }
    const response = await fetch(event.request);
    if (response.ok && photoAssets.has(event.request.url)) {
      try { await cache.put(event.request, response.clone()); } catch { /* The online analysis still works if storage is full. */ }
    }
    return response;
  })());
});
