// Local synthetic presentation capture. No credentials and no backend writes.
// Run against a localhost server serving `flutter build web` with
// PHVR_STUDENT_QA_PRESENTATION=true and Chrome debugging on port 9222.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const origin = 'http://127.0.0.1:8766';
const debugPort = process.env.PHVR_QA_DEBUG_PORT ?? '9222';
const pages = [
  ['dashboard', '/dashboard'],
  ['learn', '/learn'],
  ['journey', '/journey'],
  ['module', '/module/airlock'],
  ['simulation-launch', '/simulation/airlock'],
  ['assessments', '/assessments'],
  ['progress', '/progress'],
  ['knowledge', '/knowledge'],
  ['profile', '/profile'],
  ['loading', '/qa/loading'],
  ['error', '/qa/error'],
];
const widths = [1440, 1280, 1024, 768, 390];
const compactPages = new Set([
  'dashboard',
  'journey',
  'simulation-launch',
  'assessments',
]);
const outDir = new URL('./screenshots/', import.meta.url);
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const targets = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) =>
  r.json(),
);
const target = targets.find(
  (item) => item.type === 'page' && item.url.startsWith(origin),
);
if (!target) throw new Error('Open the synthetic QA page in debug Chrome first.');

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});
let nextId = 0;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const reply = JSON.parse(event.data);
  if (!reply.id) return;
  const task = pending.get(reply.id);
  if (!task) return;
  pending.delete(reply.id);
  if (reply.error) task.reject(new Error(reply.error.message));
  else task.resolve(reply.result);
});
function cdp(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function ready() {
  for (let attempt = 0; attempt < 300; attempt++) {
    const result = await cdp('Runtime.evaluate', {
      expression:
        "document.title === 'PharmVR Student' && document.querySelector('flutter-view') !== null",
      returnByValue: true,
    });
    if (result.result?.value === true) {
      await delay(700);
      return;
    }
    await delay(100);
  }
  throw new Error('Flutter page did not render in 30 seconds');
}

try {
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  for (const width of widths) {
    await cdp('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: width < 600,
    });
    for (const [name, route] of pages) {
      if (width !== 1440 && !compactPages.has(name)) continue;
      await cdp('Page.navigate', { url: `${origin}/#${route}` });
      await ready();
      const metrics = await cdp('Runtime.evaluate', {
        expression: '({width: innerWidth, height: innerHeight, path: location.hash})',
        returnByValue: true,
      });
      if (metrics.result.value.width !== width) {
        throw new Error(`${name}: expected ${width}, got ${metrics.result.value.width}`);
      }
      const shot = await cdp('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
        fromSurface: true,
      });
      const path = join(fileURLToPath(outDir), `after-${name}-${width}.png`);
      writeFileSync(path, Buffer.from(shot.data, 'base64'));
      process.stdout.write(`${name} ${width} ${metrics.result.value.path}\n`);
    }
  }
} finally {
  socket.close();
}
