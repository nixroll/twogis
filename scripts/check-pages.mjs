import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { Script } from 'node:vm';

const root = resolve(import.meta.dirname, '..');
const pages = ['index.html', 'guest.html', 'ranak/index.html', 'tools/index.html', 'dashboard-v3/index.html'];
let references = 0;
function localReference(value, page) {
  if (!value || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(value)) return;
  let target = resolve(dirname(resolve(root, page)), decodeURIComponent(value.split(/[?#]/)[0]));
  assert(target === root || target.startsWith(root + sep), `${page}: reference leaves site root: ${value}`);
  if (statSync(target).isDirectory()) target = resolve(target, 'index.html');
  assert(statSync(target).size > 0, `${page}: missing or empty resource ${value}`);
  references++;
}
for (const page of pages) {
  const html = readFileSync(resolve(root, page), 'utf8');
  assert(/<meta[^>]+name=["']viewport["']/i.test(html), `${page}: missing responsive viewport`);
  for (const [, attributes, js] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const external = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(attributes);
    if (external && !/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(external[1])) {
      const path = resolve(dirname(resolve(root, page)), decodeURIComponent(external[1].split(/[?#]/)[0]));
      new Script(readFileSync(path, 'utf8'), { filename: path });
    } else if (!/\bsrc\s*=|type=["']application\/ld\+json/i.test(attributes)) new Script(js, { filename: page });
  }
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  for (const [, , value] of markup.matchAll(/\b(?:src|href)\s*=\s*(["'])(.*?)\1/gi)) localReference(value, page);
}
for (const [, value] of readFileSync(resolve(root, 'index.html'), 'utf8').matchAll(/["'](img\/[^"'+]+\.(?:png|jpe?g|svg|webp))["']/g)) localReference(value, 'index.html');
const data = JSON.parse(readFileSync(resolve(root, 'ranak/portal.json'), 'utf8'));
function imageReferences(value) {
  if (!value || typeof value !== 'object') return;
  for (const [key, item] of Object.entries(value)) {
    if ((key === 'img' || key === 'logo') && typeof item === 'string') localReference(item, 'ranak/index.html');
    else if (item && typeof item === 'object') imageReferences(item);
  }
}
imageReferences(data);
assert.equal(data.name, 'Ранак');
assert.equal(data.online, true);
const dashboard = readFileSync(resolve(root, 'index.html'), 'utf8');
assert(dashboard.includes('var REPO="nixroll/twogis",SITE="nixroll.github.io/twogis/";'), 'Publisher must target twogis');
assert(!dashboard.includes('https://nixroll.github.io/portal/'), 'Dashboard must not link to original publisher');
for (const key of ['settings-3', 'gh-token', 'autopub', 'home-days', 'v3-side-min', 'v3-side', 'v3-view2']) {
  assert(dashboard.includes(`"twogis-${key}"`), `Missing isolated storage key ${key}`);
  assert(!dashboard.includes(`"portal-${key}"`), `Shared original storage key ${key}`);
}
const config = readFileSync(resolve(root, '_config.yml'), 'utf8');
for (const archive of ['apps/dashboard-v1', 'apps/dashboard-v2', 'v1', 'v2', 'experiments']) {
  assert(config.includes(`  - ${archive}\n`), `Archive must stay excluded: ${archive}`);
}
console.log(`OK: ${pages.length} pages, inline JavaScript syntax, ${references} local references, guest data, isolated publisher and storage, archive exclusions.`);
