export const ALBUM_ART = [
  { days: 1, id: 'back-patch', title: 'ワッペンのジャケット' },
  { days: 2, id: 'rose-apron', title: 'キッチンのローズエプロン' },
  { days: 3, id: 'window-ribbon', title: '窓辺の青いリボン' },
  { days: 5, id: 'monochrome-duet', title: '白と黒のツーショット', format: 'jpg' },
  { days: 6, id: 'ink-black-tee', title: '黒いTシャツでひと休み' },
  { days: 7, id: 'court-visor', title: 'コートの待ち時間' },
  { days: 8, id: 'ink-black-cat', title: '黒猫とピンクの髪' },
  { days: 10, id: 'olive-arcade', title: '商店街のカーキジャケット' },
  { days: 11, id: 'ink-window-headdress', title: '窓辺の白いヘッドドレス' },
  { days: 12, id: 'ink-blue-tie', title: '午後の青いネクタイ' },
  { days: 13, id: 'ink-lantern-path', title: '提灯の灯る参道' },
  { days: 14, id: 'glasshouse-letter', title: '温室の花だより' },
  { days: 15, id: 'ink-lattice-window', title: '格子窓と黒のチャイナ' },
  { days: 17, id: 'ink-street-frills', title: '街角の黒いフリル' },
  { days: 18, id: 'parlor-apron', title: '喫茶店の白いエプロン' },
  { days: 19, id: 'ink-backlit-twins', title: '逆光のツインテール' },
  { days: 20, id: 'ink-sea-sofa', title: '海の見えるソファ' },
  { days: 21, id: 'roof-print', title: '夜の展望台' },
  { days: 22, id: 'ink-red-ribbon', title: '赤いリボンと窓辺の花' },
  { days: 24, id: 'ink-white-wings', title: '満月と白い翼' },
  { days: 25, id: 'garden-ribbon', title: '庭園のリボンブラウス' },
  { days: 26, id: 'ink-gilded-sofa', title: '花に囲まれた金縁のソファ' },
  { days: 27, id: 'ink-sports-duet', title: 'スポーツウェアのふたり' },
  { days: 28, id: 'ink-black-lace', title: 'ピンクの髪と黒いレース' },
  { days: 29, id: 'ink-blue-bow', title: '黒い翼と青いリボン' },
  { days: 30, id: 'shrine-charm', title: 'お守りを手にした巫女装束' },
  { days: 31, id: 'ink-seaside-frills', title: '海辺の白いフリル' },
  { days: 33, id: 'ink-pink-heart', title: 'ピンクのハートTシャツ' },
  { days: 34, id: 'ink-cafe-heart', title: '喫茶店のハートTシャツ' },
  { days: 35, id: 'print-tee', title: '木陰の散歩道' },
  { days: 36, id: 'ink-red-sofa', title: '赤いソファのメイド姿' },
  { days: 38, id: 'ink-pool-ribbon', title: 'プールサイドの青いリボン' },
  { days: 40, id: 'garden-black', title: '黒のガーデンドレス' },
  { days: 41, id: 'ink-avenue-tie', title: '街路樹と赤いネクタイ' },
  { days: 44, id: 'ink-window-duet', title: '窓辺で寄り添うふたり' },
  { days: 45, id: 'patisserie', title: '赤い縁取りの制服' },
  { days: 48, id: 'ink-pleated-ribbon', title: 'ピンクのリボンとプリーツ' },
  { days: 50, id: 'lantern-blue', title: '藍色のチャイナドレス' },
  { days: 54, id: 'ink-cat-cushion', title: '白いクッションと黒猫' },
  { days: 55, id: 'market-denim', title: '街角のデニム' },
  { days: 60, id: 'festival-indigo', title: '宵祭りの支度' },
  { days: 62, id: 'ink-blue-curtain', title: '青いカーテンの部屋' },
  { days: 67, id: 'puff-sleeves', title: '白いパフスリーブ' },
  { days: 72, id: 'ink-blonde-duet', title: '金髪と黒髪のツーショット' },
  { days: 75, id: 'blossom-furisode', title: '桜色の振袖' },
  { days: 83, id: 'lace-stage', title: '黒レースのステージ' },
  { days: 85, id: 'ink-morning-kitchen', title: '朝のキッチン' },
  { days: 90, id: 'arcade-turn', title: '回廊で振り返る' },
  { days: 100, id: 'opera-cape', title: '月夜の舞台衣装' },
  { days: 105, id: 'ink-gold-pompoms', title: '金色のポンポンで応援' },
  { days: 120, id: 'crimson-costume', title: '緋色の忍装束' },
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

export function albumURL(art) {
  const path = './output/imagegen/lounge-companions/index.html';
  return path + (art ? '?art=' + encodeURIComponent(art.id) : '') + '#collection';
}

export function albumOriginal(art) {
  return 'illustrations/female-' + art.id + '.' + (art.format ?? 'webp');
}

// The thumbnail sheet follows the same order as the unlock schedule.
export function albumThumbnail(index) {
  const columns = 6, rows = Math.ceil(ALBUM_ART.length / columns);
  const x = index % columns * 100 / (columns - 1);
  const y = Math.floor(index / columns) * 100 / (rows - 1);
  return `background-size:${columns * 100}% ${rows * 100}%;background-position:${x}% ${y}%`;
}
