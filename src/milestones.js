import { isFemaleCompanion } from './body-types.js';

export function twoWeekGreeting(first, settings) {
  if (!first) return null;
  const date = `${Number(first.date.slice(5, 7))}/${Number(first.date.slice(8))}`;
  const ending = isFemaleCompanion(settings) ? 'だったね。あの日のこと、覚えてるよ。' : 'だったな。あの一歩、覚えてるぞ。';
  return `一緒に続けて14日。最初は${date}の${first.label}${ending}`;
}
