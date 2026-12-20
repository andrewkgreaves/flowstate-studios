// Saves one tester report into the D1 database.
export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: "bad json" }, 400); }
  const msg = String(d.message || "").trim().slice(0, 4000);
  if (!msg) return json({ ok: false, error: "empty" }, 400);
  const cut = (v, n) => String(v || "").slice(0, n);
  await env.DB.prepare(
    "INSERT INTO feedback (game, page, kind, message, name, device, screen, extra) VALUES (?,?,?,?,?,?,?,?)"
  ).bind(
    cut(d.game, 40), cut(d.page, 200), cut(d.kind, 20), msg, cut(d.name, 60),
    cut(request.headers.get("User-Agent"), 300), cut(d.screen, 40), cut(d.extra, 500)
  ).run();
  return json({ ok: true });
}

function json(o, status = 200) {
  return new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
}
