export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("method", { status: 405, headers: cors });

    let data;
    try { data = await request.json(); }
    catch { return new Response("bad json", { status: 400, headers: cors }); }

    const text = String(data.text || "").trim().slice(0, 800);
    if (text.length < 5) return new Response("short", { status: 400, headers: cors });

    const title = `[observer] ${text.slice(0, 48)}`;
    const body =
      "Aporte del observador AN/01:\n\n```\n" + text + "\n```\n\n" +
      `ts: ${new Date().toISOString()}`;

    const r = await fetch(`https://api.github.com/repos/${env.GH_REPO}/issues`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.GH_TOKEN}`,
        "Accept": "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, body, labels: ["observer"] }),
    });

    return new Response(JSON.stringify({ ok: r.ok, status: r.status }), {
      status: r.ok ? 200 : 502,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
};
