export const ALBUM_ART = [
  { days: 1, id: 'back-patch', redrawn: true, title: 'ワッペンのジャケット' },
  { days: 2, id: 'ink-black-tee', title: '黒いTシャツでひと休み' },
  { days: 3, id: 'window-ribbon', title: '窓辺の青いリボン' },
  { days: 5, id: 'monochrome-duet', title: '白と黒のツーショット', format: 'jpg' },
  { days: 6, id: 'ink-blue-tie', title: '午後の青いネクタイ' },
  { days: 7, id: 'court-visor', redrawn: true, title: 'コートの待ち時間' },
  { days: 8, id: 'ink-black-cat', title: '黒猫とピンクの髪' },
  { days: 10, id: 'ink-window-headdress', title: '窓辺の白いヘッドドレス' },
  { days: 11, id: 'ink-street-frills', title: '街角の黒いフリル' },
  { days: 12, id: 'ink-lantern-path', title: '提灯の灯る参道' },
  { days: 13, id: 'ink-lattice-window', title: '格子窓と黒のチャイナ' },
  { days: 14, id: 'glasshouse-letter', redrawn: true, title: '温室の花だより' },
  { days: 15, id: 'parlor-apron', redrawn: true, title: '喫茶店の白いエプロン' },
  { days: 18, id: 'ink-backlit-twins', title: '逆光のツインテール' },
  { days: 19, id: 'ink-sea-sofa', title: '海の見えるソファ' },
  { days: 20, id: 'roof-print', redrawn: true, title: '夜の展望台' },
  { days: 21, id: 'ink-sports-duet', title: 'スポーツウェアのふたり' },
  { days: 22, id: 'ink-red-ribbon', title: '赤いリボンと窓辺の花' },
  { days: 24, id: 'ink-white-wings', title: '満月と白い翼' },
  { days: 25, id: 'ink-gilded-sofa', title: '花に囲まれた金縁のソファ' },
  { days: 26, id: 'ink-black-lace', title: 'ピンクの髪と黒いレース' },
  { days: 27, id: 'ink-pink-heart', title: 'ピンクのハートTシャツ' },
  { days: 28, id: 'ink-blue-bow', title: '黒い翼と青いリボン' },
  { days: 29, id: 'ink-seaside-frills', title: '海辺の白いフリル' },
  { days: 30, id: 'garden-black', redrawn: true, title: '黒のガーデンドレス' },
  { days: 31, id: 'ink-cafe-heart', title: '喫茶店のハートTシャツ' },
  { days: 34, id: 'print-tee', redrawn: true, title: '木陰の散歩道' },
  { days: 36, id: 'ink-red-sofa', title: '赤いソファのメイド姿' },
  { days: 38, id: 'ink-pool-ribbon', title: 'プールサイドの青いリボン' },
  { days: 40, id: 'ink-avenue-tie', title: '街路樹と赤いネクタイ' },
  { days: 43, id: 'ink-window-duet', title: '窓辺で寄り添うふたり' },
  { days: 45, id: 'ink-pleated-ribbon', title: 'ピンクのリボンとプリーツ' },
  { days: 48, id: 'ink-cat-cushion', title: '白いクッションと黒猫' },
  { days: 50, id: 'lantern-blue', redrawn: true, title: '藍色のチャイナドレス' },
  { days: 60, id: 'ink-blue-curtain', title: '青いカーテンの部屋' },
  { days: 72, id: 'ink-blonde-duet', title: '金髪と黒髪のツーショット' },
  { days: 75, id: 'lace-stage', title: '黒レースのステージ' },
  { days: 84, id: 'ink-morning-kitchen', title: '朝のキッチン' },
  { days: 90, id: 'arcade-turn', redrawn: true, title: '回廊で振り返る' },
  { days: 105, id: 'ink-gold-pompoms', title: '金色のポンポンで応援' },
  { days: 120, id: 'crimson-costume', redrawn: true, title: '緋色の忍装束' },
];

export function albumProgress(days) {
  const earned = ALBUM_ART.filter(art => art.days <= days);
  const next = ALBUM_ART[earned.length] ?? null;
  return { earned, latest: earned.at(-1) ?? null, next };
}

export function albumNextText(days, next) {
  if (!next) return 'すべての原画がそろいました。';
  if (!days) return '最初の記録で「' + next.title + '」が届きます。';
  return 'あと' + (next.days - days) + '日で「' + next.title + '」';
}

export const GALLERY_PATH = './output/imagegen/lounge-companions/index.html';

export function albumURL(art) {
  return GALLERY_PATH + (art ? '?art=' + encodeURIComponent(art.id) : '') + '#collection';
}

export function albumOriginal(art) {
  const folder = art.redrawn ? 'illustrations/selected/' : 'illustrations/';
  return folder + 'female-' + art.id + '.' + (art.format ?? 'webp');
}

// The thumbnail sheet follows the same order as the unlock schedule.
export function albumThumbnail(index) {
  const columns = 6, rows = Math.ceil(ALBUM_ART.length / columns);
  const x = index % columns * 100 / (columns - 1);
  const y = Math.floor(index / columns) * 100 / (rows - 1);
  return `background-size:${columns * 100}% ${rows * 100}%;background-position:${x}% ${y}%`;
}
