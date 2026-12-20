// Saves one tester report into the D1 database.
export async function onRequestPost({ request, env, waitUntil }) {
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: "bad json" }, 400); }
  const msg = String(d.message || "").trim().slice(0, 4000);
  if (!msg) return json({ ok: false, error: "empty" }, 400);
  const cut = (v, n) => String(v || "").slice(0, n);
  // Spam guard: at most 5 reports per person per 10 minutes, 100 per day site-wide.
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const mine = await env.DB.prepare("SELECT COUNT(*) AS n FROM feedback WHERE ip = ? AND created_at > datetime('now','-10 minutes')").bind(ip).first();
  const today = await env.DB.prepare("SELECT COUNT(*) AS n FROM feedback WHERE created_at > datetime('now','-1 day')").first();
  if ((mine && mine.n >= 5) || (today && today.n >= 100)) return json({ ok: false, error: "slow down" }, 429);
  await env.DB.prepare(
    "INSERT INTO feedback (game, page, kind, message, name, device, screen, extra, ip) VALUES (?,?,?,?,?,?,?,?,?)"
  ).bind(
    cut(d.game, 40), cut(d.page, 200), cut(d.kind, 20), msg, cut(d.name, 60),
    cut(request.headers.get("User-Agent"), 300), cut(d.screen, 40), cut(d.extra, 500), ip
  ).run();
  // Email the report to Andrew through the flowstate-mailer Worker.
  if (env.MAILER) {
    const ua = request.headers.get("User-Agent") || "";
    const device = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : "Other";
    const mail = env.MAILER.fetch("https://mailer/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game: cut(d.game, 40), kind: cut(d.kind, 20), name: cut(d.name, 60), message: msg, device, screen: cut(d.screen, 40), page: cut(d.page, 200) })
    }).catch(() => {});
    waitUntil(mail);
  }
  return json({ ok: true });
}

function json(o, status = 200) {
  return new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
}
