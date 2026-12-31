import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import path from 'path';

const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];
  const filePath = path.join('.', urlPath === '/' ? 'index.html' : urlPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    console.log('404 EKSIK DOSYA:', urlPath); res.writeHead(404); res.end();
  }
});

await new Promise((r) => server.listen(3000, r));
if (!fs.existsSync('frames')) fs.mkdirSync('frames');

const browser = await chromium.launch({
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('console', (m) => console.log('BROWSER:', m.text()));
page.on('pageerror', (e) => console.log('PAGEERR:', e.message));

await page.goto('http://localhost:3000/index.html', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.ready === true, { timeout: 60000 });

for (let f = 0; f < 954; f++) {
  await page.evaluate((frame) => window.renderFrame(frame), f);
  const num = String(f).padStart(4, '0');
  await page.screenshot({ path: `frames/${num}.jpg`, type: 'jpeg', quality: 90 });
  if (f % 150 === 0) console.log(`Kare ${f}/954 tamamlandi`);
}

await browser.close();
server.close();
console.log('Tum kareler hazir!');
