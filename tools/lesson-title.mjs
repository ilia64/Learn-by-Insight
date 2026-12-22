import assert from 'node:assert/strict';

export function lessonTitle(text, source) {
  const title = text.match(/^# ([^\r\n]+)/)?.[1]?.trim();
  assert(title && !/[?？؟]/u.test(title) && !/^\d+(?:\.\d+)*[.)]\s/u.test(title),
    'Expected a lesson topic without a question or sequence number: ' + source);
  return title;
}
