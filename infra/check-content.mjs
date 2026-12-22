import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readRoutes, checkAnchors } from '../tools/content.mjs';

const routes = readRoutes(fileURLToPath(new URL('../', import.meta.url)));
const args = process.argv.slice(2);
if (args.length === 2) {
  checkAnchors(routes, args[0], readFileSync(args[1], 'utf8'));
} else if (args.length) {
  throw new Error('Expected [route htmlFile]');
}
for (const [route, blocks] of routes) console.log(route, [...blocks].join(', '));
