// Muted two-tone symbols. Leave full product names in text, including variations.
const servingSymbol=(()=>{
 const line=(d,fill='none',extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`
 const gold='#dec193',pale='#faf7f0',tint='#f0ecf7'
 const bowl=line('M5 22Q6 34 18 37v3h12v-3q12-3 13-15Z',pale)+line('M18 37h12M7 27Q20 32 36 27')+'<circle cx="36" cy="27" r="2.2" fill="#ac783e" stroke="none"/>'
 const dots=(coords,r)=>coords.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${gold}"/>`).join('')
 const coffee=line('M7 15h29v9c0 10-7 14-14 14S7 34 7 24ZM36 18h3c8 0 5 11-4 11M5 41h34',pale)+line('M16 10q2-2 0-5m7 5q2-2 0-5m7 5q2-2 0-5')
 const rice=line('M8 22q-1-6 5-7 1-5 7-5 5-6 10 0 6-1 7 6 4 0 4 6', '#fff')+line('M17 17l2-1m5-3 2 1m4 4 1-1')
 const egg=line('M24 40c-11 0-15-7-14-15C11 16 18 6 24 6s13 10 14 19c1 8-3 15-14 15Z','#fffcf6')+'<circle cx="24" cy="26" r="8.6" fill="'+gold+'"/>'
 const toast=line('M10 38V22c-10-6 0-15 14-15s24 9 14 15v16q0 3-3 3H13q-3 0-3-3Z',gold)+line('M15 36V19q-8-5 9-7 17 2 9 7v17Z',pale)
 const coffeeCan=line('M14 6h20l-2 4 3 3v24l-2 4H15l-2-4V13l3-3ZM14 14h20M14 35h20M16 10h16',tint)+line('M20 29c-6-5 2-13 7-9 6 5-2 13-7 9Zm0 0q5-2 4-5l3-4',pale)
 const symbols={
  'white-rice':rice+bowl,
  'boiled-egg':'<g transform="rotate(22 24 23)">'+egg+'</g>',egg,
  natto:line('M6 20h36l-4 18H10ZM5 24h38',pale)+line('m23 14 16-11m-11 12 16-9')+
    dots([[12,17],[18,17],[24,17],[30,17],[36,17],[15,12],[21,12],[27,12],[33,12]],2.8),
  bread:toast,
  yogurt:line('M9 15h30l-4 25H13ZM7 12h34v4H7ZM11 21H37M13 35h22',tint)+line('M16 32Q24 17 31 29M22 30l4-1',pale),
  banana:line('M6 30c9 0 24-4 28-19l-1-5 4-1 1 6c12 12-6 34-25 28l-8-5Z',gold)+line('M9 34q23 3 29-19'),
  'menu-latte':coffee,
  apple:line('M24 15c-18-9-20 11-11 23q4 5 11 2 7 3 11-2c9-12 7-32-11-23Z','#edb29c')+line('M24 16q1-9-5-11M25 11q0-8 10-7-2 8-10 7Z','#b4c4ae'),
  salmon:line('M6 30q3-24 24-20 13 2 13 13t-7 13l-10-6q11-11 0-11t-8 14L9 37Z','#efb69e')+line('M9 30l5-1m-2-9 6 2m1-10 3 6m10-7-3 8m11-4-6 6m8 2-9 2m7 6-9-3'),
  'dish-tofu-miso-soup':bowl+line('M16 16c4-4-3-5 1-10m7 10c4-4-3-5 1-10m7 10c4-4-3-5 1-10'),
  almond:line('M9 37q-7-17 9-26 9 15-5 26ZM25 38q-4-19 15-21 1 16-15 21Z',gold)+line('M15 19l-3 12m23-8-6 9'),
  broccoli:line('m19 27-2 14h13l-2-14',pale)+line('M16 29Q1 28 8 17q0-7 8-6 8-10 16 0 8-1 8 6 7 11-8 12-7 5-16 0Z','#c0ceaf'),
  'dish-out-gyudon':rice+bowl,'grilled-chicken':line('M10 28q-5-13 12-18 18-6 19 10t-21 12l-7 7q-7 4-7-4Z',gold)+line('m19 15 8 9m-1-11 8 8'),
 }
 return f=>{
  const art=symbols[f.id]||(/缶コーヒー/.test(f.name)?coffeeCan:/コーヒー|ラテ|お茶|紅茶/.test(f.name)?coffee:bowl+line('M18 17 33 5m-8 12L40 7'))
  return `<svg class="pantry-art" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.75" aria-hidden="true">${art}</svg>`
 }
})()

import { mealPortionKey } from './meal-diary.js';
import { PORTIONS } from './foods.js';

export { servingSymbol };

const defaults = {
  breakfast:['white-rice','boiled-egg','bread','natto','yogurt','banana'],
  lunch:['white-rice','dish-out-gyudon','salmon','dish-tofu-miso-soup','grilled-chicken','broccoli'],
  dinner:['white-rice','salmon','dish-tofu-miso-soup','grilled-chicken','broccoli','natto'],
  snack:['banana','apple','yogurt','almond','menu-latte','boiled-egg'],
};

export function mealChoices(state, slot, date) {
  const foods = new Map(state.foods.map(f => [f.id,f]));
  const counts = new Map();
  for (const {foodId,mealSlot,date:day} of state.meals) {
    if (mealSlot === slot && day < date && foods.has(foodId)) counts.set(foodId,(counts.get(foodId) || 0)+1);
  }
  const recent = [...counts.keys()].sort((a,b) => counts.get(b)-counts.get(a)).slice(0,8);
  return [...new Set([...recent,...defaults[slot]])].map(id => foods.get(id)).filter(Boolean);
}

// Never merge different serving sizes, hand-entered nutrition or a weighed serving.
export function addServing(rows, row) {
  const eligible = r => !r.custom && !r.keep && r.quantity == null && !Object.keys(r.manual || {}).length;
  const prior = eligible(row) && rows.find(r => eligible(r) && r.base.id === row.base.id &&
    mealPortionKey({...r.base,portions:1}) === mealPortionKey({...row.base,portions:1}) &&
    PORTIONS.includes(r.portions + row.portions));
  if (prior) { prior.portions += row.portions; return rows.indexOf(prior); }
  return rows.push(row) - 1;
}

export function duplicateServings(logged, added) {
  const key = item => item.name.normalize('NFKC').trim();
  return added.flatMap(item => {
    const matches = logged.filter(saved => key(item) === key(saved));
    return matches.length ? [{item,matches}] : [];
  });
}
