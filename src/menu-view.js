import { icon } from './character.js';
import { pageTitle } from './home-view.js';
import { partnerNameOf } from './body-types.js';
import { selectedBackground } from './journey-scene-view.js';

function menuEntry(action, title, glyph, detail) {
  return `<button type="button" class="menu-row" data-action="${action}" aria-haspopup="dialog"
    aria-labelledby="menu-${action}-title" aria-describedby="menu-${action}-detail">
    ${icon(glyph)}<span class="menu-entry-copy"><strong id="menu-${action}-title">${title}</strong>
      <small id="menu-${action}-detail">${detail}</small></span>${icon('chevron')}</button>`;
}

export function menuPage({ settings, days, target, paused, storageError, esc }) {
  const { recordsOnly, dataSafety } = settings;
  const guide = recordsOnly ? '使い方ガイド' : 'サクラの使い方ガイド';
  const mode = recordsOnly ? '記録のみ' : 'パートナーあり';
  const backupDate = dataSafety.lastBackupAt && new Date(dataSafety.lastBackupAt).toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo' });
  const backup = storageError ? '元データの書き出し・復元' : backupDate ? `最終書き出し　${backupDate}` : '未書き出し';
  const goalKg = settings.profile.goalKg;
  const goals = [goalKg != null && `${goalKg.toFixed(1)} kg`, target != null && `${target.toLocaleString('ja-JP')} kcal / 日`].filter(Boolean).join(' · ');
  const partner = recordsOnly ? '' : `<section class="menu-partner" aria-labelledby="menu-partner-title"><h2 id="menu-partner-title" class="sr-only">パートナー</h2><div class="menu-list">
    ${menuEntry('body-type', '姿と成長', 'sprout', esc(partnerNameOf(settings)))}
    ${menuEntry('background-picker', '背景を変更', 'landscape', selectedBackground(settings, days).name)}
    </div></section>`;
  return `<header class="menu-heading">${pageTitle('メニュー')}
    <button type="button" class="menu-guide" data-action="sakura-guide" aria-haspopup="dialog">${icon('guide')}${guide}</button>
    </header><div class="app-menu">
    <section aria-labelledby="menu-review-title"><h2 id="menu-review-title" class="sr-only">記録を振り返る</h2><div class="menu-list">
      ${menuEntry('history', '記録の履歴', 'history', '検索・編集')}
      ${menuEntry('my-badges', 'マイバッジ', 'star', days ? `通算${days}日` : '続いた日の節目')}
    </div></section>
    <section aria-labelledby="menu-options-title"><h2 id="menu-options-title" class="sr-only">記録とアプリの設定</h2><div class="menu-list">
      ${menuEntry('profile', '目標とプロフィール', 'edit', goals || '目標体重・カロリーを設定')}
      ${menuEntry('preferences', '表示・音・休養', 'settings', paused ? `${mode} · 休養中` : mode)}
      ${menuEntry('settings', 'バックアップとオフライン', 'download', backup)}
    </div></section>${partner}</div>`;
}
