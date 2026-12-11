import { parseServingWeight } from './foods.js';

// Compare spellings without changing the dish name displayed or saved.
export function normalizeFoodName(text) {
  return text.normalize('NFKC').toLowerCase().replaceAll('・', '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))
    .replace(/おむすび|お握り/g, 'おにぎり').replace(/お?べんとう|お弁当/g, '弁当').replaceAll('ていしょく', '定食')
    .replace(/ご飯|御飯/g, 'ごはん').replaceAll('生姜', 'しょうが').replaceAll('味噌', 'みそ')
    .replaceAll('鯖', 'さば').replaceAll('鮭', 'しゃけ').replace(/さけ(?=\s*(?:の?おにぎり|弁当|定食))/g, 'しゃけ')
    .replace(/(おにぎり\s*)さけ/g, '$1しゃけ').replaceAll('焼しゃけ', '焼きしゃけ')
    .replaceAll('納豆', 'なっとう').replace(/唐揚げ?|から揚げ?/g, 'からあげ').replace(/(?:鶏|とり)から(?=弁当|定食)/g, 'からあげ')
    .replace(/玉子|たまご/g, '卵').replace(/みーと(?:そーす)?すぱ(?:げっ?てぃ)?/g, 'みーとそーすすぱげってぃ');
}

// Compound searches often put the dish and filling in either order, with or without の.
const dishAtEnd = /^(.+?)(?:の)?(おにぎり|弁当|定食|らーめん|うどん|そば|さんど|ぱすた|みそ汁)$/;
const dishAtStart = /^(おにぎり|弁当|定食|らーめん|うどん|そば|さんど|ぱすた|みそ汁)(?:の)?(.+)$/;
export function foodSearchWords(query) {
  return normalizeFoodName(query).trim().split(/\s+/).filter(Boolean).flatMap(word => {
    const parts = dishAtEnd.exec(word) || dishAtStart.exec(word);
    return parts ? parts.slice(1) : [word];
  });
}

export function foodSearchQuantity(query) {
  const text = query.normalize('NFKC').trim();
  const withWeight = /^(.*?)([+-]?[\d.]+)\s*(?:g|グラム|ぐらむ)$/i.exec(text);
  if (!withWeight || !withWeight[1].trim()) return { name: text, grams: null };
  const name = withWeight[1].trim(), grams = parseServingWeight(withWeight[2]);
  return { name, grams, invalid: grams === null };
}
