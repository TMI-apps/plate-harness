# Owner board page

The page [`owner-board.md`](owner-board.md) § Steps 1 publishes once. Open this file only to copy the page below into `<scratchpad>/owner-board/index.html`; a shell copy keeps it out of context (`awk '/^```html/{f=1;next}/^```$/{f=0}f' <this file> > index.html`). Copy as-is; the page fills itself from the database and carries the `TBPick` script it injects into visual decisions.

```html
<title>Owner board</title>
<style>
:root{--bg:#f7f7f5;--card:#fff;--text:#1d1d1b;--muted:#6b6b66;--line:#e3e2dc;--ok:#1f7a3f;--fail:#b3261e;--accent:#2f5fd0;--chip:#efeee9;--new:#fff4d6}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#161614;--card:#1f1f1c;--text:#ecebe6;--muted:#a3a29c;--line:#34332f;--ok:#5cc184;--fail:#f08a82;--accent:#8aa9ff;--chip:#2a2a26;--new:#3a3220}}
:root[data-theme="dark"]{--bg:#161614;--card:#1f1f1c;--text:#ecebe6;--muted:#a3a29c;--line:#34332f;--ok:#5cc184;--fail:#f08a82;--accent:#8aa9ff;--chip:#2a2a26;--new:#3a3220}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:760px;margin:0 auto;padding:20px 16px 48px}
h1{font-size:22px;margin:0 0 4px}h2{font-size:17px;margin:0;overflow-wrap:anywhere}
.sub,.muted{color:var(--muted);font-size:13px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;margin:16px 0}
.card>summary{cursor:pointer;list-style:none;display:flex;gap:6px;align-items:center}.card>summary::-webkit-details-marker{display:none}
.card>summary::before{content:"▸ ";color:var(--muted)}.card[open]>summary::before{content:"▾ "}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}
.chip{background:var(--chip);border-radius:99px;padding:2px 10px;font-size:12px}
.chip.new{background:var(--new)}
.chip.rec{border:1px solid var(--accent);color:var(--accent);background:transparent}
a{color:var(--accent);overflow-wrap:anywhere}
ol{padding-left:20px;margin:12px 0}li{margin:0 0 12px}
.see{color:var(--muted)}
code{background:var(--chip);border-radius:4px;padding:1px 6px;overflow-wrap:anywhere}
button{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:8px;padding:6px 12px;min-height:40px;cursor:pointer}
button:disabled{opacity:.5;cursor:default}
button[aria-pressed="true"].ok{border-color:var(--ok);color:var(--ok)}
button[aria-pressed="true"].fail{border-color:var(--fail);color:var(--fail)}
button.primary{background:var(--accent);border-color:var(--accent);color:var(--bg)}
textarea,input{font:inherit;width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:8px;padding:6px 8px;background:var(--bg);color:var(--text)}
.msgs p{margin:6px 0}.msgs b{font-weight:600}
.banner{background:var(--chip);border-radius:8px;padding:8px 12px;margin:12px 0}
.notice{background:var(--new);border-radius:8px;padding:8px 12px;margin:12px 0;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.tabs{display:flex;gap:4px;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:1;border-bottom:1px solid var(--line)}
.tabs button{flex:1;border-radius:8px 8px 0 0}
.tabs button[aria-selected="true"]{border-color:var(--accent);color:var(--accent);font-weight:600}
.badge{display:inline-block;min-width:20px;border-radius:99px;background:var(--accent);color:var(--bg);font-size:12px;padding:0 6px;margin-left:4px}
.badge:empty{display:none}
.opts{list-style:none;padding:0}.card>p,.opts .see,.fold p{white-space:pre-line}.fold{margin:0 0 10px}.fold summary{cursor:pointer;color:var(--muted)}.opts li{margin:0 0 8px}.opt{display:block;width:100%;text-align:left;padding:10px 12px}.opt .row{margin:0 0 2px}.opt.armed{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}.opt .tap{color:var(--accent);font-weight:600}
.visual{display:block;width:100%;height:480px;border:1px solid var(--line);border-radius:10px;background:var(--bg);margin:8px 0}
select{font:inherit;min-height:40px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text)}
</style>
<main>
  <h1>Owner board</h1>
  <div class="sub" id="sub">Loading…</div>
  <div id="notice"></div>
  <div id="banner"></div>
  <div id="summary"></div>
  <nav class="tabs" role="tablist">
    <button id="tab-decisions" role="tab">Decisions<span class="badge" id="badge-decisions"></span></button>
    <button id="tab-tests" role="tab">Tests<span class="badge" id="badge-tests"></span></button>
  </nav>
  <div id="tools" class="row"></div>
  <div id="cards"></div>
  <p class="muted" id="empty" hidden></p>
</main>
<script type="text/plain" id="pick">
// TBPick: injected into every visual decision page. The page calls
// TBPick.button(el, () => ({ choice: { key: "value", ... }, answer: "one-line summary" })); first tap arms, second sends.
(() => {
  const up = (m) => parent.postMessage(Object.assign({ tb: 1 }, m), "*");
  const size = () => up({ type: "size", h: Math.ceil(document.body.getBoundingClientRect().height) });
  const all = [];
  let armed = null, sent = false;
  const show = (b, state, text) => { b.el.dataset.state = state; b.el.textContent = text || b.label; };
  const reset = () => { armed = null; all.forEach((b) => { b.el.disabled = false; show(b, ""); }); };
  addEventListener("message", (e) => {
    const m = e.data;
    if (e.source !== parent || !m || m.tb !== 1) return;
    if (m.type === "sent") { sent = true; if (armed) show(armed, "sent", "Sent"); }
    if (m.type === "error") reset();
  });
  addEventListener("load", () => { up({ type: "ready" }); size(); new ResizeObserver(size).observe(document.body); });
  window.TBPick = {
    button(el, get) {
      const b = { el, label: el.textContent };
      all.push(b);
      el.addEventListener("click", () => {
        if (sent) return;
        if (armed !== b) { reset(); armed = b; show(b, "armed", "Tap again to send"); return; }
        all.forEach((x) => (x.el.disabled = true));
        show(b, "sending", "Sending…");
        up(Object.assign({ type: "pick" }, get()));
      });
    },
    disarm: () => { if (!sent) reset(); },
  };
})();
</script>
<script>
(() => {
  let db = null, comments = null, downloads = null, cards = [], entries = [], summary = null, loaded = false, saving = false, deferred = false;
  const armed = {}, visuals = {}, openTests = new Set();
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, kids = []) => { const n = Object.assign(document.createElement(tag), props); kids.forEach((k) => n.append(k)); return n; };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };
  const PENDING = "ob-pending", TAB = "ob-tab", SEEN = "ob-seen";
  let queued = null;
  const pend = { get: () => (queued = queued || store.get(PENDING, [])), set: (v) => { queued = v; store.set(PENDING, v); } };
  let tab = store.get(TAB, "decisions") === "tests" ? "tests" : "decisions";
  const cid = (c) => c.id || c.lap;
  const ver = (c) => cid(c) + "#" + c.round;
  const tabOf = (c) => (c.kind ? "decisions" : "tests");
  const isOpen = (c) => c.state === "ready";
  const tickKey = (c) => "ob-ticks:" + ver(c);
  const draftKey = (c) => "ob-draft:" + ver(c);
  const https = (u) => /^https:\/\//.test(u || "");
  const link = (href, text) => (https(href) ? el("a", { href, target: "_blank", rel: "noopener", textContent: text }) : "");
  const banner = (t) => $("banner").replaceChildren(t ? el("div", { className: "banner", textContent: t }) : "");
  const chatHint = (p) => "Type it in chat instead (for example: " + (p.kind === "verdict" ? "pass " : "answer for ") + p.card + ").";

  function noteBox(card, placeholder) {
    const t = el("textarea", { rows: 2, placeholder: placeholder || "Note (optional)", value: store.get(draftKey(card), "") });
    t.addEventListener("input", () => store.set(draftKey(card), t.value));
    return t;
  }

  async function sendPending(retried) {
    if (saving) return;
    const known = new Set(entries.map((e) => e.id));
    const pending = pend.get().filter((p) => !known.has(p.id));
    pend.set(pending);
    if (!pending.length) return;
    if (!db) { banner(loaded ? "Saving isn't available in this view. " + chatHint(pending[0]) : "Connecting… your answer is kept and sent in a moment."); return; }
    saving = true; render();
    try {
      for (const p of pending) await db.collection("entries").doc(p.id).set(p);
      pend.set(pend.get().filter((p) => !pending.some((q) => q.id === p.id)));
      banner("Sent. The agent picks it up on its next turn.");
    } catch (e) {
      const code = e && e.code;
      if (code === "unavailable" && !retried) { saving = false; setTimeout(() => sendPending(true), 1500 + Math.random() * 1000); return; }
      banner(code === "quota_exceeded" ? "The board is full. " + chatHint(pending[0]) : "Couldn't send. " + chatHint(pending[0]));
    }
    saving = false; render();
  }

  function ring(entry, sec) {
    if (!comments) return;
    const what = entry.kind === "verdict" ? entry.verdict.toUpperCase() : entry.kind === "answer" ? "ANSWER (" + entry.answer + (entry.choice ? " " + JSON.stringify(entry.choice) : "") + ")" : entry.kind.toUpperCase();
    const card = cards.find((c) => cid(c) === entry.card) || {};
    const text = "Owner board · " + what + " · card " + entry.card + " · lap " + entry.lap + " · " + (card.title || "") + " (round " + entry.round + ", id " + entry.id + ")" + (entry.text ? ": " + entry.text : "");
    comments.anchorFor(sec).then((anchor) => comments.sendToClaude({ anchor, text })).catch(() => {});
  }
  function queue(card, entry, sec) {
    const e = Object.assign({ id: "e-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6), at: new Date().toISOString(), card: cid(card), lap: card.lap, round: card.round }, entry);
    pend.set(pend.get().concat([e]));
    if (e.kind !== "message") store.del(draftKey(card));
    ring(e, sec); sendPending();
  }
  const twoTap = (key, label, armedLabel, cls, act) => el("button", { className: cls, disabled: saving, textContent: armed[key] ? armedLabel : label, onclick: () => { if (armed[key]) { armed[key] = null; act(); } else { Object.keys(armed).forEach((k) => k.startsWith(key.split("|")[0] + "|") && (armed[k] = null)); armed[key] = 1; render(); } } });

  function stepItem(card, i, ticks) {
    const t = ticks[i] || (ticks[i] = { result: null, note: "" });
    const persist = () => store.set(tickKey(card), ticks);
    const mark = (val, label, cls) => el("button", { className: cls, textContent: label, ariaPressed: String(t.result === val), onclick: () => { t.result = t.result === val ? null : val; persist(); render(); } });
    const s = card.steps[i];
    return el("li", {}, [el("div", { textContent: s.try }), el("div", { className: "see", textContent: "You should see: " + s.see }), el("div", { className: "row" }, [mark("ok", "✓ Works", "ok"), mark("fail", "✗ Not right", "fail")]), el("input", { placeholder: "Note (optional)", value: t.note, oninput: (e) => { t.note = e.target.value; persist(); } })]);
  }

  function verdictRow(card, ticks, box, sec) {
    const send = (v) => { const text = box.value.trim(); if (v !== "pass" && !text && !ticks.some((t) => t && t.result === "fail")) { banner("Say what should change: mark a step ✗ or write a note."); box.focus(); return; } queue(card, { kind: "verdict", verdict: v, text, results: ticks }, sec); };
    const k = ver(card) + "|";
    return el("div", { className: "row" }, [
      twoTap(k + "pass", "Pass", "Tap again to merge", "primary", () => send("pass")),
      twoTap(k + "change", "Change", "Tap again to send", "", () => send("change")),
      twoTap(k + "drop", "Drop", "Tap again to close the PR", "", () => send("drop")),
    ]);
  }

  const ordered = (opts) => (opts || []).slice().sort((a, b) => (b.recommended ? 1 : 0) - (a.recommended ? 1 : 0));
  function decisionBody(card, sec, kids) {
    if (card.context) kids.push(el("p", { textContent: card.context }));
    if (card.question) kids.push(el("p", { textContent: card.question }));
    const opts = ordered(card.options);
    const box = noteBox(card);
    const k = ver(card) + "|";
    const optBtn = (o) => el("button", { className: "opt" + (armed[k + o.label] ? " armed" : ""), disabled: saving, onclick: () => { if (armed[k + o.label]) { armed[k + o.label] = null; queue(card, { kind: "answer", answer: o.label, text: box.value.trim() }, sec); } else { Object.keys(armed).forEach((a) => a.startsWith(k) && (armed[a] = null)); armed[k + o.label] = 1; render(); } } }, [
      el("div", { className: "row" }, [el("b", { textContent: o.label }), o.recommended ? el("span", { className: "chip rec", textContent: "Recommended" }) : ""]),
      o.description ? el("div", { className: "see", textContent: o.description }) : "",
      armed[k + o.label] ? el("div", { className: "tap", textContent: "Tap again to choose this" }) : "",
    ]);
    kids.push(el("ul", { className: "opts" }, opts.map((o) => el("li", {}, [optBtn(o)]))));
    if (card.recommendation) kids.push(el("details", { className: "fold" }, [el("summary", { textContent: "Agent's recommendation" }), el("p", { textContent: card.recommendation })]));
    kids.push(box);
  }

  function jobBody(card, sec, kids) {
    if (card.why) kids.push(el("p", { textContent: card.why }));
    kids.push(el("ol", {}, (card.steps || []).map((s) => {
      const copy = s.value ? el("button", { textContent: "Copy", onclick: (e) => { try { navigator.clipboard.writeText(s.value).then(() => (e.target.textContent = "Copied"), () => {}); } catch {} } }) : "";
      return el("li", {}, [
        el("div", { textContent: s.do || "" }),
        https(s.link) ? el("div", {}, [link(s.link, s.link)]) : "",
        s.value ? el("div", { className: "row" }, [el("span", { className: "muted", textContent: "Enter:" }), el("code", { textContent: s.value }), copy]) : "",
        s.expect ? el("div", { className: "see", textContent: "You should see: " + s.expect }) : "",
      ]);
    })));
    const box = noteBox(card, "Note (optional, e.g. what went wrong)");
    kids.push(box, el("div", { className: "row" }, [twoTap(ver(card) + "|done", "Done", "Tap again: Done", "primary", () => queue(card, { kind: "done", text: box.value.trim() }, sec))]));
  }

  const validChoice = (card, ch) => !!ch && typeof ch === "object" && Object.keys(ch).length === (card.choices || []).length && (card.choices || []).every((c) => (c.values || []).includes(ch[c.key]));
  function pick(card, choice, answer, box, sec) {
    if (!validChoice(card, choice)) return "That pick doesn't match this decision's choices. Send a message on the card instead.";
    queue(card, { kind: "answer", answer: String(answer || Object.values(choice).join(", ")).slice(0, 200), choice, text: box.value.trim() }, sec);
    return "";
  }
  function fallbackRow(card, box, sec) {
    const k = ver(card) + "#fallback";
    const sels = (card.choices || []).map((c) => el("select", { ariaLabel: c.key }, (c.values || []).map((v) => el("option", { value: v, textContent: c.key + ": " + v }))));
    const send = el("button", { className: "primary", textContent: "Send pick", onclick: () => { if (!armed[k]) { armed[k] = 1; send.textContent = "Tap again to send"; return; } armed[k] = 0; const choice = {}; (card.choices || []).forEach((c, i) => (choice[c.key] = sels[i].value)); const err = pick(card, choice, "", box, sec); if (err) banner(err); } });
    return el("div", {}, [el("p", { className: "muted", textContent: "The visual didn't load here. Pick by name:" }), el("div", { className: "row" }, [...sels, send])]);
  }
  function visualCard(card) {
    const key = ver(card);
    if (visuals[key]) { visuals[key].card = card; return visuals[key]; }
    const sec = el("section", { className: "card" }), head = el("div"), tail = el("div"), box = noteBox(card);
    const frame = el("iframe", { className: "visual", title: card.title });
    frame.setAttribute("sandbox", "allow-scripts");
    const inject = "<script>" + $("pick").textContent + "<\/script>";
    const html = String(card.visual || "");
    frame.srcdoc = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + inject) : inject + html;
    const fallback = el("div", { hidden: true });
    const v = { sec, head, tail, frame, fallback, box, card, ready: false };
    setTimeout(() => { if (!v.ready) { frame.hidden = true; fallback.replaceChildren(fallbackRow(v.card, box, sec)); fallback.hidden = false; } }, 10000);
    sec.append(head, frame, fallback, box, tail);
    return (visuals[key] = v);
  }
  addEventListener("message", (e) => {
    const v = Object.values(visuals).find((x) => x.frame.contentWindow === e.source);
    const m = e.data;
    if (!v || !m || m.tb !== 1) return;
    if (m.type === "ready") v.ready = true;
    else if (m.type === "size") v.frame.style.height = Math.min(Math.max(Number(m.h) || 0, 200), 1600) + "px";
    else if (m.type === "pick") { const err = pick(v.card, m.choice, m.answer, v.box, v.sec); e.source.postMessage(err ? { tb: 1, type: "error" } : { tb: 1, type: "sent" }, "*"); if (err) banner(err); }
  });

  function cardNode(card, isNew) {
    const handled = new Set(card.handled || []);
    const mine = entries.concat(pend.get()).filter((e, i, a) => (e.card ? e.card === cid(card) : !card.kind && e.lap === card.lap) && a.findIndex((x) => x.id === e.id) === i);
    const waiting = mine.some((e) => !handled.has(e.id) && (e.kind === "message" || e.round === card.round));
    const label = waiting ? "Waiting for the agent" : card.kind === "job" ? "Your job" : card.kind ? "Needs your answer" : { ready: "Ready to test", changing: "Change in progress", merging: "Merging" }[card.state] || card.state;
    const v = card.kind && card.visual ? visualCard(card) : null;
    const isTest = !card.kind;
    const sec = v ? v.sec : el(isTest ? "details" : "section", { className: "card" });
    if (isTest) { sec.open = openTests.has(cid(card)); sec.addEventListener("toggle", () => (sec.open ? openTests.add(cid(card)) : openTests.delete(cid(card)))); }
    const open = isOpen(card) && !waiting;
    const headRow = el("div", { className: "row" }, [el("h2", { textContent: card.title }), el("span", { className: "chip", textContent: label }), isNew ? el("span", { className: "chip new", textContent: "New" }) : ""]);
    const kids = [isTest ? el("summary", {}, [headRow]) : headRow];
    if (v) {
      if (card.context) kids.push(el("p", { textContent: card.context }));
      v.frame.style.display = v.box.style.display = v.fallback.style.display = open ? "" : "none";
    } else if (card.kind === "job") { if (open) jobBody(card, sec, kids); else if (card.why) kids.push(el("p", { textContent: card.why })); }
    else if (card.kind) { if (open) decisionBody(card, sec, kids); else if (card.context) kids.push(el("p", { textContent: card.context })); }
    else {
      kids.push(el("div", { className: "row" }, [link(card.preview, "Open preview"), link(card.pr, "PR")]));
      if (open) {
        const ticks = store.get(tickKey(card), []);
        kids.push(el("ol", {}, (card.steps || []).map((_, i) => stepItem(card, i, ticks))));
        if (card.uncovered) kids.push(el("p", { className: "muted", textContent: "Checks couldn't cover: " + card.uncovered }));
        if (card.picked) kids.push(el("p", { className: "muted", textContent: "I picked: " + card.picked }));
        const box = noteBox(card, "What should change? (needed for Change or Drop)");
        kids.push(box, verdictRow(card, ticks, box, sec));
      }
    }
    const said = (e) => e.kind === "verdict" ? e.verdict.toUpperCase() + (e.text ? ": " + e.text : "") : e.kind === "answer" ? "ANSWER: " + e.answer + (e.text ? " — " + e.text : "") : e.kind === "done" ? "DONE" + (e.text ? ": " + e.text : "") : e.text;
    const thread = mine.map((e) => ({ at: e.at, who: "You", text: said(e) })).concat((card.replies || []).map((r) => ({ at: r.at, who: "Agent", text: r.text }))).sort((a, b) => String(a.at).localeCompare(String(b.at)));
    kids.push(el("div", { className: "msgs" }, thread.map((m) => el("p", {}, [el("b", { textContent: m.who + ": " }), String(m.text || "")]))));
    const ask = el("input", { placeholder: "Message the agent about this card" });
    kids.push(el("div", { className: "row" }, [ask, el("button", { textContent: "Send", disabled: saving, onclick: () => { const t = ask.value.trim(); if (t) queue(card, { kind: "message", text: t }, sec); } })]));
    if (v) { const at = kids.length - 2; v.head.replaceChildren(...kids.slice(0, at)); v.tail.replaceChildren(...kids.slice(at)); }
    else sec.replaceChildren(...kids);
    return sec;
  }

  function summaryNode(sm) {
    const list = (head, items) => items.length ? [el("h3", { textContent: head + " (" + items.length + ")" }), el("ul", {}, items)] : [];
    const merged = (sm.merged || []).map((m) => el("li", {}, [https(m.pr) ? link(m.pr, m.title) : String(m.title || ""), m.watch ? " · watch for: " + m.watch : ""]));
    return el("section", { className: "card" }, [el("h2", { textContent: "Run finished" + (sm.run ? " · " + sm.run : "") }), el("p", { className: "muted", textContent: (sm.built || 0) + " laps built" + (sm.at ? " · " + new Date(sm.at).toLocaleString() : "") }), ...list("Merged without a test", merged)]);
  }

  function exportTests(tests) {
    const lines = ["Run each test; report per test passed/failed with what you saw.", ""];
    tests.forEach((c, n) => {
      lines.push("## Test " + (n + 1) + ": " + c.title, "");
      if (https(c.preview)) lines.push("Preview: " + c.preview);
      if (https(c.pr)) lines.push("PR: " + c.pr);
      lines.push("");
      (c.steps || []).forEach((s, i) => lines.push(i + 1 + ". " + s.try + " — expected: " + s.see));
      if (c.uncovered) lines.push("", "Not covered by checks: " + c.uncovered);
      lines.push("");
    });
    downloads.save({ filename: "open-tests.md", data: lines.join("\n") }).catch((e) => { const code = e && e.code; if (code !== "declined") banner(code === "host_unavailable" ? "This app can't save files. Open the board in a browser to export." : "Couldn't export: " + ((e && e.message) || "unavailable")); });
  }

  function setTab(t) { tab = t; store.set(TAB, t); render(); }
  $("tab-decisions").onclick = () => setTab("decisions");
  $("tab-tests").onclick = () => setTab("tests");

  function render() {
    const a = document.activeElement;
    if (loaded && a && $("cards").contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { deferred = true; return; }
    deferred = false;
    const live = cards.filter((c) => c.state !== "done").sort((x, y) => (isOpen(x) ? 0 : 1) - (isOpen(y) ? 0 : 1) || String(y.at || "").localeCompare(String(x.at || "")));
    const ready = live.filter(isOpen);
    const nDec = ready.filter((c) => tabOf(c) === "decisions").length, nTest = ready.length - nDec;
    if (loaded) $("sub").textContent = "Open: " + nDec + " decision" + (nDec === 1 ? "" : "s") + ", " + nTest + " test" + (nTest === 1 ? "" : "s");
    $("badge-decisions").textContent = nDec || "";
    $("badge-tests").textContent = nTest || "";
    $("tab-decisions").setAttribute("aria-selected", String(tab === "decisions"));
    $("tab-tests").setAttribute("aria-selected", String(tab === "tests"));
    const seen = new Set(store.get(SEEN, []));
    const fresh = ready.filter((c) => !seen.has(ver(c)));
    $("notice").replaceChildren(loaded && fresh.length ? el("div", { className: "notice" }, [el("span", { textContent: fresh.length + " new since you last looked" + (fresh.some((c) => tabOf(c) !== tab) ? " (some on the other tab)" : "") }), el("button", { textContent: "Mark seen", onclick: () => { store.set(SEEN, ready.map(ver)); render(); } })]) : "");
    $("summary").replaceChildren(summary ? summaryNode(summary) : "");
    const shown = live.filter((c) => tabOf(c) === tab);
    const testsOpen = ready.filter((c) => tabOf(c) === "tests");
    $("tools").replaceChildren(tab === "tests" && downloads && testsOpen.length ? el("button", { textContent: "Export open tests (.md)", onclick: () => exportTests(testsOpen) }) : "");
    const box = $("cards"), nodes = shown.map((c) => cardNode(c, !seen.has(ver(c)) && isOpen(c)));
    nodes.forEach((n, i) => { const cur = box.children[i]; if (cur !== n) cur ? box.replaceChild(n, cur) : box.append(n); });
    while (box.children.length > nodes.length) box.lastElementChild.remove();
    $("empty").hidden = !loaded || shown.length > 0;
    $("empty").textContent = tab === "tests" ? "Nothing to test right now." : "No decisions or jobs waiting for you.";
  }
  document.addEventListener("focusout", () => { if (deferred) setTimeout(() => { if (deferred) render(); }, 400); });

  async function boot() {
    render();
    try { db = window.claude && (await window.claude.use("db")); } catch { db = null; }
    try { const c = window.claude && (await window.claude.use("comments")); if (c && (await c.canSendToClaude()) === "available") comments = c; } catch { comments = null; }
    try { downloads = window.claude && (await window.claude.use("downloads")); } catch { downloads = null; }
    if (!db) { loaded = true; $("sub").textContent = "The board can't load in this view. Open it in the Claude app, or answer in chat."; return; }
    const slow = setTimeout(() => { if (!loaded) $("sub").textContent = "The board can't be reached yet. It keeps trying."; }, 10000);
    const fail = () => { banner("The board lost its connection. Reload the page."); };
    const first = () => { if (!loaded) { loaded = true; clearTimeout(slow); } };
    db.collection("cards").onSnapshot((s) => { cards = s.docs.map((d) => d.data()).filter((c) => c && c.lap); if (!s.metadata.fromCache) first(); render(); sendPending(); }, fail);
    db.collection("entries").onSnapshot((s) => { entries = s.docs.map((d) => d.data()); render(); sendPending(); }, fail);
    db.doc("board/summary").onSnapshot((d) => { summary = d.exists ? d.data() : null; render(); }, fail);
  }
  boot();
})();
</script>
```
