// Flowstate Studios tester feedback button. Added to every game page.
(function () {
  if (window.__fsFeedback) return; window.__fsFeedback = 1;
  var game = location.pathname.indexOf("/oncall") === 0 ? "oncall" : location.pathname.indexOf("/nightshift") === 0 ? "nightshift" : "site";
  var css = document.createElement("style");
  css.textContent =
    "#fsTab{position:fixed;top:0;left:50%;transform:translateX(-50%);z-index:2147483646;font:700 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.18em;color:#0ff;background:rgba(0,0,0,.55);border:1px solid rgba(0,255,255,.45);border-top:0;border-radius:0 0 8px 8px;padding:6px 12px 5px;opacity:.55;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none}" +
    "#fsTab:hover{opacity:1}" +
    "#fsWrap{position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}" +
    "#fsBox{width:min(440px,100%);max-height:100%;overflow:auto;background:#07070d;border:1px solid #0ff;box-shadow:0 0 24px rgba(0,255,255,.35),inset 0 0 30px rgba(255,0,170,.08);border-radius:10px;padding:14px;box-sizing:border-box;color:#d8e6ff;font:14px/1.4 system-ui,sans-serif}" +
    "#fsBox h3{margin:0 0 10px;font:700 14px ui-monospace,Menlo,monospace;letter-spacing:.16em;color:#fff;text-shadow:0 0 8px #0ff}" +
    "#fsBox input,#fsBox textarea{width:100%;box-sizing:border-box;background:#0d1220;color:#fff;border:1px solid #23314f;border-radius:6px;padding:9px;font:15px system-ui,sans-serif;margin-bottom:8px}" +
    "#fsBox textarea{height:110px;resize:vertical}" +
    ".fsK{display:flex;gap:6px;margin-bottom:8px}.fsK button{flex:1;background:#0d1220;color:#9ab;border:1px solid #23314f;border-radius:6px;padding:8px 4px;font:700 12px ui-monospace,monospace;letter-spacing:.08em}" +
    ".fsK button.on[data-k=bug]{border-color:#ff2a6d;color:#ff2a6d}.fsK button.on[data-k=idea]{border-color:#fcee0a;color:#fcee0a}.fsK button.on[data-k=other]{border-color:#0ff;color:#0ff}" +
    ".fsRow{display:flex;gap:8px;align-items:center}.fsRow button{border-radius:6px;padding:10px 14px;font:700 13px ui-monospace,monospace;letter-spacing:.1em;border:1px solid}" +
    "#fsSend{flex:1;background:#ff2a6d;border-color:#ff2a6d;color:#000}#fsClose{background:transparent;border-color:#334;color:#9ab}#fsHome{background:transparent;border-color:#334;color:#0ff;text-decoration:none;padding:10px 12px;border-radius:6px;font:700 12px ui-monospace,monospace;border:1px solid #334}" +
    "#fsMsg{font:12px ui-monospace,monospace;color:#fcee0a;min-height:16px;margin-top:8px}";
  document.head.appendChild(css);

  var tab = document.createElement("div");
  tab.id = "fsTab"; tab.textContent = "FEEDBACK";
  var wrap = document.createElement("div");
  wrap.id = "fsWrap";
  wrap.innerHTML =
    '<div id="fsBox"><h3>REPORT TO FLOWSTATE</h3>' +
    '<div class="fsK"><button data-k="bug" class="on">BUG</button><button data-k="idea">IDEA</button><button data-k="other">OTHER</button></div>' +
    '<textarea id="fsText" placeholder="What happened? What were you doing right before it?"></textarea>' +
    '<input id="fsName" placeholder="Your name (so Andrew knows who sent it)" autocomplete="name">' +
    '<div class="fsRow"><button id="fsSend">SEND</button><button id="fsClose">CLOSE</button><a id="fsHome" href="/">GAMES</a></div>' +
    '<div id="fsMsg"></div></div>';

  function mount() { document.body.appendChild(tab); document.body.appendChild(wrap); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);

  var kind = "bug";
  function $(id) { return wrap.querySelector("#" + id); }
  try { var saved = localStorage.getItem("fss_name"); if (saved) $("fsName").value = saved; } catch (e) {}

  // Keep taps and typing inside the form away from the game's controls.
  ["keydown", "keyup", "keypress", "touchstart", "touchmove", "touchend", "pointerdown", "pointermove", "pointerup", "mousedown", "mouseup", "click", "wheel"].forEach(function (t) {
    [wrap, tab].forEach(function (el) { el.addEventListener(t, function (e) { e.stopPropagation(); }, false); });
  });

  function open() {
    wrap.style.display = "flex"; $("fsMsg").textContent = "";
    try { document.querySelectorAll("audio,video").forEach(function (a) { if (!a.paused) { a.dataset.fsWas = "1"; a.pause(); } }); } catch (e) {}
    setTimeout(function () { $("fsText").focus(); }, 50);
  }
  function close() {
    wrap.style.display = "none";
    try { document.querySelectorAll("audio,video").forEach(function (a) { if (a.dataset.fsWas) { delete a.dataset.fsWas; a.play().catch(function () {}); } }); } catch (e) {}
  }
  tab.addEventListener("click", open);
  $("fsClose").addEventListener("click", close);
  wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
  wrap.querySelectorAll(".fsK button").forEach(function (b) {
    b.addEventListener("click", function () {
      wrap.querySelectorAll(".fsK button").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on"); kind = b.dataset.k;
    });
  });
  $("fsSend").addEventListener("click", function () {
    var text = $("fsText").value.trim();
    if (!text) { $("fsMsg").textContent = "Type a quick note first."; return; }
    var name = $("fsName").value.trim();
    try { localStorage.setItem("fss_name", name); } catch (e) {}
    $("fsSend").disabled = true; $("fsMsg").textContent = "Sending...";
    fetch("/api/feedback", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game: game, page: location.pathname + location.hash, kind: kind, message: text, name: name,
        screen: innerWidth + "x" + innerHeight + (innerWidth > innerHeight ? " landscape" : " portrait") })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw 0;
      $("fsText").value = ""; $("fsMsg").textContent = "Sent. Thank you!";
      setTimeout(close, 900);
    }).catch(function () { $("fsMsg").textContent = "Didn't go through. Try again in a sec."; })
      .finally(function () { $("fsSend").disabled = false; });
  });
})();
