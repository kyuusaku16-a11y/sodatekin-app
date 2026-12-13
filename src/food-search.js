import { parseServingWeight } from './foods.js';

// Compare spellings without changing the dish name displayed or saved.
export function normalizeFoodName(text) {
  return text.normalize('NFKC').toLowerCase().replaceAll('・', '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))
    .replace(/せぶん[-‐‑–]いれぶん/g, 'せぶんいれぶん').replace(/おむすび|お握り/g, 'おにぎり').replace(/お?べんとう|お弁当/g, '弁当').replaceAll('ていしょく', '定食')
    .replace(/ご飯|御飯/g, 'ごはん').replaceAll('生姜', 'しょうが').replaceAll('味噌', 'みそ')
    .replaceAll('鯖', 'さば').replaceAll('鮭', 'しゃけ').replace(/さけ(?=\s*(?:の?おにぎり|弁当|定食))/g, 'しゃけ')
    .replace(/(おにぎり\s*)さけ/g, '$1しゃけ').replaceAll('焼しゃけ', '焼きしゃけ')
    .replaceAll('納豆', 'なっとう').replace(/唐揚げ?|から揚げ?/g, 'からあげ').replace(/(?:鶏|とり)から(?=弁当|定食)/g, 'からあげ')
    .replace(/玉子|たまご/g, '卵').replaceAll('拉麺', 'らーめん').replace(/焼飯/g, '焼き飯').replace(/からあげくん/g, 'からあげ').replace(/みーと(?:そーす)?すぱ(?:げっ?てぃ)?/g, 'みーとそーすすぱげってぃ');
}

// Compound searches often put the dish and filling in either order, with or without の.
const dishAtEnd = /^(.+?)(?:の)?(おにぎり|弁当|定食|らーめん|うどん|そば|さんど|ぱすた|みそ汁)$/;
const dishAtStart = /^(おにぎり|弁当|定食|らーめん|うどん|そば|さんど|ぱすた|みそ汁)(?:の)?(.+)$/;
// Keep the shop separate from the dish so a different shop cannot supply its nutrition.
const shopNames = [
  ['せぶんいれぶん', 'せぶん'], ['ろーそん'], ['吉野家', 'よしのや'], ['松屋', 'まつや'], ['なか卯', 'なかう'],
  ['すたーばっくす', 'すたば'], ['ふぁみりーまーと', 'ふぁみま'], ['まくどなるど', 'まっく', 'まくど'],
  ['丸亀製麺', '丸亀', 'まるがめ'], ['すき家', 'すきや'],
];
const shopPattern = new RegExp('(?:^|\\s)(' + shopNames.flat().sort((a, b) => b.length - a.length).map(name => name === 'すきや' ? 'すきや(?!き|焼)' : name).join('|') + ')\\s*の?');

export function foodSearchTerms(query) {
  const text = normalizeFoodName(query);
  const match = shopPattern.exec(text);
  const shop = match ? shopNames.find(names => names.includes(match[1])) : null;
  const dish = match ? text.replace(shopPattern, ' ') : text;
  const words = dish.replace(/こんびにの?(?=\S)/g, 'こんびに ')
    .replace(/(^|[\sぁ-ん一-龯ー])([sml])(?:さいず)?(?=$|\s)/g, '$1 $2さいず')
    .trim().split(/\s+/).filter(Boolean).flatMap(word => {
      const parts = dishAtEnd.exec(word) || dishAtStart.exec(word);
      return parts ? parts.slice(1) : [word];
    });
  return { shop, words: words.length > 1 ? words.filter(word => word !== 'こんびに') : words };
}

export function foodSearchQuantity(query) {
  const text = query.normalize('NFKC').trim();
  // Keep the entire numeric expression together: e.g. 1/2g must never become 2g.
  const withWeight = /^(.*?)([+−-]?[\d.,][\d.,/⁄×*xe+−-]*)\s*(ml|ミリリットル|みりりっとる|g|グラム|ぐらむ)$/i.exec(text);
  if (!withWeight || !withWeight[1].trim()) return { name: text, grams: null };
  const name = withWeight[1].trim(), grams = parseServingWeight(withWeight[2]);
  if (/^(?:ml|ミリリットル|みりりっとる)$/i.test(withWeight[3])) return { name, grams: null, ml: grams, invalid: grams === null };
  return { name, grams, invalid: grams === null };
}
