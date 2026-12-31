import puppeteer from 'puppeteer';
import express from 'express';
import fs from 'fs';
import { execSync } from 'child_process';

const app = express();
app.use(express.static('.'));
const server = app.listen(3000);

const fps = 30;
const durationStr = execSync('ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 voice.mp3').toString().trim();
const totalFrames = Math.round(parseFloat(durationStr) * fps);
console.log(`Ses suresi: ${durationStr} sn | Toplam kare: ${totalFrames}`);

if (!fs.existsSync('frames')) fs.mkdirSync('frames');

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});

const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto('http://localhost:3000/index.html', { waitUntil: 'networkidle0' });

for (let i = 0; i < totalFrames; i++) {
  await page.evaluate((f, t) => window.renderFrame(f, t), i, totalFrames);
  const frameNum = String(i).padStart(4, '0');
  await page.screenshot({ path: `frames/frame_${frameNum}.jpg`, type: 'jpeg', quality: 92 });
}

await browser.close();
server.close();

execSync(`ffmpeg -y -framerate ${fps} -i frames/frame_%04d.jpg -i voice.mp3 -c:v libx264 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest output.mp4`);
console.log('Video basariyla olusturuldu: output.mp4');
