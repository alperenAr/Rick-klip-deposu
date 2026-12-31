import puppeteer from 'puppeteer';
import express from 'express';
import fs from 'fs';
import { execSync } from 'child_process';

const app = express();
app.use(express.static('.'));
const server = app.listen(3000);

const fps = 30;
const durationSeconds = 5;
const totalFrames = fps * durationSeconds;

if (!fs.existsSync('frames')) fs.mkdirSync('frames');

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=angle', '--use-angle=swiftshader']
});

const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto('http://localhost:3000/index.html', { waitUntil: 'networkidle0' });

for (let i = 0; i < totalFrames; i++) {
  await page.evaluate((f, t) => window.renderFrame(f, t), i, totalFrames);
  const frameNum = String(i).padStart(4, '0');
  await page.screenshot({ path: `frames/frame_${frameNum}.png` });
}

await browser.close();
server.close();

execSync(`ffmpeg -y -framerate ${fps} -i frames/frame_%04d.png -c:v libx264 -pix_fmt yuv420p output.mp4`);
console.log('Render tamamlandi: output.mp4');
