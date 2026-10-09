// Synthetic integration QA only. Run against a local QA build and Chrome port 9231.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const origin = 'http://127.0.0.1:8771';
const debugPort = process.env.PHVR_QA_DEBUG_PORT ?? '9231';
const cases = [
  ['dashboard', '/dashboard', 'resume', 1440],
  ['journey', '/journey', 'resume', 1440],
  ['status-unknown', '/module/airlock', 'status_unknown', 1440],
  ['scene-locked', '/module/airlock', 'scene_locked', 1440],
  ['scene-available', '/module/airlock', 'scene_available', 1440],
  ['simulation-start', '/simulation/airlock', 'start', 1440],
  ['simulation-resume', '/simulation/airlock', 'resume', 1440],
  ['simulation-desktop-no-quest', '/simulation/airlock', 'desktop', 1440],
  ['simulation-wrong-session', '/simulation/airlock', 'wrong', 1440],
  ['simulation-other-active', '/simulation/airlock', 'quest_active', 1440],
  ['posttest', '/assessments/airlock/post', 'resume', 1440],
  ['posttest-history', '/assessments/airlock/post', 'historical_fail', 1440],
  ['progress', '/progress', 'resume', 1440],
  ['knowledge', '/knowledge', 'resume', 1440],
  ['tablet-dashboard', '/dashboard', 'resume', 768],
  ['mobile-dashboard', '/dashboard', 'resume', 390],
  ['mobile-drawer', '/dashboard', 'resume', 390],
  ['expired-session', '/simulation/airlock', 'expired', 1440],
  ['error', '/qa/error', 'resume', 1440],
];
const output = fileURLToPath(new URL('./screenshots/int-002/', import.meta.url));
mkdirSync(output, { recursive: true });
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const targets = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) => r.json());
const target = targets.find((item) => item.type === 'page' && item.url.startsWith(origin));
if (!target) throw new Error('Open the local synthetic QA page in debug Chrome first.');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});
let id = 0;
let officialApiRequests = 0;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const reply = JSON.parse(event.data);
  if (reply.method === 'Network.requestWillBeSent') {
    const url = reply.params?.request?.url ?? '';
    if (url.includes('/api/v1/') || url.includes('/auth/webxr/handoff')) {
      officialApiRequests++;
    }
  }
  const task = pending.get(reply.id);
  if (!task) return;
  pending.delete(reply.id);
  if (reply.error) task.reject(new Error(reply.error.message));
  else task.resolve(reply.result);
});
function cdp(method, params = {}) {
  const current = ++id;
  return new Promise((resolve, reject) => {
    pending.set(current, { resolve, reject });
    socket.send(JSON.stringify({ id: current, method, params }));
  });
}
async function ready(width) {
  for (let i = 0; i < 300; i++) {
    const check = await cdp('Runtime.evaluate', {
      expression: "({ready:document.title==='PharmVR Student'&&!!document.querySelector('flutter-view'),width:innerWidth})",
      returnByValue: true,
    });
    if (check.result?.value?.ready && check.result.value.width === width) {
      await delay(750);
      return;
    }
    await delay(100);
  }
  throw new Error(`Flutter did not render at ${width}px`);
}
async function click(x, y) {
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await delay(450);
}

try {
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Network.enable');
  for (const [name, route, scenario, width] of cases) {
    await cdp('Emulation.setDeviceMetricsOverride', {
      width, height: 900, deviceScaleFactor: 1, mobile: width < 600,
    });
    await cdp('Page.navigate', { url: `${origin}/?qa_scenario=${scenario}#${route}` });
    await ready(width);
    if (name === 'mobile-drawer') await click(43, 78);
    const shot = await cdp('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: false, fromSurface: true,
    });
    writeFileSync(join(output, `${name}-${width}.png`), Buffer.from(shot.data, 'base64'));
    process.stdout.write(`${name} ${width} ${scenario}\n`);
  }
  process.stdout.write(`Official API requests observed: ${officialApiRequests}\n`);
  if (officialApiRequests !== 0) throw new Error('QA preview reached an official API');
} finally {
  socket.close();
}
