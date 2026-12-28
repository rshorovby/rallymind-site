#!/usr/bin/env node
/* =========================================================
   Генерация OG-картинок 1200×630: assets/img/og.png и og-en.png.

   Запуск:
     node tools/make-og.mjs

   Без зависимостей: Node 22+, встроенный HTTP-сервер для шрифтов
   и логотипа + локальный headless Chrome через CDP.
   ========================================================= */

import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9334;

const CARDS = [
  {
    file: 'assets/img/og.png',
    lang: 'ru',
    badge: 'Теннис · для iPhone',
    title: 'Сними свой удар и узнай, как его улучшить',
    lead: 'Разбор техники по видео, упражнения и обратная связь тренера.',
    cta: 'Скачать в App Store',
    note: 'Доступно для iPhone',
  },
  {
    file: 'assets/img/og-en.png',
    lang: 'en',
    badge: 'Tennis · for iPhone',
    title: 'Film your tennis swing and see how to improve it',
    lead: 'Video analysis, drills and feedback from a real coach.',
    cta: 'Download on the App Store',
    note: 'Available for iPhone',
  },
];

function findChrome() {
  const candidates = [
    process.env.CHROME,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  const found = candidates.find((p) => existsSync(p));
  if (!found) {
    console.error('Не нашёл Chrome. Укажи путь: CHROME=/путь/к/chrome node tools/make-og.mjs');
    process.exit(1);
  }
  return found;
}

function renderHtml(card) {
  return `<!DOCTYPE html>
<html lang="${card.lang}">
<head>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: 'Inter';
    src: url('/assets/fonts/Inter-Regular.woff2') format('woff2');
    font-weight: 400;
  }
  @font-face {
    font-family: 'Inter';
    src: url('/assets/fonts/Inter-Medium.woff2') format('woff2');
    font-weight: 500;
  }
  @font-face {
    font-family: 'Inter';
    src: url('/assets/fonts/Inter-SemiBold.woff2') format('woff2');
    font-weight: 600;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .og {
    position: relative;
    width: 1200px;
    height: 630px;
    background: linear-gradient(155deg, #234631 0%, #17301F 62%);
    color: #fff;
    padding: 58px 72px 62px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .lines {
    position: absolute;
    inset: 0;
    opacity: 0.45;
  }
  .top {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 16px;
    font-size: 32px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }
  .brand img {
    width: 64px;
    height: 64px;
    border-radius: 16px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px 18px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.2);
    font-size: 18px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.92);
  }
  .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #A9C23F;
  }
  .body {
    position: relative;
    max-width: 960px;
  }
  h1 {
    font-size: 52px;
    font-weight: 600;
    line-height: 1.09;
    letter-spacing: -0.03em;
    color: #fff;
  }
  .lead {
    margin-top: 22px;
    max-width: 820px;
    font-size: 24px;
    font-weight: 400;
    line-height: 1.45;
    color: rgba(255, 255, 255, 0.8);
  }
  .bottom {
    position: relative;
    display: flex;
    align-items: center;
    gap: 24px;
  }
  .cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 18px 34px;
    border-radius: 16px;
    background: #BE5A2E;
    color: #fff;
    font-size: 22px;
    font-weight: 600;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.24);
  }
  .note {
    font-size: 20px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.72);
  }
</style>
</head>
<body>
  <div class="og">
    <svg class="lines" viewBox="0 0 1200 630" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="2.5">
      <rect x="700" y="-20" width="560" height="670"></rect>
      <rect x="760" y="-20" width="440" height="670"></rect>
      <line x1="700" y1="315" x2="1260" y2="315"></line>
      <line x1="760" y1="150" x2="1200" y2="150"></line>
      <line x1="760" y1="480" x2="1200" y2="480"></line>
      <line x1="980" y1="150" x2="980" y2="480"></line>
    </svg>

    <div class="top">
      <div class="brand">
        <img src="/assets/img/logo-512.png" alt="">
        <span>AdvantAce</span>
      </div>
      <div class="badge"><span class="dot"></span>${card.badge}</div>
    </div>

    <div class="body">
      <h1>${card.title}</h1>
      <p class="lead">${card.lead}</p>
    </div>

    <div class="bottom">
      <div class="cta">${card.cta}</div>
      <div class="note">${card.note}</div>
    </div>
  </div>
</body>
</html>`;
}

const MIME = {
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const cardByPath = new Map(CARDS.map((card, i) => [`/og-${i}.html`, card]));

const server = createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (cardByPath.has(urlPath)) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(renderHtml(cardByPath.get(urlPath)));
    return;
  }
  const filePath = join(ROOT, urlPath.replace(/^\/+/, ''));
  if (!existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
  res.end(readFileSync(filePath));
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port: httpPort } = server.address();

const flags = [
  '--headless=new',
  '--disable-gpu',
  '--disable-dev-shm-usage',
  '--no-first-run',
  '--disable-breakpad',
  `--remote-debugging-port=${PORT}`,
  '--user-data-dir=' + join(tmpdir(), 'make-og-chrome-profile'),
  'about:blank',
];
if (process.env.CHROME_NO_SANDBOX) flags.unshift('--no-sandbox', '--disable-setuid-sandbox');

const chrome = spawn(findChrome(), flags, { stdio: 'ignore' });

async function waitForDevTools() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Chrome не поднялся');
}

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}

try {
  const wsUrl = await waitForDevTools();
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  const cdp = new CDP(ws);
  await cdp.send('Page.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1200,
    height: 630,
    deviceScaleFactor: 1,
    mobile: false,
  });

  for (let i = 0; i < CARDS.length; i++) {
    const card = CARDS[i];
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${httpPort}/og-${i}.html` });
    await new Promise((r) => setTimeout(r, 500));
    await cdp.send('Runtime.evaluate', {
      expression: 'document.fonts.ready.then(() => true)',
      awaitPromise: true,
    });
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const outPath = join(ROOT, card.file);
    writeFileSync(outPath, Buffer.from(data, 'base64'));
    console.log(`${card.file}  1200×630  ок`);
  }

  ws.close();
} finally {
  chrome.kill('SIGTERM');
  server.close();
}
