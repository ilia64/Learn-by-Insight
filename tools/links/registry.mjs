import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { readRoutes } from '../content.mjs';
import experiments from '../../context/courses/ai-internals/lessons-wip/attention/content/attention-playground/interactive/experiments.js';

export function checkExperiment(query) {
  const params = new URLSearchParams(query);
  const keys = [...params.keys()].filter(k => ['step','experiment'].includes(k));
  if (!keys.length) return;
  const id = experiments.resolve(params);
  assert(keys.length === 1 && experiments.legacy.includes(id), 'Unknown or ambiguous experiment: ' + query);
  return id;
}

export function migrations(history, changes, items) {
  const paths = new Map(items.map(item => [item.route,item]));
  const redirects = new Map();
  for (const old of Object.keys(changes)) assert(Object.hasOwn(history,old) && !paths.has(old), old);
  for (const [old,record] of Object.entries(history)) {
    assert.match(old,/^\/(?:[a-z0-9_-]+\/)+$/);
    const change = changes[old];
    const current = paths.get(old) ?? items.find(i => i.key === change?.to && i.route.split('/')[1] === old.split('/')[1]);
    assert(current && (change || current.key === record.key), 'Missing migration: ' + old);
    for (const block of record.blocks) {
      assert(current.blocks.includes(change?.anchors?.[block] ?? block), 'Lost anchor: ' + old + '#' + block);
    }
    if (change) for (const [from,to] of Object.entries(change.anchors ?? {}))
      assert(record.blocks.includes(from) && current.blocks.includes(to), 'Invalid anchor migration: ' + old);
    if (change) redirects.set(old,{target:current.route,anchors:change.anchors ?? {}});
  }
  return redirects;
}

export function registry(root) {
  const json = file => JSON.parse(readFileSync(join(root,file),'utf8'));
  const config = json('site/publication.json');
  const sources = json('context/portal/sources.json');
  for (const [key,source] of Object.entries(sources)) {
    const url = new URL(source.url);
    assert(url.protocol === 'https:' && !url.username && !url.password && source.title && source.owner &&
      source.type && Number.isInteger(source.reviewDays) && source.reviewDays > 0, key);
    if (source.reviewed) assert(Number.isFinite(Date.parse(source.reviewed)),key);
  }
  const entries = [];
  const routes = readRoutes(root, entry => entries.push(entry));
  const items = [];
  const pages = new Set(['/',config.lab]);
  for (const course of config.courses) {
    const selected = entries.filter(e => e.locale === config.locale && e.key.startsWith(course.id + '/') &&
      course.ids.includes(e.key.split('/')[1]));
    assert(selected.length && selected.length === course.ids.length && selected.every(e => e.source), course.id);
    course.path = selected[0].route.split('/').slice(1,4).join('/');
    course.ids = selected.map(e => e.key.split('/')[1]);
    pages.add('/' + course.path + '/');
    for (const entry of selected) {
      assert(!pages.has(entry.route),entry.route);
      pages.add(entry.route);
      entry.blocks.push(...(config.extraAnchors?.[entry.key] ?? []));
      assert(new Set(entry.blocks).size === entry.blocks.length,entry.key);
      routes.set(entry.route,new Set(entry.blocks));
      items.push(entry);
    }
  }
  const history = json('site/history.json');
  const redirects = migrations(history,json('site/migrations.json'),items);
  const resolve = (key, locale = config.locale) => {
    const [id,block,...rest] = key.split('#');
    const item = items.find(e => e.key === id && e.locale === locale);
    assert(item && !rest.length && (block === undefined || item.blocks.includes(block)), 'Unavailable: ' + locale + '/' + key);
    return item.route + (block ? '#' + block : '');
  };
  function validate(url) {
    const base = new URL(config.base);
    const u = new URL(url,base);
    assert(u.origin === base.origin && u.pathname.startsWith(base.pathname),url);
    const path = '/' + u.pathname.slice(base.pathname.length);
    assert(pages.has(path) || redirects.has(path), 'Unknown public URL: ' + url);
    if (path === config.lab) checkExperiment(u.search);
    if (u.hash && path === config.lab) {
      const html = readFileSync(join(root,'context/courses/ai-internals/lessons-wip/attention/content/attention-playground/interactive/index.html'),'utf8');
      assert(html.includes('id="' + u.hash.slice(1) + '"'),url);
    } else if (u.hash) {
      const block = decodeURIComponent(u.hash.slice(1));
      const redirect = redirects.get(path);
      const item = items.find(i => i.route === (redirect?.target ?? path));
      assert(item?.blocks.includes(redirect?.anchors[block] ?? block), 'Unknown public block: ' + url);
    }
    return path;
  }
  return {config,items,routes,history,redirects,resolve,validate,pages,sources};
}

export function redirectHtml(old,{target,anchors}) {
  const path = posix.relative(old,target) + '/';
  const mapping = JSON.stringify(anchors).replaceAll('<','\\u003c');
  return '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex">' +
    '<a href="' + path + '">Перейти к уроку</a><script>const id=location.hash.slice(1),map=' + mapping +
    ';location.replace(document.querySelector("a").href+location.search+"#"+(Object.hasOwn(map,id)?map[id]:id))</script>';
}
