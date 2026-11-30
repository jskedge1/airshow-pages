// Apply a saved editor draft to its page file, exactly as the editor's own build() does.
// usage: node golive.js <editor.html> <draft.json> <out.html>
//   editor.html = the built editor (python3 build.py <home|hub> <editor.html>)
//   draft.json  = {"key": "<page key>", "main": <draft/<key> doc>, "imgs": {"<element id>": "<data url>", ...}}
// Exits non-zero (and writes nothing) if the draft was made on a different version of the page
// than the one embedded in the editor.
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const [editorFile, draftFile, outFile] = process.argv.slice(2);
if (!editorFile || !draftFile || !outFile) { console.error('usage: node golive.js <editor.html> <draft.json> <out.html>'); process.exit(2); }
const draft = JSON.parse(fs.readFileSync(draftFile, 'utf8'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async () => null }; });
  await p.goto('file://' + path.resolve(editorFile));
  await p.waitForFunction(() => typeof build === 'function');
  const res = await p.evaluate(d => {
    const P = PAGES[d.key];
    if (!P) return { err: 'no page ' + d.key + ' in this editor' };
    if (d.main.src !== P.sid) return { err: 'draft is for page version ' + d.main.src + ', editor has ' + P.sid };
    KEY = d.key; SOURCE = P.src; SOURCE_ID = P.sid; PAGE_FILE = P.file;
    E = { text: d.main.text || {}, attr: d.main.attr || {}, hide: d.main.hide || {}, img: d.imgs || {}, order: d.main.order || [] };
    return { html: build(), n: count(), file: P.file, sid: P.sid };
  }, draft);
  await b.close();
  if (res.err) { console.error(res.err); process.exit(1); }
  if (errs.length) { console.error('page errors:', errs); process.exit(1); }
  fs.writeFileSync(outFile, res.html);
  console.log('applied', res.n, 'changes to', res.file, '(version', res.sid + ') ->', outFile, res.html.length, 'bytes');
})();
