export const ALBUM_ART = [
  { days: 1, id: 'back-patch', title: 'ワッペンのジャケット' },
  { days: 2, id: 'rose-apron', title: 'キッチンのローズエプロン' },
  { days: 3, id: 'stage-peace', title: '舞台袖のピース' },
  { days: 5, id: 'rainwalk', title: '雨上がりの帰り道' },
  { days: 7, id: 'court-visor', title: 'コートの待ち時間' },
  { days: 10, id: 'olive-arcade', title: '商店街のカーキジャケット' },
  { days: 14, id: 'glasshouse-letter', title: '温室の花だより' },
  { days: 18, id: 'parlor-apron', title: '喫茶店の白いエプロン' },
  { days: 21, id: 'roof-print', title: '夜の展望台' },
  { days: 25, id: 'garden-ribbon', title: '庭園のリボンブラウス' },
  { days: 30, id: 'shrine-charm', title: 'お守りを手にした巫女装束' },
  { days: 35, id: 'print-tee', title: '木陰の散歩道' },
  { days: 40, id: 'garden-black', title: '黒のガーデンドレス' },
  { days: 45, id: 'patisserie', title: '赤い縁取りの制服' },
  { days: 50, id: 'lantern-blue', title: '藍色のチャイナドレス' },
  { days: 55, id: 'market-denim', title: '街角のデニム' },
  { days: 60, id: 'festival-indigo', title: '宵祭りの支度' },
  { days: 67, id: 'puff-sleeves', title: '白いパフスリーブ' },
  { days: 75, id: 'blossom-furisode', title: '桜色の振袖' },
  { days: 83, id: 'lace-stage', title: '黒レースのステージ' },
  { days: 90, id: 'arcade-turn', title: '回廊で振り返る' },
  { days: 100, id: 'opera-cape', title: '月夜の舞台衣装' },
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

// The thumbnail sheet follows the same order as the unlock schedule.
export function albumThumbnail(index) {
  const columns = 6, rows = Math.ceil(ALBUM_ART.length / columns);
  const x = index % columns * 100 / (columns - 1);
  const y = Math.floor(index / columns) * 100 / (rows - 1);
  return `background-size:${columns * 100}% ${rows * 100}%;background-position:${x}% ${y}%`;
}
