const accessories = Object.freeze(['towel', 'wristbands']);
const emptyWardrobe = () => ({ wear: 'growth', color: 'sand', accessories: [] });

// 旧版のウェア設定をバックアップ・復元時にも保持する。
export function validateWardrobe(input) {
  if (input === undefined) return emptyWardrobe();
  if (!input || typeof input !== 'object' || Array.isArray(input)
    || !['growth', 'none'].includes(input.wear)
    || !['sand', 'navy'].includes(input.color)
    || !Array.isArray(input.accessories) || input.accessories.length > 50000
    || !input.accessories.every(id => accessories.includes(id))) {
    throw new Error('相棒のウェア・小物の設定が正しくありません。');
  }
  return { wear: input.wear, color: input.color, accessories: accessories.filter(id => input.accessories.includes(id)) };
}

export const wardrobeOf = (settings = {}) => validateWardrobe(settings.wardrobe);
