// 用无头 Chrome 离线渲染 score.js。采样第一次从 jsDelivr 下，存在 .cache/。在 music 目录下跑：
//   node render-audio.mjs --out=../out/music/ref.wav            参考版（带 Tone 自己的混响）
//   node render-audio.mjs --stem=strings --out=../out/music/stems/strings.wav   一组干声
//   node render-audio.mjs --calib                               量几件新乐器的八度
import { createRequire } from 'node:module';
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer-core');
const CHROME = [args.chrome, process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && existsSync(p));
if (!CHROME) { console.error('Chrome not found: pass --chrome=<path> or set CHROME_PATH'); process.exit(1); }

async function once() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 0, args: ['--allow-file-access-from-files', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
  try {
    const page = await browser.newPage();
    await (await import('./cache.mjs')).useCache(page);
    let bad = null;
    page.on('console', m => { const s = m.text(); if (/Failed to fetch|could not be decoded|Error/i.test(s)) bad = s; console.log('[page]', s); });
    page.on('pageerror', e => { bad = e.message; console.log('[page error]', e.message); });
    await page.goto(pathToFileURL(resolve('render-audio.html')).href + (args.stem ? `?stem=${args.stem}` : ''), { waitUntil: 'networkidle0' });
    if (args.calib) {
      const VS = 'https://cdn.jsdelivr.net/gh/sgossner/VSCO-2-CE@master/';
      const list = [['clarinet D3', 'Woodwinds/Clarinet/susLong/DCClar_susLong_D3_v2_rr1_sum.wav'], ['flute A3', 'Woodwinds/Flute/susvib/LDFlute_susvib_A3_v1_1.wav'], ['cello pizz D2', 'Strings/Cello Section/pizzT/pizzT_D2_v2_RR1.wav'],
        ['viola pizz D3', 'Strings/Viola Section/pizz/ViolaEns_pizz_D3_v2_rr1.wav'], ['cello spic D2', 'Strings/Cello Section/spic/spic_D2_v2_RR1.wav'], ['viola spic D3', 'Strings/Viola Section/spic/Violas_spic_D3_v2_rr1.wav'], ['violin pizz D3', 'Strings/Violin Section/Pizz/VlnEns_Pizz_D3_v2_rr1.wav']];
      for (const [nm, p] of list) console.log(nm, '→', JSON.stringify(await page.evaluate(u => window.pitchOf(u), VS + p.replace(/ /g, '%20').replace(/#/g, '%23'))));
      return true;
    }
    let info; try { info = await page.evaluate(() => window.renderAudio()); } catch (e) { bad = String(e.message).split('\n')[0]; }
    if (bad) { console.log('采样没拉全，重试：', bad); return false; }
    const parts = [], CH = 1 << 20;
    for (let i = 0; i < info.bytes; i += CH) parts.push(Buffer.from(await page.evaluate((i, s) => window.wavChunk(i, s), i, CH), 'base64'));
    const out = resolve(args.out || '../out/music/ref.wav'); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, Buffer.concat(parts));
    console.log(`wrote ${out}  ${info.seconds.toFixed(1)}s  peak ${info.peak.toFixed(3)}`);
    return true;
  } finally { await browser.close(); }
}
for (let i = 0; i < 4; i++) { if (await once()) process.exit(0); }
process.exit(1);
