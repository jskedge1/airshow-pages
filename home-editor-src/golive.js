// Apply a saved Home Page Editor draft to home.html, exactly as the editor's own build() does.
// usage: node golive.js <draft.json> <out.html>
//   draft.json = {"main": <draft/main doc>, "imgs": {"<eid>": "<data url>", ...}}
// Exits non-zero (and writes nothing) if the draft was made on a different version of home.html
// than the one embedded in the editor (index.html next to this script).
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const [draftFile, outFile] = process.argv.slice(2);
if (!draftFile || !outFile) { console.error('usage: node golive.js <draft.json> <out.html>'); process.exit(2); }
const draft = JSON.parse(fs.readFileSync(draftFile, 'utf8'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async () => null }; });
  await p.goto('file://' + path.join(__dirname, 'index.html'));
  await p.waitForFunction(() => typeof build === 'function');
  const res = await p.evaluate(d => {
    if (d.main.src !== SOURCE_ID) return { err: 'draft is for page version ' + d.main.src + ', editor has ' + SOURCE_ID };
    E = { text: d.main.text || {}, attr: d.main.attr || {}, hide: d.main.hide || {}, img: d.imgs || {}, order: d.main.order || [] };
    return { html: build(), n: count(), src: SOURCE_ID };
  }, draft);
  await b.close();
  if (res.err) { console.error(res.err); process.exit(1); }
  if (errs.length) { console.error('page errors:', errs); process.exit(1); }
  fs.writeFileSync(outFile, res.html);
  console.log('applied', res.n, 'changes from editor version', res.src, '->', outFile, res.html.length, 'bytes');
})();
