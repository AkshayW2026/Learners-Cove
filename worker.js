// Learners Cove: serves the website and runs the visitor counter.
//   GET  /api/visits  -> current total
//   POST /api/visits  -> adds one, returns the new total
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/visits") {
      const headers = { "Cache-Control": "no-store" };
      if (!env.VISITS) return Response.json({ error: "storage not connected" }, { status: 503, headers });
      let count = parseInt((await env.VISITS.get("total")) || "0", 10);
      if (request.method === "POST") {
        count += 1;
        await env.VISITS.put("total", String(count));
      }
      return Response.json({ count }, { headers });
    }
    return env.ASSETS.fetch(request);
  },
};
