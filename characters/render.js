// Render every svg/*.svg to png/*.png at 1080x1920 with headless Chromium.
// usage: node render.js [filter]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const dir = __dirname, sub = process.argv[3] || '', svgDir = path.join(dir, sub || 'svg'), pngDir = path.join(dir, sub || 'png');
  fs.mkdirSync(pngDir, { recursive: true });
  const filter = process.argv[2] || '';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const f of fs.readdirSync(svgDir).filter(f => f.endsWith('.svg') && f.includes(filter)).sort()) {
    const svg = fs.readFileSync(path.join(svgDir, f), 'utf8');
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await page.screenshot({ path: path.join(pngDir, f.replace('.svg', '.png')), omitBackground: true,
                            clip: { x: 0, y: 0, width: 1080, height: 1920 } });
    console.log('png', f);
  }
  await browser.close();
})();
