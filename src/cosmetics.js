// 装飾は記録やXPを変えない。保存するのは選択だけ。
// id は旧版の保存キーを引き継ぎ、選択中・獲得済みの背景を新しい絵に対応させる。
export const SCENES = [
  { id: 'sunset', name: '雨音のアーケード', image: './src/assets/scenes/rain-arcade.webp' },
  { id: 'dawn', name: '柑橘の温室', image: './src/assets/scenes/glass-atelier.webp' },
  { id: 'garden', name: '港の天文台', image: './src/assets/scenes/moon-observatory.webp' },
];

// The three initial backgrounds precede the unlocks in display order.
export const BACKGROUND_DAYS = Object.freeze({
  studio: 0, 'journey-1': 0, sunset: 0,
  'journey-2': 4, dawn: 9, 'journey-3': 16, 'journey-4': 23, garden: 32,
  'journey-5': 42, 'journey-6': 52, 'journey-7': 70, 'journey-8': 110,
});

// 旧版で明示的に選んだ背景は、更新後も同じ枠を選択する。
export function backgroundModeOf(settings = {}) {
  if (['studio', 'journey', 'souvenir'].includes(settings.backgroundMode)) return settings.backgroundMode;
  return settings.scene === 'dawn' || settings.scene === 'sunset' ? 'souvenir' : 'journey';
}

export function preferredBackgroundId(settings = {}) {
  const mode = backgroundModeOf(settings);
  if (mode === 'journey') return settings.landscape ?? 'journey-1';
  if (mode === 'souvenir') return settings.scene ?? 'garden';
  return 'studio';
}

export function backgroundAvailable(id, days, settings) {
  return Object.hasOwn(BACKGROUND_DAYS, id) && (days >= BACKGROUND_DAYS[id] || settings.inheritedBackground === id);
}

export function visibleBackgroundId(settings, days) {
  const preferred = preferredBackgroundId(settings);
  return backgroundAvailable(preferred, days, settings) ? preferred : 'studio';
}
