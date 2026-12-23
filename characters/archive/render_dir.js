// Render every <in>/*.svg to <out>/*.png at the SVG's own size (fonts from ./fonts).
// usage: node render_dir.js svg png [filter]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [inDir, outDir, filter = ''] = process.argv.slice(2).map((p, i) => i < 2 ? path.resolve(__dirname, p) : p);
  fs.mkdirSync(outDir, { recursive: true });
  const fontDir = path.join(__dirname, 'fonts');
  const css = `@font-face{font-family:Teko;src:url(file://${fontDir}/Teko-600-latin.woff2);font-weight:600}
    @font-face{font-family:NotoDeva;src:url(file://${fontDir}/NotoSansDevanagari-900-devanagari.woff2);font-weight:900}
    @font-face{font-family:NotoDeva;src:url(file://${fontDir}/NotoSansDevanagari-900-latin.woff2);font-weight:900;unicode-range:U+0000-00FF}
    body{margin:0;background:transparent}`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const f of fs.readdirSync(inDir).filter(f => /\.(svg|html)$/.test(f) && f.includes(filter)).sort()) {
    const src = fs.readFileSync(path.join(inDir, f), 'utf8');
    const m = src.match(/width="(\d+)" height="(\d+)"/);
    const w = +m[1], h = +m[2];
    await page.setViewportSize({ width: w, height: h });
    fs.writeFileSync(path.join(outDir, '_tmp.html'), `<html><head><style>${css}</style></head><body>${src}</body></html>`);
    await page.goto('file://' + path.join(outDir, '_tmp.html'));
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(outDir, f.replace(/\.(svg|html)$/, '.png')), omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
  }
  fs.rmSync(path.join(outDir, '_tmp.html'), { force: true });
  await browser.close();
  console.log('rendered');
})();
