
interface CloudflareFetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

interface Env {
  ASSETS: CloudflareFetcher;
  /** Shared with the backend, which then trusts the player IP sent next to it. Set with `wrangler secret put`. */
  PROXY_SECRET?: string;
}

const PLAYER_IP = "X-Topo-Client-IP";
const PROXY_SECRET = "X-Topo-Proxy-Secret";

/**
 * The request's headers plus the player's own IP, for the backend's limits per IP; without
 * it, the backend would only see Cloudflare's. Whatever a client sends as these two is dropped.
 */
function backendHeaders(request: Request, env: Env): Headers {
  const headers = new Headers(request.headers);
  headers.delete(PLAYER_IP);
  headers.delete(PROXY_SECRET);

  const secret = env.PROXY_SECRET?.trim();
  const ip = request.headers.get("CF-Connecting-IP"); // Set by Cloudflare; a client can't.
  if (secret && ip) {
    headers.set(PLAYER_IP, ip);
    headers.set(PROXY_SECRET, secret);
  }
  return headers;
}

export default {
  // Removed ctx: ExecutionContext since it's not used in this file
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Proxy /api/*, /ws/* and /health to the Fly.io backend
    if (url.pathname === "/health" || url.pathname.startsWith("/api/") || url.pathname.startsWith("/ws/")) {
      const backendUrl = `https://topo.fly.dev${url.pathname}${url.search}`;
      const headers = backendHeaders(request, env);

      // Handle WebSocket upgrade requests
      if (request.headers.get("Upgrade")?.toLowerCase() === "websocket") {
        const proxyReq = new Request(backendUrl, request);
        return fetch(new Request(proxyReq, { headers }));
      }

      // Regular HTTP request proxying
      const proxyRequest = new Request(backendUrl, {
        method: request.method,
        headers,
        body: request.method !== "GET" && request.method !== "HEAD" ? request.body : undefined,
        redirect: "manual",
      });

      const response = await fetch(proxyRequest);

      // Clone headers to add CORS
      const newHeaders = new Headers(response.headers);
      newHeaders.set("Access-Control-Allow-Origin", url.origin);

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    }

    // For all other requests, serve static assets
    return env.ASSETS.fetch(request);
  },
};