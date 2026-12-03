// 装飾は記録やXPを変えない。保存するのは選択だけ。
export const SCENES = [
  { id: 'garden', name: 'いつもの庭' },
  { id: 'dawn', name: '朝の光' },
  { id: 'sunset', name: '夕暮れ' },
];

// The three initial backgrounds precede the unlocks in display order.
export const BACKGROUND_DAYS = Object.freeze({
  studio: 0, 'journey-1': 0, sunset: 0,
  'journey-2': 4, dawn: 9, 'journey-3': 16, 'journey-4': 23, garden: 32,
  'journey-5': 42, 'journey-6': 52, 'journey-7': 70, 'journey-8': 110,
});

// Old explicitly selected souvenir skies keep their appearance after upgrade.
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
