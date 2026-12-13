export const COMPANION_TYPES = Object.freeze([
  { id: 'studio', name: '男性の相棒' },
  { id: 'studio-f', name: '女性の相棒' },
]);

// The four retired designs all depicted the male companion. Keep accepting those saved IDs.
const previousMaleTypes = ['classic', 'slim', 'natural', 'round'];
export const bodyTypeOf = id => COMPANION_TYPES.find(type => type.id === id) ?? COMPANION_TYPES[0];
export const isFemaleCompanion = settings => settings?.bodyType === 'studio-f';
// 「相棒」は旧版から使う未命名の保存値。姿の切替で利用者の名前を上書きしない。
export function partnerNameOf(settings) {
  if (settings.partnerName && (settings.partnerNamed || settings.partnerName !== '相棒')) return settings.partnerName;
  return isFemaleCompanion(settings) ? 'パートナー' : 'アーク';
}
export const isStudioType = id => COMPANION_TYPES.some(type => type.id === id);
export const validBodyType = id => isStudioType(id) || previousMaleTypes.includes(id);
