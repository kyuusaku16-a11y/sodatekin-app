import { partnerNameOf } from './body-types.js';
import { continuedDates, firstRecordOn } from './diet-summary.js';
import { exerciseById } from './exercise-catalog.js';
import { storyTextFor } from './story-data.js';
import { today, uniqueRecords } from './model.js';

// 旧版でしおりを挟んだ話だけを読み返す。記録日数が減っても既読の話は残る。
export function readStories(state, date = today()) {
  const read = new Set(state.collection?.storiesRead);
  if (!read.size) return [];
  const script = storyTextFor(state.settings);
  const dates = continuedDates(state, date);
  const first = dates.length ? firstRecordOn(state, dates[0]) : null;
  const records = uniqueRecords(state.workouts).filter(r => exerciseById(state, r.exerciseId));
  return script.chapters.flatMap((chapter, index) => {
    if (!read.has(chapter.id)) return [];
    const endDate = dates[chapter.days - 1];
    const variety = new Set(records.filter(r => endDate && r.date <= endDate).map(r => r.exerciseId)).size;
    const values = {
      partner: partnerNameOf(state.settings),
      firstRecord: first?.label || '小さな一歩',
      firstDate: first ? `${first.date.slice(0, 4)}年${Number(first.date.slice(5, 7))}月${Number(first.date.slice(8))}日` : 'あの日',
      varietyLine: script.varietyLine(variety),
    };
    const dialogue = script.dialogues[chapter.id];
    const selected = dialogue.choices.find(choice => choice.id === state.settings.storyReplies?.[chapter.id]);
    return [{
      id: chapter.id, number: index + 1, title: chapter.title, mark: chapter.mark, color: chapter.color,
      paragraphs: chapter.paragraphs.map(p => p.replace(/\{(\w+)\}/g, (_, key) => values[key])),
      question: dialogue.question, selected,
    }];
  });
}
