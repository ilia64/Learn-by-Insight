import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { scan } from '../../site/markdown.mjs';
import { checkExperiment } from './registry.mjs';

export function unreachable(files,edges,roots) {
  const outgoing = new Map(files.map(file => [file,[]]));
  for (const {from,to} of edges) outgoing.get(from)?.push(to);
  const seen = new Set(roots);
  for (const file of seen) for (const target of outgoing.get(file) ?? []) seen.add(target);
  return files.filter(file => !seen.has(file));
}

export function graph(root, registry) {
  const files = new Set(execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],
    {cwd:root,encoding:'utf8'}).split('\0').filter(Boolean));
  const read = file => readFileSync(join(root,file),'utf8');
  const docs = new Map([...files].filter(f => f.endsWith('.md')).map(f => [f,scan(read(f))]));
  const errors = [], edges = [], external = new Set();
  const byPath = new Map(registry.items.map(i => [i.route,i.source]));
  for (const [from,{links}] of docs) for (const href of links) {
    try {
      let to;
      const [address,fragment] = href.split('#');
      const [file,query] = address.split('?');
      if (href.startsWith(registry.config.base)) {
        const path = registry.validate(href);
        to = byPath.get(registry.redirects.get(path)?.target ?? path) ?? path;
      } else if (/^https?:/i.test(href)) {
        const u = new URL(href);
        if (u.origin === new URL(registry.config.base).origin) throw Error('Wrong project prefix');
        if (u.protocol === 'https:') external.add(u.href);
        to = href;
      } else if (href.startsWith('mailto:')) continue;
      else {
        to = file ? posix.normalize(posix.join(posix.dirname(from),decodeURIComponent(file))) : from;
        if (!files.has(to)) throw Error('Missing target');
        if (to === 'context/courses/ai-internals/labs/attention/index.html') checkExperiment(query);
        if (fragment && docs.has(to) && !docs.get(to).anchors.has(decodeURIComponent(fragment))) throw Error('Missing anchor');
        if (/^context\/courses\/[^/]+\/lessons\//.test(from) && /\/(research|lessons-wip)\//.test(to))
          throw Error('Editorial material in lesson');
      }
      const type = fragment ? 'block' : to.endsWith('README.md') ? 'navigation' :
        to.startsWith('https:') ? 'external' : 'reference';
      edges.push({from,to,fragment,href,type});
    } catch (e) { errors.push(from + ' -> ' + href + ': ' + e.message); }
  }
  for (const [id,source] of Object.entries(registry.sources)) {
    if (!edges.some(e => e.to === source.url)) errors.push('Unused source or unresolved reference: ' + id);
  }
  for (const source of Object.values(registry.sources)) external.add(source.url);
  const orphans = unreachable([...docs.keys()],edges,['README.md','AGENTS.md','CLAUDE.md','QWEN.md']);
  return {errors,edges,external:[...external],orphans,documents:docs.size};
}
