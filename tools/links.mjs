import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { registry } from './links/registry.mjs';
import { inspectAll } from './links/external.mjs';

const [command='check',arg,locale] = process.argv.slice(2);
const reg = registry(process.cwd());
const {items,history,sources,redirects,config} = reg;
const show = result => console.log(JSON.stringify(result,null,2));
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');
const refs = 'context/courses/ai-internals/knowledge/references.md';
const definitions = Object.entries(sources).map(([id,s]) => '[' + id + ']: ' + s.url).join('\n');
const updated = read(refs).replace(/<!-- sources:start -->[\s\S]*?<!-- sources:end -->/,
  '<!-- sources:start -->\n' + definitions + '\n<!-- sources:end -->');
assert(updated.includes(definitions),'Missing source markers');

if (command === 'sync-sources') writeFileSync(refs,updated);
else if (command === 'resolve') console.log(reg.resolve(arg,locale));
else if (command === 'registry') show(items);
else if (command === 'redirects') show(Object.fromEntries(redirects));
else if (command === 'snapshot') {
  for (const {route,key,blocks} of items) {
    history[route] = {key,blocks:[...new Set([...(history[route]?.blocks ?? []),...blocks])]};
  }
  writeFileSync('site/history.json',JSON.stringify(history,null,2)+'\n');
} else if (command === 'review') {
  show(Object.entries(sources).filter(([,s]) => !s.reviewed ||
    Date.parse(s.reviewed) + s.reviewDays * 86400000 <= Date.now()).map(([id,s]) => ({id,...s})));
} else if (command === 'live') {
  const results = await inspectAll([...reg.pages,...redirects.keys()].map(path =>
    new URL(path.slice(1),config.base).href),[new URL(config.base).hostname]);
  show(results);
  if (results.some(r => !r.ok)) process.exitCode = 1;
} else {
  const {graph} = await import('./links/graph.mjs');
  const {errors,edges,external,orphans,documents} = graph(process.cwd(),reg);
  if (read(refs) !== updated) errors.push('Run node tools/links.mjs sync-sources');
  for (const item of items) if (!history[item.route] || item.blocks.some(b => !history[item.route].blocks.includes(b)))
    errors.push('Missing published contract: ' + item.route + ' (run snapshot)');
  const summary = {documents,links:edges.length,external:external.length,lessons:items.length,orphans,errors};
  switch (command) {
    case 'external': {
      const results = await inspectAll(external,JSON.parse(read('site/external-hosts.json')));
      show({checked:results.length,warnings:results.filter(r => !r.ok)});
      break;
    }
    case 'check': case 'report': show(summary); break;
    case 'graph': show({items,edges}); break;
    case 'orphans': show(orphans); break;
    case 'refs': {
      const [key,fragment] = arg.split('#');
      const item = items.find(i => i.key === key);
      if (item) reg.resolve(arg);
      const target = item?.source ?? sources[key]?.url ?? key;
      const incoming = edges.filter(e => e.to === target && (!fragment || e.fragment === fragment));
      const outgoing = edges.filter(e => e.from === target);
      assert(item || incoming.length || outgoing.length,'Unknown reference: ' + arg);
      show({item,incoming,outgoing});
      break;
    }
    default: throw Error('Unknown command: ' + command);
  }
  if (errors.length) process.exitCode = 1;
}
