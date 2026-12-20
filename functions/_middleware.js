// Private-link gate for Flowstate Studios.
// A tester opens any page once with ?k=PLAY_KEY. That sets a long-lived cookie,
// so after that the site just works on that device. Without it, a "coming soon" page shows.

const COOKIE = "fss_pass";
const ONE_YEAR = 60 * 60 * 24 * 365;

function getCookie(req, name) {
  const c = req.headers.get("Cookie") || "";
  const m = c.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[1]) : null;
}

const LOCKED = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Flowstate Studios</title>
<style>
html,body{margin:0;height:100%;background:#000;color:#cfe;font-family:ui-monospace,Menlo,Consolas,monospace}
body{display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden}
.g{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 120%,rgba(255,0,170,.25),transparent 60%),radial-gradient(ellipse at 50% -20%,rgba(0,240,255,.18),transparent 55%)}
.s{position:fixed;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px);pointer-events:none}
h1{position:relative;font-size:clamp(28px,7vw,64px);letter-spacing:.12em;margin:0;color:#fff;text-shadow:0 0 8px #0ff,0 0 24px #0ff,0 0 48px #f0a}
p{position:relative;color:#8af;letter-spacing:.25em;font-size:12px;margin-top:18px}
</style></head><body><div class="g"></div><div class="s"></div>
<div><h1>FLOWSTATE<br>STUDIOS</h1><p>SIGNAL ENCRYPTED // COMING SOON</p></div></body></html>`;

export async function onRequest(ctx) {
  const { request, env, next } = ctx;
  const url = new URL(request.url);
  const key = env.PLAY_KEY;

  // Unlock link: ?k=KEY sets the pass cookie, then redirects to the clean address.
  const k = url.searchParams.get("k");
  if (k && key && k === key) {
    url.searchParams.delete("k");
    return new Response(null, {
      status: 302,
      headers: {
        Location: url.pathname + (url.search || ""),
        "Set-Cookie": `${COOKIE}=${encodeURIComponent(key)}; Max-Age=${ONE_YEAR}; Path=/; Secure; HttpOnly; SameSite=Lax`,
      },
    });
  }

  // Feedback inbox for Andrew uses its own admin key.
  if (url.pathname.startsWith("/inbox")) return next();

  if (url.pathname === "/robots.txt") return next();

  if (getCookie(request, COOKIE) === key) return next();

  return new Response(LOCKED, {
    status: 403,
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
