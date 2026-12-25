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
// A chapter folder that is not in the list would be unreachable.
for (const d of fs.readdirSync(site).filter(d => /^chapter-\d+$/.test(d))) assert.equal(list[parseInt(d.slice(8), 10) - 1].url, d + '/', `${d} is not in the menu`);
console.log(`ok, ${urls.length} pages in the menu`);
