import { afterEach, expect, test, vi } from "vitest";
import worker from "./worker";

const SECRET = "s".repeat(32);
const assets = { fetch: async () => new Response("page") };

/** Sends a request through the worker and returns what the backend would get. */
async function proxied(headers: Record<string, string>, secret?: string, path = "/api/rooms?a=1"): Promise<Request> {
  const backend = vi.fn<(request: Request) => Promise<Response>>(async () => new Response("{}"));
  vi.stubGlobal("fetch", backend);
  const env = secret === undefined ? { ASSETS: assets } : { ASSETS: assets, PROXY_SECRET: secret };
  await worker.fetch(new Request(`https://playtopo.cl${path}`, { headers }), env);
  return backend.mock.calls[0]![0];
}

afterEach(() => vi.unstubAllGlobals());

test("the backend gets the player's IP next to the secret", async () => {
  const request = await proxied({ "CF-Connecting-IP": "203.0.113.7", Authorization: "Bearer t" }, SECRET);
  expect(request.url).toBe("https://topo.fly.dev/api/rooms?a=1");
  expect(request.headers.get("X-Topo-Client-IP")).toBe("203.0.113.7");
  expect(request.headers.get("X-Topo-Proxy-Secret")).toBe(SECRET);
  expect(request.headers.get("Authorization")).toBe("Bearer t");
});

test("the server's health comes from the backend, not the page", async () => {
  const request = await proxied({}, undefined, "/health");
  expect(request.url).toBe("https://topo.fly.dev/health");
});

test("a client can't choose its own IP", async () => {
  const forged = { "X-Topo-Client-IP": "9.9.9.9", "X-Topo-Proxy-Secret": "guess" };
  const request = await proxied({ ...forged, "CF-Connecting-IP": "203.0.113.7" }, SECRET);
  expect(request.headers.get("X-Topo-Client-IP")).toBe("203.0.113.7");

  const unset = await proxied({ ...forged, "CF-Connecting-IP": "203.0.113.7" });
  expect(unset.headers.has("X-Topo-Client-IP")).toBe(false);
  expect(unset.headers.has("X-Topo-Proxy-Secret")).toBe(false);
});

test("a redirect from the backend reaches the browser with its cookies, and is not followed", async () => {
  const answer = new Response(null, { status: 302, headers: { Location: "/profile#status=logged_in" } });
  answer.headers.append("Set-Cookie", "session=a; HttpOnly; Path=/");
  answer.headers.append("Set-Cookie", "provider_login=; Max-Age=0; Path=/");
  const backend = vi.fn<(request: Request) => Promise<Response>>(async () => answer);
  vi.stubGlobal("fetch", backend);

  const url = "https://playtopo.cl/api/auth/providers/google/callback?code=c&state=s";
  const response = await worker.fetch(new Request(url, { headers: { Cookie: "provider_login=b" } }), { ASSETS: assets });

  const request = backend.mock.calls[0]![0];
  expect(request.url).toBe("https://topo.fly.dev/api/auth/providers/google/callback?code=c&state=s");
  expect(request.redirect).toBe("manual");
  expect(request.headers.get("Cookie")).toBe("provider_login=b");
  expect(response.status).toBe(302);
  expect(response.headers.get("Location")).toBe("/profile#status=logged_in");
  expect(response.headers.getSetCookie()).toEqual([
    "session=a; HttpOnly; Path=/",
    "provider_login=; Max-Age=0; Path=/",
  ]);
});
