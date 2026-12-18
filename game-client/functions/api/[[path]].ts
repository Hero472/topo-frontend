// The fields of the Pages Functions context this proxy reads. Note: Pages puts the
// catch-all segments in `context.params.path`, so `path` here is always undefined and
// every request goes to /api/ — kept as is; see the PR that may delete this file.
interface ProxyContext {
  path?: string[];
  request: Request;
}

export async function onRequest(context: ProxyContext) {
  const { path, request } = context;
  
  // Reconstruct the path (e.g., ["games"] becomes "games")
  const pathString = path ? path.join('/') : '';
  const backendUrl = `https://topo-backend.fly.dev/api/${pathString}`;

  // Clone headers but remove host/origin to avoid confusing the backend
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("origin");
  headers.delete("referer");

  try {
    const response = await fetch(backendUrl, {
      method: request.method,
      headers: headers,
      body: request.body, 
    });
    return response;
  } catch (error) {
    console.error("Proxy error:", error);
    return new Response("Backend unavailable", { status: 502 });
  }
}