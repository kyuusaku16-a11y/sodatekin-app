// 各社が公開する日本の標準商品1食分（2026-12-12確認）。公表されていない容量や重量は補わない。
// 行は [ID, 商品名, 基準量, kcal, P, F, C, 別名, 出典URL]。
const family = 'https://www.family.co.jp/goods/';
const star = 'https://product.starbucks.co.jp';
const mac = 'https://www.mcdonalds.co.jp/products/';
const sukiya = 'https://images.zensho.co.jp/materials/sukiya/allergen/nutrition.pdf';
const marugame = 'https://jp.marugame.com/menu/udon/kamatama/';

export const RETAIL_MENU = {
  '乳製品・飲み物': [
    ['menu-shop-fami-latte-m', 'ファミマ カフェラテ（ホット・Mサイズ）', '1杯', 104, 4.6, 5.4, 9.4, 'ファミリーマート ファミマカフェ ホットラテ コンビニラテ', family + 'cafe/0212373.html'],
    ['menu-shop-fami-iced-latte-m', 'ファミマ アイスカフェラテ（Mサイズ）', '1杯', 80, 3.4, 4, 7.7, 'ファミリーマート ファミマカフェ アイスラテ コンビニラテ', family + 'cafe/0212403.html'],
    ['menu-shop-partheno', 'ギリシャヨーグルト パルテノ（プレーン砂糖不使用）', '1個（100g）', 99, 10.2, 4.3, 4.9, '森永乳業 ギリシアヨーグルト 水切りヨーグルト', 'https://www.morinagamilk.co.jp/products/yoghurt/partheno/1015.html'],
    ['menu-shop-star-latte-hot-tall', 'スターバックス ラテ（ホット・トール）', '1杯', 232, 11.2, 13.1, 17.4, 'スタバ カフェラテ ホットラテ tall', star + '/item/beverage/4524785000230/'],
    ['menu-shop-star-latte-hot-short', 'スターバックス ラテ（ホット・ショート）', '1杯', 154, 7.5, 8.6, 11.8, 'スタバ カフェラテ ホットラテ short', star + '/item/beverage/4524785000223/'],
    ['menu-shop-star-latte-hot-grande', 'スターバックス ラテ（ホット・グランデ）', '1杯', 295, 14.4, 16.4, 22.7, 'スタバ カフェラテ ホットラテ grande', star + '/item/beverage/4524785000247/'],
    ['menu-shop-star-latte-hot-venti', 'スターバックス ラテ（ホット・ベンティ）', '1杯', 372, 18.2, 20.6, 28.9, 'スタバ カフェラテ ホットラテ venti', star + '/item/beverage/4524785064577/'],
    ['menu-shop-star-latte-iced-tall', 'スターバックス ラテ（アイス・トール）', '1杯', 130, 6.3, 7.2, 10.1, 'スタバ カフェラテ アイスラテ tall', star + '/item/beverage/4524785000414/'],
    ['menu-shop-star-latte-iced-short', 'スターバックス ラテ（アイス・ショート）', '1杯', 107, 5.3, 5.9, 8.4, 'スタバ カフェラテ アイスラテ short', star + '/item/beverage/4524785000407/'],
    ['menu-shop-star-latte-iced-grande', 'スターバックス ラテ（アイス・グランデ）', '1杯', 167, 8.3, 9.1, 13.5, 'スタバ カフェラテ アイスラテ grande', star + '/item/beverage/4524785000421/'],
    ['menu-shop-star-latte-iced-venti', 'スターバックス ラテ（アイス・ベンティ）', '1杯', 173, 8.7, 9.1, 14.7, 'スタバ カフェラテ アイスラテ venti', star + '/item/beverage/4524785038547/'],
    ['menu-shop-star-oat-hot-tall', 'スターバックス オーツミルクラテ（ホット・トール）', '1杯', 226, 4, 12.5, 24.8, 'スタバ オーツミルクラテ オーツラテ ホットオーツミルクラテ tall', star + '/item/beverage/4524785433038/'],
    ['menu-shop-star-oat-hot-short', 'スターバックス オーツミルクラテ（ホット・ショート）', '1杯', 150, 2.8, 8.2, 16.7, 'スタバ オーツミルクラテ オーツラテ ホットオーツミルクラテ short', star + '/item/beverage/4524785433021/'],
    ['menu-shop-star-oat-hot-grande', 'スターバックス オーツミルクラテ（ホット・グランデ）', '1杯', 288, 5.3, 15.7, 32, 'スタバ オーツミルクラテ オーツラテ ホットオーツミルクラテ grande', star + '/item/beverage/4524785433045/'],
    ['menu-shop-star-oat-hot-venti', 'スターバックス オーツミルクラテ（ホット・ベンティ）', '1杯', 362, 6.8, 19.6, 40.6, 'スタバ オーツミルクラテ オーツラテ ホットオーツミルクラテ venti', star + '/item/beverage/4524785433052/'],
    ['menu-shop-star-oat-iced-tall', 'スターバックス オーツミルクラテ（アイス・トール）', '1杯', 126, 2.4, 6.9, 14.1, 'スタバ オーツミルクラテ オーツラテ アイスオーツミルクラテ tall', star + '/item/beverage/4524785433076/'],
    ['menu-shop-star-oat-iced-short', 'スターバックス オーツミルクラテ（アイス・ショート）', '1杯', 104, 2, 5.6, 11.8, 'スタバ オーツミルクラテ オーツラテ アイスオーツミルクラテ short', star + '/item/beverage/4524785433069/'],
    ['menu-shop-star-oat-iced-grande', 'スターバックス オーツミルクラテ（アイス・グランデ）', '1杯', 163, 3.3, 8.7, 18.6, 'スタバ オーツミルクラテ オーツラテ アイスオーツミルクラテ grande', star + '/item/beverage/4524785433083/'],
    ['menu-shop-star-oat-iced-venti', 'スターバックス オーツミルクラテ（アイス・ベンティ）', '1杯', 169, 3.7, 8.7, 19.8, 'スタバ オーツミルクラテ オーツラテ アイスオーツミルクラテ venti', star + '/item/beverage/4524785433090/'],
    ['menu-shop-star-americano-hot-tall', 'スターバックス カフェアメリカーノ（ホット・トール）', '1杯', 11, 0.8, 0, 2.2, 'スタバ アメリカーノ ホットカフェアメリカーノ tall', star + '/item/beverage/4524785000322/'],
    ['menu-shop-star-americano-hot-short', 'スターバックス カフェアメリカーノ（ホット・ショート）', '1杯', 5, 0.4, 0, 1.1, 'スタバ アメリカーノ ホットカフェアメリカーノ short', star + '/item/beverage/4524785000315/'],
    ['menu-shop-star-americano-hot-grande', 'スターバックス カフェアメリカーノ（ホット・グランデ）', '1杯', 16, 1.2, 0, 3.4, 'スタバ アメリカーノ ホットカフェアメリカーノ grande', star + '/item/beverage/4524785000339/'],
    ['menu-shop-star-americano-hot-venti', 'スターバックス カフェアメリカーノ（ホット・ベンティ）', '1杯', 21, 1.5, 0, 4.5, 'スタバ アメリカーノ ホットカフェアメリカーノ venti', star + '/item/beverage/4524785064546/'],
    ['menu-shop-star-americano-iced-tall', 'スターバックス カフェアメリカーノ（アイス・トール）', '1杯', 11, 0.8, 0, 2.2, 'スタバ アメリカーノ アイスカフェアメリカーノ tall', star + '/item/beverage/4524785000476/'],
    ['menu-shop-star-americano-iced-short', 'スターバックス カフェアメリカーノ（アイス・ショート）', '1杯', 5, 0.4, 0, 1.1, 'スタバ アメリカーノ アイスカフェアメリカーノ short', star + '/item/beverage/4524785000469/'],
    ['menu-shop-star-americano-iced-grande', 'スターバックス カフェアメリカーノ（アイス・グランデ）', '1杯', 16, 1.2, 0, 3.4, 'スタバ アメリカーノ アイスカフェアメリカーノ grande', star + '/item/beverage/4524785000483/'],
    ['menu-shop-star-americano-iced-venti', 'スターバックス カフェアメリカーノ（アイス・ベンティ）', '1杯', 21, 1.5, 0, 4.5, 'スタバ アメリカーノ アイスカフェアメリカーノ venti', star + '/item/beverage/4524785038486/'],
    ['menu-shop-star-macchiato-hot-tall', 'スターバックス キャラメルマキアート（ホット・トール）', '1杯', 222, 7.6, 9.6, 26.4, 'スタバ キャラメルマキアート マキアート ホットキャラメルマキアート tall', star + '/item/beverage/4524785019249/'],
    ['menu-shop-star-macchiato-hot-short', 'スターバックス キャラメルマキアート（ホット・ショート）', '1杯', 151, 5.5, 6.8, 17.1, 'スタバ キャラメルマキアート マキアート ホットキャラメルマキアート short', star + '/item/beverage/4524785019232/'],
    ['menu-shop-star-macchiato-hot-grande', 'スターバックス キャラメルマキアート（ホット・グランデ）', '1杯', 296, 10.2, 12.3, 36.5, 'スタバ キャラメルマキアート マキアート ホットキャラメルマキアート grande', star + '/item/beverage/4524785019256/'],
    ['menu-shop-star-macchiato-hot-venti', 'スターバックス キャラメルマキアート（ホット・ベンティ）', '1杯', 377, 13.2, 15.4, 46.9, 'スタバ キャラメルマキアート マキアート ホットキャラメルマキアート venti', star + '/item/beverage/4524785064614/'],
    ['menu-shop-star-macchiato-iced-tall', 'スターバックス キャラメルマキアート（アイス・トール）', '1杯', 181, 7.8, 5.1, 26, 'スタバ キャラメルマキアート マキアート アイスキャラメルマキアート tall', star + '/item/beverage/4524785042872/'],
    ['menu-shop-star-macchiato-iced-short', 'スターバックス キャラメルマキアート（アイス・ショート）', '1杯', 147, 7.4, 4.5, 19.4, 'スタバ キャラメルマキアート マキアート アイスキャラメルマキアート short', star + '/item/beverage/4524785042865/'],
    ['menu-shop-star-macchiato-iced-grande', 'スターバックス キャラメルマキアート（アイス・グランデ）', '1杯', 231, 9.2, 6.4, 34.3, 'スタバ キャラメルマキアート マキアート アイスキャラメルマキアート grande', star + '/item/beverage/4524785042889/'],
    ['menu-shop-star-macchiato-iced-venti', 'スターバックス キャラメルマキアート（アイス・ベンティ）', '1杯', 295, 12.5, 7.5, 44.8, 'スタバ キャラメルマキアート マキアート アイスキャラメルマキアート venti', star + '/item/beverage/4524785038578/'],
  ],
  '主菜・おかず': [
    ['menu-shop-famichiki', 'ファミチキ（ファミリーマート）', '1個', 251.7, 12.7, 15.7, 14.8, 'ファミマ 骨なしチキン フライドチキン', family + 'friedfoods/0253116'],
    ['menu-shop-gyoza', '味の素 冷凍ギョーザ', '1個（23g）', 35, 1.4, 1.4, 4.1, '冷凍餃子 冷凍ぎょうざ 羽根つき餃子', 'https://www.ffa.ajinomoto.com/products/detail/id/293'],
  ],
  '果物・おやつ': [
    ['menu-shop-inbar', '森永 inバープロテイン（ベイクドチョコ）', '1本（42g）', 199, 15.8, 9.8, 12.5, 'プロテインバー インバー タンパク質バー', 'https://www.morinaga.co.jp/products/detail.php?id=PRD2009-09-0164'],
  ],
  '副菜・汁物': [
    ['menu-shop-fries-s', 'マックフライポテト（Sサイズ）', '1袋', 225, 3, 11, 28.7, 'マクド マクドナルド フライドポテト', mac + '2010/'],
    ['menu-shop-fries-m', 'マックフライポテト（Mサイズ）', '1袋', 410, 5.5, 20, 52.4, 'マクド マクドナルド フライドポテト', mac + '2020/'],
    ['menu-shop-fries-l', 'マックフライポテト（Lサイズ）', '1袋', 517, 7, 25.2, 66, 'マクド マクドナルド フライドポテト', mac + '2050/'],
  ],
  'ごはん・麺・パン': [
    ['menu-shop-gyudon-mini', 'すき家 牛丼（店内・ミニ）', '1杯', 464, 14.8, 16, 65.7, 'ミニ牛丼 小盛り 小盛 すきや', sukiya],
    ['menu-shop-gyudon-regular', 'すき家 牛丼（店内・並盛）', '1杯', 695, 21.7, 23.4, 99.8, '並盛り すきや', sukiya],
    ['menu-shop-gyudon-large', 'すき家 牛丼（店内・大盛）', '1杯', 908, 28.4, 30.7, 130.1, '大盛り すきや', sukiya],
    ['menu-shop-kamatama', '丸亀製麺 釜玉うどん（温・並）', '1杯', 367, 15.3, 7, 60.7, '丸亀 まるがめ かまたまうどん 並盛', marugame],
    ['menu-shop-kamatama-large', '丸亀製麺 釜玉うどん（温・大）', '1杯', 511, 19.6, 7.6, 91, '丸亀 まるがめ かまたまうどん 大盛り', marugame],
    ['menu-shop-kamatama-extra', '丸亀製麺 釜玉うどん（温・得）', '1杯', 734, 30.7, 13.9, 121.4, '丸亀 まるがめ かまたまうどん 得盛', marugame],
  ],
};

const retailById = new Map(Object.values(RETAIL_MENU).flat().map(row => [row[0], row]));
export function isRetailProduct(id) {
  return retailById.has(id);
}
export function officialFoodSource(food) {
  const row = retailById.get(food.id);
  if (!row || !['name', 'amount', 'kcal', 'protein', 'fat', 'carbs'].every((key, i) => food[key] === row[i + 1])) return null;
  return row[8];
}
