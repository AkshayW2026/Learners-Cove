// Learners Cove: serves the website and runs the visitor counter.
//   GET  /api/visits  -> current total
//   POST /api/visits  -> adds one (with a daily limit per network), returns the new total
// Anything that is not a file on the site gets 404.html (see "not_found_handling" in wrangler.jsonc).

const DAILY_LIMIT_PER_NETWORK = 40; // most visits one internet address can add in a day (a whole school can share one address)

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/visits") {
      const headers = { "Cache-Control": "no-store" };
      if (request.method !== "GET" && request.method !== "POST") {
        return new Response(null, { status: 405, headers: { Allow: "GET, POST" } });
      }
      if (!env.VISITS) return Response.json({ error: "storage not connected" }, { status: 503, headers });
      let count = parseInt((await env.VISITS.get("total")) || "0", 10);
      if (request.method === "POST" && (await mayCount(request, url, env))) {
        count += 1;
        await env.VISITS.put("total", String(count));
      }
      return Response.json({ count }, { headers });
    }
    return env.ASSETS.fetch(request);
  },
};

// Spam protection for the counter: only our own pages may add to it, and each
// internet address can add at most DAILY_LIMIT_PER_NETWORK visits a day.
// The address is never stored: only a one-way scrambled code, deleted after a day.
async function mayCount(request, url, env) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return false;
  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip) return false;
  const day = new Date().toISOString().slice(0, 10);
  const bytes = new TextEncoder().encode(`${ip}|${day}|learners-cove`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const code = [...new Uint8Array(digest)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
  const key = `seen:${code}`;
  const seen = parseInt((await env.VISITS.get(key)) || "0", 10);
  if (seen >= DAILY_LIMIT_PER_NETWORK) return false;
  await env.VISITS.put(key, String(seen + 1), { expirationTtl: 90000 });
  return true;
}
