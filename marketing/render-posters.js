// Saves the campaign posters and flyer into marketing/out/: PNG for social sizes, and for print sizes a JPG
// plus a print PDF (made by print-files.py from the full-size render).
// Run from anywhere:  node marketing/render-posters.js [name]   e.g. a3, insta, story, a5, flyer-back
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
// name: [page, width, height, scale, print size or null]
const ITEMS = {
  a3: ['poster.html?size=a3', 1123, 1587, 3, ['297mm', '420mm']],      // about 290 dpi
  insta: ['poster.html?size=insta', 1080, 1350, 1, null],
  story: ['poster.html?size=story', 1080, 1920, 1, null],
  a5: ['poster.html?size=a5', 794, 1123, 3.1, ['148mm', '210mm']],     // flyer front
  'flyer-back': ['flyer-back.html?x=1', 794, 1123, 3.1, ['148mm', '210mm']],
};
const dir = __dirname, out = path.join(dir, 'out');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const only = process.argv[2];
  for (const [name, [file, w, h, scale, pdf]] of Object.entries(ITEMS)) {
    if (only && only !== name) continue;
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    const [base, query] = file.split('?');
    await page.goto('file://' + path.join(dir, base) + '?' + query + '&shot');
    await page.waitForSelector('body[data-ready]');
    await page.waitForTimeout(300);
    const png = name === 'a5' ? 'flyer-front' : name.startsWith('flyer') ? name : 'poster-' + name;
    await page.locator('body > div').first().screenshot({ path: path.join(out, png + '.png') });
    await page.close();
    console.log('saved', png);
  }
  await browser.close();
  execFileSync('python3', [path.join(dir, 'print-files.py')], { stdio: 'inherit' });
})();
