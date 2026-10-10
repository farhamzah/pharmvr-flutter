// Browser evidence for the ordinary Student Web build against disposable QA.
// Credentials arrive on stdin from Get-QACredential.ps1 and stay in memory.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const origin = 'http://127.0.0.1:5273';
const debugPort = '9234';
const output = fileURLToPath(new URL('./screenshots/client-qa-004b1/', import.meta.url));
mkdirSync(output, { recursive: true });
const phase = process.argv[2] ?? 'inspect';
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const targets = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) => r.json());
const target = targets.find((item) => item.type === 'page' && item.url.startsWith(origin));
if (!target) throw new Error('Ordinary Student Web Chrome target unavailable');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});
let id = 0;
const pending = new Map();
const requests = new Map();
const events = [];
const errors = [];
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Network.requestWillBeSent') {
    const request = message.params.request;
    if (request.url.startsWith('http://127.0.0.1:8000/api/v1/')) {
      const url = new URL(request.url);
      const record = { method: request.method, path: url.pathname, status: null };
      requests.set(message.params.requestId, record);
      events.push(record);
    }
  }
  if (message.method === 'Network.responseReceived') {
    const record = requests.get(message.params.requestId);
    if (record) record.status = message.params.response.status;
  }
  if (message.method === 'Network.loadingFailed') {
    const record = requests.get(message.params.requestId);
    if (record) record.error = message.params.errorText;
  }
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    errors.push('Console error (redacted)');
  }
  const task = pending.get(message.id);
  if (!task) return;
  pending.delete(message.id);
  if (message.error) task.reject(new Error(message.error.message));
  else task.resolve(message.result);
});
function cdp(method, params = {}) {
  const current = ++id;
  return new Promise((resolve, reject) => {
    pending.set(current, { resolve, reject });
    socket.send(JSON.stringify({ id: current, method, params }));
  });
}
async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', { expression, returnByValue: true });
  return result.result?.value;
}
async function click(x, y) {
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}
async function shot(name, width = 1440, height = 900) {
  await cdp('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile: width < 600,
  });
  await delay(3000);
  const image = await cdp('Page.captureScreenshot', { format: 'png', fromSurface: true });
  writeFileSync(join(output, `${name}-${width}.png`), Buffer.from(image.data, 'base64'));
  const state = await evaluate('({title:document.title,path:location.hash,inputs:document.querySelectorAll("input").length})');
  process.stdout.write(`${name}: ${JSON.stringify(state)}\n`);
}
async function navigate(name, route, width = 1440) {
  await cdp('Page.navigate', { url: `${origin}/#${route}` });
  await shot(name, width);
}
async function back(name, width = 1440) {
  await cdp('Runtime.evaluate', { expression: 'history.back()' });
  await shot(name, width);
}
try {
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Network.enable');
  if (phase === 'inspect') {
    await navigate('login-before', '/dashboard');
  } else if (phase === 'settled') {
    await delay(7000);
    await shot('journey-after-refresh-settled');
  } else if (phase === 'logout') {
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp('Page.navigate', { url: `${origin}/#/profile` });
    await delay(3200);
    await click(363, 544);
    await shot('final-logout');
  } else if (phase === 'login') {
    const raw = await new Promise((resolve) => {
      let data = '';
      process.stdin.setEncoding('utf8');
      process.stdin.on('data', (chunk) => { data += chunk; });
      process.stdin.on('end', () => resolve(data));
    });
    const credential = JSON.parse(raw);
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp('Page.navigate', { url: `${origin}/#/dashboard` });
    await delay(2200);
    await click(1085, 442);
    await cdp('Input.insertText', { text: credential.username });
    await click(1085, 513);
    await cdp('Input.insertText', { text: credential.password });
    credential.username = '';
    credential.password = '';
    await click(1085, 589);
    await delay(3500);
    await shot('dashboard-after-login');
    await cdp('Page.navigate', { url: `${origin}/#/journey` });
    await delay(2200);
    await shot('journey-before-refresh');
    await cdp('Page.reload');
    await shot('journey-after-deliberate-refresh');
  } else if (phase === 'assessment') {
    await navigate('assessment-list', '/assessments');
    await click(737, 317);
    await shot('pretest-intro-from-list');
    await back('assessment-list-after-back');
    await click(879, 317);
    await shot('posttest-intro-from-list');
    await cdp('Page.reload');
    await shot('posttest-intro-after-refresh');
    await back('assessment-list-after-posttest-back');
    for (const [name, route, width] of [
      ['assessment-list-1280', '/assessments', 1280],
      ['assessment-list-1024', '/assessments', 1024],
      ['assessment-list-tablet', '/assessments', 768],
      ['pretest-intro-mobile', '/assessments/hygiene/pre', 390],
      ['posttest-intro-mobile', '/assessments/hygiene/post', 390],
    ]) await navigate(name, route, width);
  } else if (phase === 'journey') {
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp('Page.navigate', { url: `${origin}/#/journey` });
    await delay(12000);
    await shot('learning-journey-settled');
    await click(1333, 245);
    await shot('hygiene-module-from-journey-settled');
    await click(365, 397);
    await shot('pretest-intro-from-journey-settled');
    await back('hygiene-module-after-journey-back');
  } else if (phase === 'routes') {
    for (const [name, route, width] of [
      ['dashboard', '/dashboard', 1440],
      ['learn', '/learn', 1440],
      ['journey', '/journey', 1440],
      ['module-hygiene', '/module/hygiene', 1440],
      ['assessments', '/assessments', 1440],
      ['assessment-intro', '/assessments/hygiene/pre', 1440],
      ['progress', '/progress', 1440],
      ['knowledge', '/knowledge', 1440],
      ['profile', '/profile', 1440],
      ['simulation', '/simulation/hygiene', 1440],
      ['dashboard-desktop', '/dashboard', 1280],
      ['journey-compact', '/journey', 1024],
      ['journey-tablet', '/journey', 768],
      ['dashboard-mobile', '/dashboard', 390],
    ]) await navigate(name, route, width);
    await click(43, 48);
    await shot('mobile-drawer', 390);
  } else if (phase === 'session') {
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp('Page.navigate', { url: `${origin}/#/profile` });
    await delay(3200);
    await click(363, 544);
    await shot('after-logout');
    await cdp('Page.navigate', { url: `${origin}/#/assessments/hygiene/post` });
    await cdp('Page.reload');
    await shot('protected-assessment-after-logout');
  } else {
    throw new Error(`Unknown phase ${phase}`);
  }
  const summarized = events.map((item) => ({...item}));
  writeFileSync(join(output, `requests-${phase}.json`), JSON.stringify({events:summarized,consoleErrors:errors}, null, 2));
  process.stdout.write(`API requests: ${summarized.length}; network failures: ${summarized.filter((x) => x.error).length}; console errors: ${errors.length}\n`);
} finally {
  socket.close();
}
