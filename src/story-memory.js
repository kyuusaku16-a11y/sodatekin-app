import { dayNumber, today } from './model.js';
import { storyOf } from './story.js';

// 返事の日時は旧データにないため、自動発話は章の解放翌日以降にする。
// 本人が会話を開いた場合は、当日選んだ返事も振り返れる。日時を台詞で断定しない。
// 記録の削除で未解放に戻った章は、返事や読了の履歴が残っていても候補にしない。
function memoriesOf(book, date, includeToday) {
  return book.earned.filter(chapter => (includeToday || chapter.date < date) && chapter.conversation?.selected).reverse().map(chapter => {
    const { id: choiceId, memory: line } = chapter.conversation.selected;
    return { id: 'story.memory', chapterId: chapter.id, chapterTitle: chapter.title, choiceId, line, expression: 'normal' };
  });
}

export function storyMemories(state, date = today(), { includeToday = false } = {}) {
  if (!Object.keys(state.settings.storyReplies || {}).length) return [];
  return memoriesOf(storyOf(state, date), date, includeToday);
}

// 訪問する暦日で会話の機会を失わない。同じ状態・同じ日は同じ一言にする。
export function storyMemory(state, date = today()) {
  if (!Object.keys(state.settings.storyReplies || {}).length) return null;
  const book = storyOf(state, date);
  const available = memoriesOf(book, date, false);
  if (!available.length) return null;
  const elapsed = dayNumber(date) - dayNumber(book.earned[0].date);
  return available[(elapsed + book.days) % available.length];
}
