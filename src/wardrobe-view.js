import { bodyTypeOf } from './body-types.js';
import { characterSVG } from './character.js';
import { wardrobeProgress } from './wardrobe.js';

const keepsakes = [
  { id: 'towel', name: 'トレーニングタオル', days: 7 },
  { id: 'wristbands', name: 'リストバンド', days: 30 },
  { id: 'navy', name: 'ネイビーのウェア', days: 100 },
];

export function wardrobeEntry() {
  return '<button type="button" class="wardrobe-entry" data-action="wardrobe"><span><strong>相棒のウェアと記念品</strong><small>専用ウェアと、続けた日に届いた品</small></span><span aria-hidden="true">→</span></button>';
}

export function wardrobeContent(state, parts, { back = false, date } = {}) {
  const companion = bodyTypeOf(state.settings.bodyType);
  const progress = wardrobeProgress(state, date);
  return `<div class="wardrobe-layout"><figure class="wardrobe-preview"><div class="wardrobe-character">${characterSVG(parts, { bodyType: companion.id, back })}</div>
    <figcaption>${companion.name}の専用ウェア</figcaption><button type="button" class="text-button" data-action="wardrobe-turn">${back ? '正面を見る' : '後ろ姿を見る'}</button></figure>
    <section class="wardrobe-keepsakes"><h3>続けた日の記念品</h3><p class="wardrobe-help">体重・食事・筋トレを記録した日、累計${progress.days}日。</p>
      <ul class="wardrobe-items">${keepsakes.map(item => `<li class="wardrobe-item"><span><strong>${item.name}</strong><small>${progress.unlocked[item.id] ? `累計${item.days}日の記念` : `累計${item.days}日で届く`}</small></span>${progress.unlocked[item.id] ? '<b aria-label="届いた記念品">✓</b>' : ''}</li>`).join('')}</ul>
    </section></div><button type="button" class="text-button wardrobe-return" data-action="wardrobe-return">戻る</button>`;
}
