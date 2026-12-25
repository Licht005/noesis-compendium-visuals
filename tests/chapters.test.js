// Checks that everything the Chapters menu links to exists, and that those pages carry the menu too.
const fs = require('fs'), path = require('path'), assert = require('assert');
const site = path.join(__dirname, '../site'), list = require('../site/kit/chapters.js');
assert.equal(list.length, 26);
const urls = list.flatMap(c => [c.url, c.part?.[1]]).filter(Boolean);
for (const url of urls) {
  const html = fs.readFileSync(path.join(site, url, 'index.html'), 'utf8');
  assert(/<details id="why"[^>]*><summary>Why [^<]+<\/summary><p>[^<]{60,260}<\/p>/.test(html), `${url} does not say why its topic matters`);
  assert(html.includes('id="chapters"') && html.includes('kit/chapters.js'), `${url} has no Chapters menu`);
}
// The home page links straight to the lessons, so the list has to match the lesson files.
for (const c of list) {
  assert(c.about && c.about.length < 70 && !/[\u2013\u2014]/.test(c.about), `${c.name} needs a short line on what it is about`);
  if (!c.url) continue;
  const dir = path.join(site, c.url, 'lessons');
  const real = fs.readdirSync(dir).sort((a, b) => parseInt(a, 10) - parseInt(b, 10)).map(f => fs.readFileSync(path.join(dir, f), 'utf8').match(/\bid: '([^']+)', tab: '[^']+', title: '([^']+)'/).slice(1, 3));
  assert.deepEqual(c.lessons, real, `the lessons of ${c.name} in kit/chapters.js do not match its lesson files`);
}
const front = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
assert(front.includes('id="chapters"') && front.includes('kit/chapters.js'), 'the home page has no chapter list');
for (const [, file] of front.matchAll(/(?:src|href)="(?!https?:|#)([^"]+)"/g)) assert(fs.existsSync(path.join(site, file)), `the home page points to ${file}, which does not exist`);
// A chapter folder that is not in the list would be unreachable.
for (const d of fs.readdirSync(site).filter(d => /^chapter-\d+$/.test(d))) assert.equal(list[parseInt(d.slice(8), 10) - 1].url, d + '/', `${d} is not in the menu`);
console.log(`ok, ${urls.length} pages in the menu and on the home page`);
