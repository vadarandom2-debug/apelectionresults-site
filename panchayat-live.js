// Live layer for the panchayat page:
//  1) a scrolling "just declared" ticker at the top: newest results first, rebuilt every time new results arrive
//  2) a pulse on the map for districts that just got a new result, plus a "+N new" note
//  3) a share card (image) for any declared panchayat: WhatsApp / X / download
(() => {
  const P = window.PL; if (!P) return;
  const { COL, SIDE, nf, esc, mName, DISTS } = P, $ = (s) => document.querySelector(s);
  const PT = { TDP: "టీడీపీ", JSP: "జనసేన", BJP: "బీజేపీ", YSRCP: "వైసీపీ", INC: "కాంగ్రెస్", INDEPENDENT: "స్వతంత్రులు" };
  const dTe = Object.fromEntries(DISTS.map((d) => [d.id, d.te]));
  const nm = (g) => g[9] || g[2], side = (g) => SIDE[g[4]].split(" ")[0] + (g[10] && g[4] !== "Y" ? " · " + (PT[g[10]] || g[10]) : "");
  const key = (g) => g[0] + "|" + g[1] + "|" + g[2];
  let lastMax = null, sig = "", timer = null;

  const css = document.createElement("style");
  css.textContent = `
.tkbar{display:flex;align-items:stretch;background:#fff;border-bottom:2px solid #d4a000;position:relative;overflow:hidden;font-family:"Anek Telugu","Inter Tight",system-ui,sans-serif}
.tkbar[hidden]{display:none}
.tk-lab{flex:none;display:flex;align-items:center;gap:8px;background:#d7263d;color:#fff;font-weight:800;font-size:15px;line-height:1.2;padding:8px 16px 8px 14px;position:relative;z-index:2;box-shadow:6px 0 12px #0002}
.tk-lab i{width:9px;height:9px;border-radius:50%;background:#fff;animation:tkp 1.2s infinite}
.tk-lab small{font:700 11px "Inter Tight",sans-serif;opacity:.9;display:block;letter-spacing:.04em}
.tk-lab.flash{animation:tkf 1.1s ease 2}
@keyframes tkp{50%{opacity:.25}}@keyframes tkf{50%{background:#111827}}
.tk-win{flex:1;overflow:hidden;position:relative;-webkit-mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent)}
.tk-track{display:inline-flex;white-space:nowrap;animation:tkm var(--dur,60s) linear infinite;will-change:transform}
.tkbar:hover .tk-track,.tkbar:focus-within .tk-track{animation-play-state:paused}
@keyframes tkm{to{transform:translateX(-50%)}}
.tk{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:7px;padding:0 20px;height:100%;font-size:16px;font-weight:600;color:#111827;border-right:1px solid #eceef3}
.tk:hover b{text-decoration:underline}
.tk>i{width:10px;height:10px;border-radius:50%;background:var(--c);flex:none}
.tk b{font-weight:800}.tk em{font-style:normal;color:#667085;font-size:14px}
.tk u{text-decoration:none;font-weight:700}.tk s{text-decoration:none;font-weight:800;color:var(--c);font-size:14px}
.tk .nw{background:#ffdd00;color:#111827;border-radius:99px;font:800 10px "Inter Tight",sans-serif;padding:2px 7px;letter-spacing:.06em}
.tk-empty{padding:9px 16px;font-weight:700;font-size:15px;color:#667085}
@media(prefers-reduced-motion:reduce){.tk-track{animation:none}.tk-win{overflow-x:auto}}
@media(max-width:560px){.tk-lab small{display:none}.tk{font-size:15px;padding:0 14px}}
.pl-pulse{fill:none;stroke:#d7263d;stroke-width:3;transform-box:fill-box;transform-origin:center;animation:plpl 1.6s ease-out 4;pointer-events:none}
@keyframes plpl{0%{transform:scale(.3);opacity:.95}100%{transform:scale(2.6);opacity:0}}
.pl-newtoast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,40px);opacity:0;z-index:95;background:#111827;color:#fff;border-radius:99px;padding:10px 20px;font:700 16px "Anek Telugu","Inter Tight",sans-serif;box-shadow:0 12px 34px #0005;transition:.35s;max-width:calc(100% - 28px);text-align:center;cursor:pointer}
.pl-newtoast.on{transform:translate(-50%,0);opacity:1}
.pl-newtoast b{color:#ffdd00}
.pp-sh{all:unset;cursor:pointer;display:inline-block;margin-top:5px;background:#f1f3f7;border-radius:99px;padding:3px 12px;font:800 13px "Anek Telugu","Inter Tight",sans-serif;color:#111827}
.pp-sh:hover{background:#ffdd00}
.sc-back{position:fixed;inset:0;z-index:99;background:rgba(17,24,39,.65);display:flex;align-items:center;justify-content:center;padding:16px}
.sc-back[hidden]{display:none}
.sc{background:#fff;border-radius:22px;max-width:520px;width:100%;max-height:94vh;overflow:auto;padding:14px;box-shadow:0 30px 80px #0007;font-family:"Anek Telugu","Inter Tight",sans-serif}
.sc canvas{width:100%;height:auto;border-radius:14px;display:block;border:1px solid #eceef3}
.sc-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.sc-act button,.sc-act a{all:unset;cursor:pointer;flex:1 1 auto;text-align:center;border-radius:99px;padding:10px 14px;font-weight:800;font-size:15px;background:#111827;color:#fff}
.sc-act .wa{background:#1fa855}.sc-act .x{background:#000}.sc-act .dl{background:#f1f3f7;color:#111827}
.sc-note{font-weight:600;font-size:13px;color:#667085;text-align:center;margin-top:8px;min-height:18px}
`;
  document.head.appendChild(css);

  // ---------- ticker ----------
  const bar = document.createElement("div"); bar.className = "tkbar"; bar.hidden = true;
  bar.innerHTML = `<div class="tk-lab" id="tkLab"><i></i><span>తాజా ఫలితాలు<small>JUST DECLARED</small></span></div><div class="tk-win"><div class="tk-track" id="tkTrack"></div></div>`;
  const top = document.querySelector(".bmc-top"); (top ? top.after(bar) : document.body.prepend(bar));
  const track = bar.querySelector("#tkTrack");

  const item = (g, fresh) => `<button type="button" class="tk" style="--c:${COL[g[4]]}" data-d="${esc(g[0])}" data-m="${esc(g[1])}"><i></i><b>${esc(nm(g))}</b><em>${esc(mName(g[0], g[1]))}</em><u>${esc(g[5] || "సర్పంచ్ పేరు త్వరలో")}</u><s>${esc(side(g))}</s>${g[7] === "unopposed" ? `<em>ఏకగ్రీవం</em>` : ""}${fresh ? `<span class="nw">NEW</span>` : ""}</button>`;

  function ticker(rows, fresh) {
    const L = rows.filter((g) => g[4]).sort((a, b) => (b[8] || 0) - (a[8] || 0)).slice(0, 40);
    bar.hidden = !L.length; if (!L.length) return;
    const s = L.map((g) => key(g) + g[5]).join("§") + "|" + [...fresh].join(",");
    if (s === sig) return; sig = s;
    const html = L.map((g) => item(g, fresh.has(key(g)))).join("");
    track.innerHTML = html + html; // twice, so the loop is seamless
    requestAnimationFrame(() => { const w = track.scrollWidth / 2; track.style.setProperty("--dur", Math.max(25, w / 75).toFixed(0) + "s"); }); // ~75 px a second
  }
  bar.addEventListener("click", (e) => { const t = e.target.closest(".tk"); if (t) window.PPOP?.open(t.dataset.d, t.dataset.m); });

  // ---------- map pulse + toast ----------
  function pulse(dists) {
    const svg = $("#plMap svg"); if (!svg) return;
    dists.forEach((d) => { const p = svg.querySelector(`.mp[data-d="${d}"]`); if (!p) return; const b = p.getBBox(), r = Math.max(14, Math.min(b.width, b.height) * 0.22);
      for (let i = 0; i < 2; i++) { const c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("class", "pl-pulse"); c.setAttribute("cx", b.x + b.width / 2); c.setAttribute("cy", b.y + b.height / 2); c.setAttribute("r", r); c.style.animationDelay = i * 0.7 + "s"; svg.appendChild(c); } });
  }
  let toast;
  function note(n, first) {
    toast ||= Object.assign(document.createElement("div"), { className: "pl-newtoast" }); if (!toast.isConnected) document.body.appendChild(toast);
    toast.innerHTML = `<b>+${nf(n)}</b> కొత్త ఫలితాలు · ${esc(first)}`; toast.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
    toast.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove("on"), 6000);
    const lab = $("#tkLab"); lab.classList.remove("flash"); void lab.offsetWidth; lab.classList.add("flash");
  }

  const freshAt = new Map(); // key -> when it arrived on this screen; "NEW" shows for 10 minutes
  function onData() {
    const rows = P.data().gp.filter((g) => g[4]); if (!rows.length) { ticker([], new Set()); return; }
    const max = Math.max(...rows.map((g) => g[8] || 0));
    if (lastMax === null) lastMax = max;
    else if (max > lastMax) {
      const nw = rows.filter((g) => (g[8] || 0) > lastMax); nw.forEach((g) => freshAt.set(key(g), Date.now())); lastMax = max;
      pulse([...new Set(nw.map((g) => g[0]))]); const f = nw[0]; note(nw.length, `${nm(f)} · ${f[5] || ""} (${side(f)})`);
    }
    ticker(rows, new Set([...freshAt].filter(([, t]) => Date.now() - t < 6e5).map(([k]) => k)));
  }
  const draw = window.PLM?.draw; if (draw) window.PLM.draw = function () { draw.apply(this, arguments); onData(); };
  onData();

  // ---------- share card ----------
  const back = document.createElement("div"); back.className = "sc-back"; back.hidden = true;
  back.innerHTML = `<div class="sc" role="dialog" aria-modal="true"><canvas id="scCv" width="1080" height="1350"></canvas><div class="sc-act"><button type="button" id="scNative">📤 షేర్ · Share</button><a class="wa" id="scWa" target="_blank" rel="noopener">WhatsApp</a><a class="x" id="scX" target="_blank" rel="noopener">X</a><button type="button" class="dl" id="scDl">⬇ ఇమేజ్ · Save</button><button type="button" class="dl" id="scClose">✕</button></div><p class="sc-note" id="scNote"></p></div>`;
  document.body.appendChild(back);
  let cur = null;
  const fit = (c, text, max, size, f) => { let s = size; do { c.font = f(s); if (c.measureText(text).width <= max) break; s -= 4; } while (s > 34); return s; };
  async function card(g) {
    const cv = $("#scCv"), c = cv.getContext("2d"), W = 1080, H = 1350, col = COL[g[4]];
    try { await Promise.all(['800 90px "Anek Telugu"', '700 30px "Anek Telugu"', '800 90px "Inter Tight"'].map((f) => document.fonts.load(f, "అ A1"))); } catch {}
    const T = (s, x, y, f, fc, al = "left") => { c.font = f; c.fillStyle = fc; c.textAlign = al; c.fillText(String(s), x, y); };
    const rr = (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
    c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); const gr = c.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, "#fff4cc"); gr.addColorStop(1, "#fff"); c.fillStyle = gr; c.fillRect(0, 0, W, 270);
    try { const img = new Image(); img.src = "assets/brand/apresults-icon.svg"; await img.decode(); c.drawImage(img, 60, 52, 76, 76); } catch {}
    T("AP·results", 152, 92, '800 38px "Inter Tight"', "#111827"); T("ఎన్నికల ఫలితాలు", 152, 124, '700 24px "Anek Telugu"', "#b97800");
    rr(W - 250, 58, 190, 54, 27, "#fff0f1"); T("● LIVE", W - 155, 96, '800 28px "Inter Tight"', "#d7263d", "center");
    T("పంచాయతీ సమరం · సర్పంచ్ ఫలితం", 60, 236, '800 46px "Anek Telugu"', "#b97800");
    const v = nm(g); const vs = fit(c, v, W - 120, 150, (s) => `800 ${s}px "Anek Telugu"`); T(v, 60, 425, `800 ${vs}px "Anek Telugu"`, "#111827");
    T(`${mName(g[0], g[1])} మండలం · ${dTe[g[0]] || ""}`, 60, 480, '700 42px "Anek Telugu"', "#475467");
    // winner panel
    rr(60, 540, W - 120, 380, 32, "#f7f8fa"); rr(60, 540, 18, 380, 9, col);
    T("సర్పంచ్ · విజేత", 110, 612, '700 34px "Anek Telugu"', "#667085");
    const w = g[5] || "సర్పంచ్ పేరు త్వరలో", ws = fit(c, w, W - 200, 96, (s) => `800 ${s}px "Anek Telugu"`); T(w, 110, 720, `800 ${ws}px "Anek Telugu"`, "#111827");
    rr(110, 756, c.measureText(side(g)).width + 8, 8, 0, "transparent");
    c.font = '800 44px "Anek Telugu"'; const pw = c.measureText(side(g)).width + 64; rr(110, 770, pw, 76, 38, col); T(side(g), 110 + pw / 2, 826, '800 44px "Anek Telugu"', "#fff", "center");
    const extra = g[7] === "unopposed" ? "ఏకగ్రీవం" : g[6] ? `మెజారిటీ ${nf(g[6])}` : g[7] === "lead" ? "ముందంజ" : ""; if (extra) T(extra, 110 + pw + 34, 826, '800 46px "Anek Telugu"', "#111827");
    // mandal tally
    const rows = P.data().gp.filter((x) => x[0] === g[0] && x[1] === g[1] && x[3] === g[3]), t = { total: rows.length, done: 0, K: 0, Y: 0, O: 0 }; rows.forEach((x) => { if (x[4]) { t.done++; t[x[4]]++; } });
    T(`${mName(g[0], g[1])} మండలంలో ఇప్పటివరకు · ${nf(t.done)} / ${nf(t.total)} పంచాయతీలు`, 60, 990, '700 34px "Anek Telugu"', "#475467");
    const bw = (W - 120 - 40) / 3; [["K", "కూటమి"], ["Y", "వైసీపీ"], ["O", "ఇతరులు"]].forEach(([k, l], i) => { const x = 60 + i * (bw + 20); rr(x, 1020, bw, 170, 24, "#f7f8fa"); rr(x, 1020, 10, 170, 5, COL[k]); T(nf(t[k]), x + 34, 1118, '800 78px "Inter Tight"', COL[k]); T(l, x + 34, 1166, '700 30px "Anek Telugu"', "#475467"); });
    rr(0, H - 110, W, 110, 0, "#111827"); rr(0, H - 114, W, 5, 0, "#d4a000"); T("apelectionresults.com", 60, H - 42, '800 42px "Inter Tight"', "#f2c94c"); T("ప్రతి పంచాయతీ ఫలితం లైవ్", W - 60, H - 46, '700 28px "Anek Telugu"', "#fff", "right");
  }
  const caption = (g) => `${nm(g)} (${mName(g[0], g[1])}, ${dTe[g[0]] || ""}) సర్పంచ్: ${g[5] || "—"} · ${side(g)}${g[6] ? " · మెజారిటీ " + nf(g[6]) : ""}\nఅన్ని పంచాయతీ ఫలితాలు 👉 apelectionresults.com #PanchayatElections #AndhraPradesh`;
  async function open(draw, t, fname) {
    cur = { t, fname }; back.hidden = false; $("#scNote").textContent = ""; await draw();
    $("#scWa").href = "https://wa.me/?text=" + encodeURIComponent(t); $("#scX").href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(t);
  }
  const share = (g) => open(() => card(g), caption(g), "result-" + (g[2] || "panchayat").replace(/\W+/g, "-") + ".png");
  const blob = () => new Promise((r) => $("#scCv").toBlob(r, "image/png"));
  back.addEventListener("click", async (e) => {
    if (e.target === back || e.target.id === "scClose") { back.hidden = true; return; }
    if (e.target.id === "scDl") { const b = await blob(), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = cur.fname; a.click(); $("#scNote").textContent = "ఇమేజ్ సేవ్ అయింది · Saved"; }
    if (e.target.id === "scNative") { const b = await blob(), f = new File([b], "panchayat-result.png", { type: "image/png" }), d = { files: [f], text: cur.t }; if (navigator.canShare?.(d)) { try { await navigator.share(d); } catch {} } else $("#scNote").textContent = "ఈ బ్రౌజర్‌లో నేరుగా షేర్ లేదు: WhatsApp / X బటన్ వాడండి లేదా ఇమేజ్ సేవ్ చేయండి"; }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !back.hidden) { back.hidden = true; e.stopImmediatePropagation(); } }, true);
  document.addEventListener("click", (e) => { const b = e.target.closest?.(".pp-sh"); if (!b) return; const g = P.data().gp[+b.dataset.sh]; if (g) share(g); });

  // ---------- district and mandal cards ----------
  const dName = Object.fromEntries(DISTS.map((d) => [d.id, d]));
  const phT = () => (P.st.phase ? `దశ ${P.st.phase}` : "అన్ని దశలు");
  const tl = (rows) => { const o = { total: rows.length, done: 0, K: 0, Y: 0, O: 0, un: 0, TDP: 0, JSP: 0, BJP: 0 }; for (const g of rows) if (g[4]) { o.done++; o[g[4]]++; if (g[7] === "unopposed") o.un++; if (g[4] === "K") o[PT[g[10]] && ["TDP", "JSP", "BJP"].includes(g[10]) ? g[10] : "TDP"]++; } return o; };
  async function frame(cv, title, sub) {
    const c = cv.getContext("2d"), W = 1080, H = 1350; cv.width = W; cv.height = H;
    try { await Promise.all(['800 90px "Anek Telugu"', '700 30px "Anek Telugu"', '800 90px "Inter Tight"'].map((f) => document.fonts.load(f, "అ A1"))); } catch {}
    const T = (s, x, y, f, fc, al = "left") => { c.font = f; c.fillStyle = fc; c.textAlign = al; c.fillText(String(s), x, y); };
    const rr = (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
    c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); const gr = c.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, "#fff4cc"); gr.addColorStop(1, "#fff"); c.fillStyle = gr; c.fillRect(0, 0, W, 250);
    try { const img = new Image(); img.src = "assets/brand/apresults-icon.svg"; await img.decode(); c.drawImage(img, 60, 48, 70, 70); } catch {}
    T("AP·results", 146, 86, '800 36px "Inter Tight"', "#111827"); T("ఎన్నికల ఫలితాలు", 146, 116, '700 22px "Anek Telugu"', "#b97800");
    rr(W - 240, 54, 180, 50, 25, "#fff0f1"); T("● LIVE", W - 150, 90, '800 26px "Inter Tight"', "#d7263d", "center");
    T("పంచాయతీ సమరం · " + phT(), 60, 188, '800 40px "Anek Telugu"', "#b97800");
    const ts = fit(c, title, W - 120, 120, (s) => `800 ${s}px "Anek Telugu"`); T(title, 60, 300, `800 ${ts}px "Anek Telugu"`, "#111827"); T(sub, 60, 352, '700 34px "Anek Telugu"', "#475467");
    rr(0, H - 104, W, 104, 0, "#111827"); rr(0, H - 108, W, 5, 0, "#d4a000"); T("apelectionresults.com", 60, H - 38, '800 40px "Inter Tight"', "#f2c94c"); T("ప్రతి పంచాయతీ ఫలితం లైవ్", W - 60, H - 42, '700 26px "Anek Telugu"', "#fff", "right");
    return { c, T, rr, W, H };
  }
  function tiles(F, o, y) {
    const { T, rr, W } = F; T(`${nf(o.done)} / ${nf(o.total)} పంచాయతీల ఫలితాలు ప్రకటించారు`, 60, y, '800 40px "Anek Telugu"', "#111827");
    rr(60, y + 20, W - 120, 14, 7, "#eceef3"); if (o.total) rr(60, y + 20, Math.max(14, (W - 120) * (o.done / o.total)), 14, 7, "#111827");
    const bw = (W - 120 - 40) / 3; [["K", "కూటమి మద్దతు"], ["Y", "వైసీపీ మద్దతు"], ["O", "ఇతరులు"]].forEach(([k, l], i) => { const x = 60 + i * (bw + 20), yy = y + 56; rr(x, yy, bw, 150, 22, "#f7f8fa"); rr(x, yy, 10, 150, 5, COL[k]); T(nf(o[k]), x + 30, yy + 82, '800 76px "Inter Tight"', COL[k]); T(l, x + 30, yy + 128, '700 28px "Anek Telugu"', "#475467"); });
    const PCx = { TDP: "#d4a000", JSP: "#e5262f", BJP: "#ff7a1a" }, PNx = { TDP: "టీడీపీ", JSP: "జనసేన", BJP: "బీజేపీ" }; let x = 60, yy = y + 250;
    ["TDP", "JSP", "BJP"].forEach((p) => { const t = `${PNx[p]} ${nf(o[p])}`; c2(F).font = '800 30px "Anek Telugu"'; const w = F.c.measureText(t).width + 54; rr(x, yy - 34, w, 50, 25, "#f4f5f8"); F.c.beginPath(); F.c.arc(x + 24, yy - 9, 10, 0, 7); F.c.fillStyle = PCx[p]; F.c.fill(); T(t, x + 42, yy + 2, '800 30px "Anek Telugu"', "#111827"); x += w + 14; });
    T("కూటమి మద్దతు: టీడీపీ + జనసేన + బీజేపీ", 60, yy + 50, '600 24px "Anek Telugu"', "#667085");
    T(`ఏకగ్రీవాలు ${nf(o.un)} · లెక్కింపు ఫలితాలు ${nf(o.done - o.un)}`, 60, yy + 92, '700 30px "Anek Telugu"', "#0f766e");
    return yy + 130;
  }
  const c2 = (F) => F.c;
  async function districtCard(d) {
    const rows = P.data().gp.filter((g) => g[0] === d && P.inPhase(g)), o = tl(rows), F = await frame($("#scCv"), dName[d].te, dName[d].name + " జిల్లా");
    let y = tiles(F, o, 440); const by = {}; rows.forEach((g) => (by[g[1]] ||= []).push(g));
    const ms = Object.entries(by).map(([m, r]) => ({ n: mName(d, m), o: tl(r) })).sort((a, b) => b.o.done - a.o.done || a.n.localeCompare(b.n, "te")).slice(0, Math.max(4, Math.floor((F.H - 130 - y - 40) / 50)));
    F.T("మండలాల వారీగా", 60, y + 20, '800 32px "Anek Telugu"', "#111827"); y += 40;
    ms.forEach((x, i) => { const yy = y + i * 50; F.T(x.n, 60, yy + 34, '700 28px "Anek Telugu"', "#111827"); const bx = 360, bw = 480, t = Math.max(1, x.o.total); let cx = bx; F.rr(bx, yy + 10, bw, 26, 8, "#eceef3"); [["K", x.o.K], ["Y", x.o.Y], ["O", x.o.O]].forEach(([k, v]) => { const w = (v / t) * bw; if (w > 0) { F.rr(cx, yy + 10, w, 26, 0, COL[k]); cx += w; } }); F.T(`${x.o.done}/${x.o.total}`, F.W - 60, yy + 34, '800 26px "Inter Tight"', "#475467", "right"); });
    return o;
  }
  async function mandalCard(d, m) {
    const rows = P.data().gp.filter((g) => g[0] === d && g[1] === m && P.inPhase(g)), o = tl(rows), F = await frame($("#scCv"), mName(d, m), `మండలం · ${dName[d].te}`);
    let y = tiles(F, o, 440); const L = [...rows].sort((a, b) => (!!b[4] - !!a[4]) || nm(a).localeCompare(nm(b), "te")), room = Math.floor((F.H - 130 - y - 20) / 46), show = L.slice(0, Math.max(4, room));
    show.forEach((g, i) => { const yy = y + i * 46, k = g[4]; F.rr(60, yy + 4, 8, 36, 4, k ? COL[k] : "#cdd2dc"); F.T(nm(g), 84, yy + 34, '800 28px "Anek Telugu"', "#111827"); F.T(k ? `${g[5] || "—"}` : "ఫలితం రాలేదు", 470, yy + 34, '600 26px "Anek Telugu"', k ? "#475467" : "#98a2b3"); if (k) F.T(side(g).split(" ")[0] + (g[10] && g[4] !== "Y" ? " · " + (PT[g[10]] || g[10]) : ""), F.W - 60, yy + 34, '800 26px "Anek Telugu"', COL[k], "right"); });
    if (L.length > show.length) F.T(`+${L.length - show.length} మరిన్ని పంచాయతీలు · apelectionresults.com లో చూడండి`, 60, y + show.length * 46 + 36, '700 26px "Anek Telugu"', "#b97800");
    return o;
  }
  const shareDistrict = (d) => open(() => districtCard(d), `${dTe[d]} జిల్లా పంచాయతీ ఎన్నికల ఫలితాలు (${phT()}) · కూటమి / వైసీపీ / ఇతరులు మద్దతు\nపూర్తి వివరాలు 👉 apelectionresults.com #PanchayatElections #AndhraPradesh`, `district-${d}.png`);
  const shareMandal = (d, m) => open(() => mandalCard(d, m), `${mName(d, m)} మండలం (${dTe[d]}) పంచాయతీ ఎన్నికల ఫలితాలు (${phT()})\nపూర్తి వివరాలు 👉 apelectionresults.com #PanchayatElections #AndhraPradesh`, `mandal-${d}-${m}.png`);
  document.addEventListener("click", (e) => { if (!e.target.closest?.("#ppShare")) return; const s = window.PPOP?.state?.(); if (!s?.d) return; s.m ? shareMandal(s.d, s.m) : shareDistrict(s.d); });
  window.PLV = { share, shareDistrict, shareMandal };
})();
