import { isLiveWebglQa } from './liveWebglQaMode';
import { qaAllowsRequest } from './qaRequestPolicy';

export function installLiveWebglQaNetworkFence(): void {
  if (!isLiveWebglQa()) throw new Error('QA network fence requires exact dev-only entry activation');
  const origin = window.location.origin;
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET');
    if (!qaAllowsRequest(url, method, origin)) return Promise.reject(new Error('LIVE_WEBGL_QA_FIXTURE: backend request blocked'));
    return originalFetch(input, init);
  };
  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method: string, url: string | URL,
    async?: boolean, username?: string | null, password?: string | null) {
    if (!qaAllowsRequest(String(url), method, origin)) throw new Error('LIVE_WEBGL_QA_FIXTURE: XHR blocked');
    return originalOpen.call(this, method, String(url), async ?? true, username ?? undefined, password ?? undefined);
  };
  navigator.sendBeacon = () => false;
}
