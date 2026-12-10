/**
 * Cloudflare Worker: https://admin.pharmvr.cloud/*  ->  KodyHost Cloud Autoscale (Cloud Run URL)
 *
 * KodyHost Cloud Autoscale serves the app on a *.run.app URL and has no custom
 * domain option, so this Worker keeps admin.pharmvr.cloud (used by the Flutter
 * app, WebXR and admin) pointing at it.
 *
 * Setup (Cloudflare dashboard > Workers & Pages > Create Worker):
 *   1. Paste this file.
 *   2. Settings > Variables: ORIGIN_URL = the "App URL" from the KodyHost panel,
 *      e.g. https://kh-as-123-abcdefg-as.a.run.app
 *   3. Settings > Domains & Routes: add route  admin.pharmvr.cloud/*  (zone pharmvr.cloud).
 *   The DNS record for admin.pharmvr.cloud must stay proxied (orange cloud).
 */
export default {
  async fetch(request, env) {
    if (!env.ORIGIN_URL) {
      return new Response("ORIGIN_URL is not configured", { status: 500 });
    }

    const origin = new URL(env.ORIGIN_URL);
    const incoming = new URL(request.url);
    const publicHost = incoming.host;

    const target = new URL(incoming.pathname + incoming.search, origin);

    const headers = new Headers(request.headers);
    headers.set("X-Forwarded-Host", publicHost);
    headers.set("X-Forwarded-Proto", "https");
    const clientIp = request.headers.get("CF-Connecting-IP");
    if (clientIp) headers.set("X-Forwarded-For", clientIp);

    const hasBody = !["GET", "HEAD"].includes(request.method);
    const response = await fetch(target.toString(), {
      method: request.method,
      headers,
      body: hasBody ? request.body : undefined,
      redirect: "manual",
    });

    // Keep redirects on the public domain.
    const location = response.headers.get("Location");
    if (location && location.includes(origin.host)) {
      const patched = new Response(response.body, response);
      patched.headers.set("Location", location.split(origin.host).join(publicHost));
      return patched;
    }

    return response;
  },
};
