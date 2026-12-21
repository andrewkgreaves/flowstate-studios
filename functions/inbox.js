// Andrew's feedback inbox: /inbox?admin=KEY (only the key's SHA-256 is stored here; remembers the key in a cookie after the first visit).
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function cookie(req, n) {
  const m = (req.headers.get("Cookie") || "").match(new RegExp("(?:^|;\\s*)" + n + "=([^;]+)"));
  return m ? decodeURIComponent(m[1]) : null;
}

function device(ua) {
  ua = ua || "";
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return "Android";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows";
  return "Other";
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const given = url.searchParams.get("admin");
  const good = async (k) => {
    if (!k || !env.ADMIN_KEY_SHA256) return false;
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("") === env.ADMIN_KEY_SHA256;
  };
  const byLink = await good(given);
  const ok = byLink || await good(cookie(request, "fss_admin"));
  if (!ok) return new Response("Not found", { status: 404 });
  const headers = { "Content-Type": "text/html; charset=utf-8" };
  if (byLink) {
    headers["Set-Cookie"] = `fss_admin=${given}; Max-Age=31536000; Path=/inbox; Secure; HttpOnly; SameSite=Lax`;
  }
  const game = url.searchParams.get("game");
  const q = game
    ? env.DB.prepare("SELECT * FROM feedback WHERE game=? ORDER BY id DESC LIMIT 500").bind(game)
    : env.DB.prepare("SELECT * FROM feedback ORDER BY id DESC LIMIT 500");
  const { results } = await q.all();
  const rows = results.map((r) => `
    <div class="card ${esc(r.kind)}">
      <div class="top"><span class="tag">${esc(r.game)}</span><span class="tag k">${esc(r.kind)}</span>
      <span class="who">${esc(r.name || "anonymous")}</span><span class="when">${esc(r.created_at)} UTC</span></div>
      <div class="msg">${esc(r.message)}</div>
      <div class="meta">${esc(device(r.device))} · ${esc(r.screen)} · ${esc(r.page)}${r.extra ? " · " + esc(r.extra) : ""}</div>
    </div>`).join("") || `<p class="none">No reports yet.</p>`;
  return new Response(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Tester Feedback</title><style>
body{margin:0;background:#05050a;color:#d8e6ff;font:15px/1.45 system-ui,sans-serif;padding:16px}
h1{font:700 20px ui-monospace,Menlo,monospace;letter-spacing:.1em;color:#fff;text-shadow:0 0 10px #0ff;margin:4px 0 12px}
nav a{color:#0ff;margin-right:14px;text-decoration:none;font-family:ui-monospace,Menlo,monospace;font-size:13px}
.card{border:1px solid #1d2a44;border-left:3px solid #0ff;background:#0b0f1c;border-radius:8px;padding:12px;margin:10px 0}
.card.bug{border-left-color:#ff2a6d}.card.idea{border-left-color:#fcee0a}
.top{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px}
.tag{background:#13213a;color:#7ff;padding:2px 8px;border-radius:99px;font-family:ui-monospace,monospace}
.tag.k{color:#fcee0a}.who{font-weight:600}.when{color:#6a7a99;margin-left:auto}
.msg{white-space:pre-wrap;margin:8px 0}.meta{color:#6a7a99;font-size:12px}.none{color:#6a7a99}
</style></head><body><h1>TESTER FEEDBACK</h1>
<nav><a href="/inbox">All</a><a href="/inbox?game=nightshift">Night Shift</a><a href="/inbox?game=oncall">On Call</a></nav>
${rows}</body></html>`, { headers });
}
