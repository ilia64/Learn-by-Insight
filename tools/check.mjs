import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync, mkdirSync, copyFileSync, lstatSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'course-check-'));
const snapshot = join(temp, 'snapshot');
const staged = process.argv.includes('--staged');
const run = (bin, args, cwd = root) => execFileSync(bin, args, {cwd, encoding:'utf8'});
const split = output => output.split('\0').filter(Boolean);

function collect() {
  const initialized = existsSync(join(root, '.git'));
  assert(initialized || !staged, 'No Git index yet');
  const flags = [];
  if (!initialized) {
    const repo = join(temp, 'git');
    run('git', ['init','--quiet','--bare',repo], temp);
    flags.push('--git-dir=' + repo, '--work-tree=' + root);
  }
  const git = (...args) => run('git', [...flags, ...args]);
  const files = staged ? split(git('ls-files', '-z', '--cached')) :
    split(git('ls-files', '-z', '--cached', '--others', '--exclude-standard'))
      .filter(file => existsSync(join(root, file)));
  const ignoredInIndex = split(git('ls-files','-z','--cached','--ignored','--exclude-standard'));
  assert(!ignoredInIndex.length, 'Ignored files in index: ' + ignoredInIndex.join(', '));
  for (const file of files) {
    assert(!/^context\/(?:courses\/[^/]+\/)?research\/(?:private|raw)\//i.test(file), file);
    assert(!/^(preview\/|work-packets\/|\.local\/|context\/courses\/[^/]+\/(PROGRESS\.md$|feedback\/)|compose\.override\.yaml$)/i.test(file), file);
    assert(!/(^|\/)(\.env(?!\.example$)(\.|$)|[^/]*\.(pem|key|pfx|sqlite|zip)$)/i.test(file),file);
  }
  mkdirSync(snapshot);
  if (staged) {
    git('-c', 'core.longpaths=true', 'checkout-index', '--all', '--prefix=' + snapshot.replaceAll('\\','/') + '/');
  } else {
    for (const file of files) {
      const source = join(root, file), dest = join(snapshot, file);
      assert(lstatSync(source).isFile(), file);
      mkdirSync(dirname(dest),{recursive:true});
      copyFileSync(source, dest);
    }
  }
  return new Set(files);
}

function check(files) {
  let links = 0, skills = 0;
  const read = file => readFileSync(join(snapshot,file),'utf8');
  for (const file of files) {
    assert(lstatSync(join(snapshot,file)).isFile(),file);
    if (file.endsWith('.json')) JSON.parse(read(file));
    if (!file.endsWith('.md')) continue;
    const text = read(file);
    if (file.startsWith('.agents/skills/') && file.endsWith('/SKILL.md')) {
      assert(text.startsWith('---') && text.match(/^name: (.+)$/m)?.[1] === file.split('/')[2], file);
      assert.match(text, /^description: \S/m, file);
      assert(read('context/workflows/skills.md').includes(file + ')'), 'Unlisted Skill: ' + file);
      skills++;
    }
    for (const [,url] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(https?:|mailto:)/i.test(url)) continue;
      const [address, anchor] = url.split('#');
      const path = address.split('?')[0];
      const target = path ? relative(snapshot, resolve(snapshot, dirname(file), path)).split(sep).join('/') : file;
      assert(files.has(target), file + ' -> ' + url);
      if (/^context\/courses\/[^/]+\/lessons\//.test(file)) {
        assert(!target.includes('/research/'), 'Research linked from a lesson: ' + file);
        assert(!target.includes('/lessons-wip/'), 'Draft linked from main lessons: ' + file);
      }
      if (anchor) {
        const body = read(target);
        assert(body.includes('id="' + anchor + '"') || body.split(/\r?\n/).some(line =>
          /^#+ /.test(line) && line.replace(/^#+ /,'').toLowerCase().replaceAll(' ','-') === anchor),
          file + ' -> ' + url);
      }
      links++;
    }
  }
  for (const entry of ['CLAUDE.md','QWEN.md']) assert(read(entry).includes('@AGENTS.md'), entry);
  for (const [,source] of read('compose.yaml').matchAll(/^\s*-\s+\.\/([^:]+):/gm)) {
    assert(files.has(source), 'Missing Docker mount: ' + source);
  }
  run(process.execPath,['tools/lesson-index.mjs'],snapshot);
  run(process.execPath,['tools/ideas.mjs','check'],snapshot);
  run(process.execPath,['infra/check-content.mjs'],snapshot);
  run(process.execPath,['tools/catalog.mjs'],snapshot);
  console.log((staged ? 'Index' : 'Working tree') + ': ' + files.size + ' files, ' + links + ' links, ' + skills + ' skills');
  if (process.argv.includes('--list')) console.log([...files].sort().join('\n'));
}

try {
  check(collect());
} finally {
  rmSync(temp, {recursive:true, force:true});
}
