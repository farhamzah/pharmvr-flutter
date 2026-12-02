/** Pure allowlist for the isolated QA page: local static reads, never API transport. */
export function qaAllowsRequest(rawUrl: string, method: string, origin: string): boolean {
  let url: URL;
  try { url = new URL(rawUrl, origin); } catch { return false; }
  const path = url.pathname.toLowerCase();
  if (method.toUpperCase() !== 'GET' || url.origin !== origin) return false;
  // GLTFLoader reads embedded images through browser-owned local object URLs.
  // A blob GET is an in-memory read, never an HTTP/backend request.
  if (url.protocol === 'blob:') return new RegExp('^' + origin.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
    + '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$','i').test(url.pathname);
  return /^\/(src|node_modules|@vite|@id|@fs|qa|assets|public)\//.test(path)
    || path === '/favicon.ico';
}
