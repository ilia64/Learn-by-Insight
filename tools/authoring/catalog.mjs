import assert from 'node:assert/strict';

export function addRow(text, row) {
  const start = '<!-- courses:start -->', end = '<!-- courses:end -->';
  const i = text.indexOf(start), j = text.indexOf(end);
  assert(i >= 0 && j > i && text.lastIndexOf(start) === i && text.lastIndexOf(end) === j,
    'Missing or repeated catalog markers');
  const table = text.slice(i + start.length, j).trim();
  assert(table.startsWith('|') && table.endsWith('|'), 'Missing catalog table');
  return text.slice(0, i) + start + '\n\n' + table + '\n' + row + '\n\n' + text.slice(j);
}
