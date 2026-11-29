// Counting race screen: a full-screen view for a TV / projector / phone. Animated bars for Kutami, YSRCP and Others,
// the declared count, and the newest results sliding in underneath. Opens from the red button on the page or with ?race in the address.
(() => {
  const P = window.PL; if (!P) return;
  const { COL, SIDE, nf, esc, mName, DISTS, tally } = P, $ = (s) => document.querySelector(s);
  const dTe = Object.fromEntries(DISTS.map((d) => [d.id, d.te])), PT = { TDP: "టీడీపీ", JSP: "జనసేన", BJP: "బీజేపీ", YSRCP: "వైసీపీ", INC: "కాంగ్రెస్", INDEPENDENT: "స్వతంత్రులు" };
  const nm = (g) => g[9] || g[2], key = (g) => g[0] + "|" + g[1] + "|" + g[2], side = (g) => SIDE[g[4]].split(" ")[0] + (g[10] && g[4] !== "Y" ? " · " + (PT[g[10]] || g[10]) : "");
  const NAME = { K: "కూటమి మద్దతు", Y: "వైసీపీ మద్దతు", O: "ఇతరులు" }, PC = { TDP: "#d4a000", JSP: "#e5262f", BJP: "#ff7a1a" }, PN = { TDP: "టీడీపీ", JSP: "జనసేన", BJP: "బీజేపీ" }, EN = { K: "KUTAMI", Y: "YSRCP", O: "OTHERS" };

  const css = document.createElement("style");
  css.textContent = `
.rc{position:fixed;inset:0;z-index:120;background:radial-gradient(1200px 700px at 50% -10%,#1b2540,#0b0e14 60%);color:#fff;font-family:"Anek Telugu","Inter Tight",system-ui,sans-serif;display:flex;flex-direction:column;padding:clamp(12px,2.2vw,36px);gap:clamp(6px,1.2vh,18px);overflow:hidden}
.rc[hidden]{display:none}
.rc-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.rc-brand{font:800 clamp(20px,2.4vw,36px) "Inter Tight",sans-serif;letter-spacing:-.5px}.rc-brand i{color:#f2c94c;font-style:normal}
.rc-live{background:#d7263d;border-radius:99px;padding:4px 16px;font:800 clamp(14px,1.5vw,22px) "Inter Tight",sans-serif;letter-spacing:.1em;animation:rcp 1.6s infinite}
@keyframes rcp{50%{opacity:.6}}
.rc-ph{display:flex;gap:6px;margin-left:auto}.rc-tg{display:flex;border:2px solid #2dd4bf;border-radius:99px;overflow:hidden}.rc-tg button{all:unset;cursor:pointer;padding:5px 16px;font:800 clamp(13px,1.3vw,19px) "Anek Telugu","Inter Tight",sans-serif;color:#2dd4bf}.rc-tg button[aria-pressed=true]{background:#2dd4bf;color:#0b0e14}.rc-tg button#rcAuto{border-left:2px solid #2dd4bf}.rc-cap{font:800 clamp(14px,1.6vw,26px) "Anek Telugu",sans-serif;color:#2dd4bf;margin:0 0 -4px}@media(max-width:640px){.rc-tg{width:100%}.rc-tg button{flex:1;text-align:center}}
.rc-ph button,.rc-btn{all:unset;cursor:pointer;border:2px solid #ffffff44;border-radius:99px;padding:5px 16px;font:800 clamp(13px,1.3vw,19px) "Anek Telugu","Inter Tight",sans-serif;color:#fff}
.rc-ph button[aria-pressed=true]{background:#fff;color:#0b0e14;border-color:#fff}
.rc-btn:hover,.rc-ph button:hover{border-color:#fff}
.rc h2{font:800 clamp(28px,4vw,68px)/1.1 "Anek Telugu",sans-serif;margin:0}.rc h2 em{font-style:normal;color:#f2c94c}
.rc-tiles{display:grid;grid-template-columns:1.1fr 1fr 1.25fr;gap:clamp(8px,1.2vw,20px)}.rc-t{background:#ffffff10;border-radius:16px;padding:clamp(6px,1vh,14px) clamp(12px,1.4vw,24px);border-top:clamp(4px,.5vw,8px) solid #fff;display:flex;align-items:center;gap:clamp(10px,1.4vw,24px)}.rc-t.un{border-color:#2dd4bf}.rc-t.un b{color:#2dd4bf}.rc-t.ct{border-color:#f2c94c}.rc-t.ct b{color:#f2c94c}.rc-t b{font:800 clamp(34px,5vw,86px)/1 "Inter Tight",sans-serif;font-variant-numeric:tabular-nums}.rc-t span{font:800 clamp(13px,1.6vw,27px)/1.25 "Anek Telugu",sans-serif;color:#e5e7ee}.rc-t small{display:block;font:600 .62em "Inter Tight",sans-serif;color:#8a94a8;margin-top:2px}@media(max-width:640px){.rc-tiles{grid-template-columns:1fr}.rc-t b{font-size:40px}}.rc-prog{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
.rc-prog b{font:800 clamp(32px,4.6vw,78px)/1 "Inter Tight",sans-serif}.rc-prog span{font:700 clamp(15px,1.9vw,30px) "Anek Telugu",sans-serif;color:#aab3c5}
.rc-pbar{height:clamp(8px,1.2vh,14px);border-radius:9px;background:#ffffff22;overflow:hidden}.rc-pbar i{display:block;height:100%;background:#f2c94c;border-radius:9px;transition:width 1.4s cubic-bezier(.2,.8,.2,1)}
.rc-race{display:flex;flex-direction:column;gap:clamp(8px,1.6vh,18px);flex:0 0 auto}
.rc-row{display:grid;grid-template-columns:clamp(130px,17vw,320px) 1fr clamp(90px,11vw,190px);gap:clamp(8px,1.4vw,22px);align-items:center}
.rc-row .n b{display:block;font:800 clamp(18px,2.3vw,40px)/1.15 "Anek Telugu",sans-serif}.rc-row .n small{font:700 clamp(10px,1vw,15px) "Inter Tight",sans-serif;color:#8a94a8;letter-spacing:.14em}
.rc-track{height:clamp(20px,3.6vh,44px);background:#ffffff14;border-radius:14px;overflow:hidden;position:relative}
.rc-fill{height:100%;width:0;border-radius:14px;background:var(--c);transition:width 1.6s cubic-bezier(.2,.8,.2,1);box-shadow:0 0 30px var(--c)}
.rc-row .v{text-align:right}.rc-row .v b{display:block;font:800 clamp(28px,4.2vw,72px)/1 "Inter Tight",sans-serif;color:var(--c);font-variant-numeric:tabular-nums}.rc-row .v small{font:700 clamp(12px,1.4vw,22px) "Inter Tight",sans-serif;color:#aab3c5}
.rc-fill{display:flex;overflow:hidden}.rc-fill i{display:block;height:100%;transition:width 1.6s cubic-bezier(.2,.8,.2,1)}.rc-par{display:flex;gap:clamp(8px,1.4vw,24px);flex-wrap:wrap;margin:calc(-1 * clamp(2px,.6vh,8px)) 0 0 clamp(138px,18vw,340px)}.rc-par span{display:flex;align-items:center;gap:8px;font:800 clamp(14px,1.8vw,30px) "Anek Telugu",sans-serif;background:#ffffff12;border-radius:99px;padding:2px clamp(10px,1.2vw,20px) 2px 6px}.rc-par span:before{content:"";width:clamp(12px,1.3vw,22px);height:clamp(12px,1.3vw,22px);border-radius:50%;background:var(--c)}.rc-par b{font:800 1.15em "Inter Tight",sans-serif;color:var(--c);font-variant-numeric:tabular-nums}.rc-par small{font:600 .62em "Anek Telugu",sans-serif;color:#aab3c5}.rc-share{display:flex;height:clamp(10px,1.6vh,18px);border-radius:10px;overflow:hidden;background:#ffffff14}.rc-share i{display:block;height:100%;transition:width 1.6s cubic-bezier(.2,.8,.2,1)}
.rc-lh{font:800 clamp(16px,2vw,32px) "Anek Telugu",sans-serif;color:#f2c94c;display:flex;gap:10px;align-items:center}.rc-lh:before{content:"";width:12px;height:12px;border-radius:50%;background:#d7263d;animation:rcp 1.2s infinite}
.rc-list{flex:1;min-height:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(clamp(240px,30vw,520px),1fr));gap:clamp(6px,1vh,12px);align-content:start;overflow:hidden;grid-template-rows:repeat(2,auto);grid-auto-rows:0}
.rc-card{border-left:clamp(6px,.8vw,12px) solid var(--c);background:#ffffff10;border-radius:14px;padding:clamp(6px,1vh,14px) clamp(10px,1.2vw,20px);animation:rci .7s cubic-bezier(.2,.8,.2,1)}
.rc-card.nw{background:#ffdd0022;box-shadow:0 0 0 2px #ffdd0088}
@keyframes rci{from{transform:translateY(-24px);opacity:0}}
.rc-card b{display:block;font:800 clamp(17px,2.1vw,34px)/1.25 "Anek Telugu",sans-serif}
.rc-card em{font:600 clamp(12px,1.2vw,19px) "Anek Telugu",sans-serif;font-style:normal;color:#aab3c5;display:block}
.rc-card u{text-decoration:none;font:800 clamp(14px,1.6vw,26px) "Anek Telugu",sans-serif;color:var(--c)}
.rc-foot{display:flex;justify-content:space-between;align-items:center;font:800 clamp(14px,1.6vw,26px) "Inter Tight",sans-serif;color:#f2c94c;border-top:1px solid #ffffff22;padding-top:8px}.rc-foot span{color:#8a94a8;font-weight:600}
@media(max-height:1200px) and (min-width:1000px){.rc-card:nth-child(n+4){display:none}}@media(max-width:640px),(max-height:620px){.rc{overflow-y:auto}.rc-list{overflow:visible;flex:none;grid-template-rows:none;grid-auto-rows:auto}.rc-row{grid-template-columns:84px 1fr 78px}.rc-ph{margin-left:0;width:100%}.rc-list{grid-template-columns:1fr}.rc-card:nth-child(n+7){display:none}.rc h2{font-size:34px}.rc-prog b{font-size:44px}}
`;
  document.head.appendChild(css);

  const rc = document.createElement("div"); rc.className = "rc"; rc.hidden = true;
  rc.innerHTML = `<div class="rc-top"><div class="rc-brand">AP<i>·</i>results</div><span class="rc-live">● LIVE</span><div class="rc-ph" id="rcPh"></div><div class="rc-tg" id="rcTg"></div><button type="button" class="rc-btn" id="rcFs">⛶ Full screen</button><button type="button" class="rc-btn" id="rcX">✕</button></div>
<h2>పంచాయతీ <em>సమరం</em> <span id="rcPhT" style="font-size:.5em;color:#aab3c5"></span></h2>
<div class="rc-tiles"><div class="rc-t"><b id="rcDone">0</b><span id="rcTot"></span></div><div class="rc-t un"><b id="rcUn">0</b><span>ఏకగ్రీవాలు<small>Unanimous · ఎన్నిక లేకుండా</small></span></div><div class="rc-t ct"><b id="rcCt">0</b><span>ఈరోజు ప్రకటించిన లెక్కింపు ఫలితాలు<small>Declared today · counted (excl. unanimous)</small></span></div></div><div class="rc-pbar"><i id="rcPb"></i></div>
<div class="rc-cap" id="rcCap"></div><div class="rc-race" id="rcRace"></div><div class="rc-par" id="rcPar"></div><div class="rc-share" id="rcShare"></div>
<div class="rc-lh">తాజా ఫలితాలు <span style="font:700 .6em 'Inter Tight';color:#8a94a8">JUST DECLARED</span></div><div class="rc-list" id="rcList"></div>
<div class="rc-foot"><b>apelectionresults.com</b><span id="rcUpd"></span></div>`;
  document.body.appendChild(rc);
  $("#rcRace").innerHTML = ["K", "Y", "O"].map((k) => `<div class="rc-row" style="--c:${COL[k]}"><div class="n"><b>${NAME[k]}</b><small>${EN[k]}</small></div><div class="rc-track"><div class="rc-fill" id="rcF${k}"></div></div><div class="v"><b id="rcV${k}">0</b><small id="rcP${k}">0%</small></div></div>`).join("");

  const shown = { K: 0, Y: 0, O: 0, done: 0, un: 0, ct: 0 }; // what the numbers show now, tweened to the new value
  function tween(id, from, to, ms, after) { const el = $(id), t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = nf(Math.round(from + (to - from) * e)) + (after || ""); if (k < 1) requestAnimationFrame(f); })(t0); }
  let seen = null, wake = null, INC = true, AUTO = true, tmr = null, left = 30; try { AUTO = localStorage.getItem("pl-race-auto") !== "0"; } catch {}
  const AUTO_S = 30; // seconds on each view: with unanimous, then without
  function update() {
    if (rc.hidden) return;
    const ph = P.st.phase, all = P.data().gp.filter((g) => !ph || g[3] === ph), oT = tally(all), rows = INC ? all : all.filter((g) => g[7] !== "unopposed"), o = tally(rows), max = Math.max(1, o.K, o.Y, o.O);
    $("#rcPh").innerHTML = [[0, "అన్ని దశలు"], [1, "దశ 1"], [2, "దశ 2"], [3, "దశ 3"]].map(([v, l]) => `<button type="button" data-rp="${v}" aria-pressed="${ph === v}">${l}</button>`).join("");
    $("#rcTg").innerHTML = [[1, "ఏకగ్రీవాలతో కలిపి", "Incl."], [0, "ఏకగ్రీవాలు లేకుండా", "Excl."]].map(([v, l]) => `<button type="button" data-inc="${v}" aria-pressed="${INC === !!v}">${l}</button>`).join("") + `<button type="button" data-auto="1" aria-pressed="${AUTO}" id="rcAuto">⟳ ఆటో <span id="rcLeft">${AUTO ? left + "s" : ""}</span></button>`;
    $("#rcCap").textContent = INC ? "ఏకగ్రీవాలతో కలిపి · Including unanimous · " + nf(o.done) : "ఏకగ్రీవాలు లేకుండా · Excluding unanimous · " + nf(o.done);
    $("#rcPhT").textContent = ph ? `· దశ ${ph}` : "";
    const un = all.filter((g) => g[4] && g[7] === "unopposed").length, ct = oT.done - un;
    tween("#rcDone", shown.done, oT.done, 1200); tween("#rcUn", shown.un, un, 1200); tween("#rcCt", shown.ct, ct, 1200); shown.un = un; shown.ct = ct;
    $("#rcTot").innerHTML = `మొత్తం ప్రకటించినవి<small>of ${nf(oT.total)} · ${oT.total ? ((oT.done / oT.total) * 100).toFixed(1) : 0}%</small>`; $("#rcPb").style.width = (oT.total ? (oT.done / oT.total) * 100 : 0) + "%";
    const pc = { TDP: 0, JSP: 0, BJP: 0 }; rows.forEach((g) => { if (g[4] === "K") pc[PC[g[10]] ? g[10] : "TDP"]++; });
    $("#rcFK").innerHTML = Object.keys(pc).map((p) => `<i style="width:${o.K ? (pc[p] / o.K) * 100 : 0}%;background:${PC[p]}"></i>`).join("");
    $("#rcPar").innerHTML = Object.keys(pc).map((p) => `<span style="--c:${PC[p]}">${PN[p]} <b>${nf(pc[p])}</b><small>మద్దతు</small></span>`).join("");
    ["K", "Y", "O"].forEach((k) => { $("#rcF" + k).style.width = (o[k] / max) * 100 + "%"; tween("#rcV" + k, shown[k], o[k], 1400); $("#rcP" + k).textContent = (o.done ? ((o[k] / o.done) * 100).toFixed(1) : "0.0") + (INC ? "% of declared" : "% of counted"); shown[k] = o[k]; });
    shown.done = oT.done;
    $("#rcShare").innerHTML = Object.keys(pc).map((p) => `<i style="width:${o.done ? (pc[p] / o.done) * 100 : 0}%;background:${PC[p]}"></i>`).join("") + ["Y", "O"].map((k) => `<i style="width:${o.done ? (o[k] / o.done) * 100 : 0}%;background:${COL[k]}"></i>`).join("");
    const L = rows.filter((g) => g[4]).sort((a, b) => (b[8] || 0) - (a[8] || 0)).slice(0, 9), prev = seen || new Set(L.map(key)), fresh = new Set(L.map(key).filter((k) => !prev.has(k)));
    $("#rcList").innerHTML = L.length ? L.map((g) => `<div class="rc-card ${fresh.has(key(g)) ? "nw" : ""}" style="--c:${COL[g[4]]}"><b>${esc(nm(g))} <u>${esc(side(g))}</u></b><em>${esc(g[5] || "సర్పంచ్ పేరు త్వరలో")} · ${esc(mName(g[0], g[1]))} · ${esc(dTe[g[0]] || "")}</em></div>`).join("") : `<div class="rc-card" style="--c:#555"><b>ఫలితాల కోసం ఎదురుచూస్తున్నాం…</b><em>Results will appear here the moment they are declared</em></div>`;
    seen = new Set(L.map(key)); $("#rcUpd").textContent = "అప్‌డేట్ " + new Date().toLocaleTimeString("te-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " IST";
  }
  async function open() { rc.hidden = false; left = AUTO_S; clearInterval(tmr); tmr = setInterval(() => { if (!AUTO) return; if (--left <= 0) { INC = !INC; left = AUTO_S; seen = null; update(); } else { const el = $("#rcLeft"); if (el) el.textContent = left + "s"; } }, 1000); document.body.style.overflow = "hidden"; seen = null; Object.assign(shown, { K: 0, Y: 0, O: 0, done: 0, un: 0, ct: 0 }); update(); try { wake = await navigator.wakeLock?.request("screen"); } catch {} }
  function close() { clearInterval(tmr); rc.hidden = true; document.body.style.overflow = ""; try { wake?.release(); } catch {} wake = null; if (document.fullscreenElement) document.exitFullscreen?.(); }
  document.addEventListener("click", (e) => {
    if (e.target.closest("#plRaceBtn")) return open();
    if (e.target.closest("#rcX")) return close();
    if (e.target.closest("#rcFs")) { document.fullscreenElement ? document.exitFullscreen() : rc.requestFullscreen?.(); return; }
    const tg = e.target.closest("[data-inc]"); if (tg && !rc.hidden) { INC = tg.dataset.inc === "1"; AUTO = false; try { localStorage.setItem("pl-race-auto", "0"); } catch {} seen = null; update(); return; }
    const au = e.target.closest("[data-auto]"); if (au && !rc.hidden) { AUTO = !AUTO; left = AUTO_S; try { localStorage.setItem("pl-race-auto", AUTO ? "1" : "0"); } catch {} update(); return; }
    const b = e.target.closest("[data-rp]"); if (b && !rc.hidden) { P.st.phase = +b.dataset.rp; seen = null; P.setView(P.st.view); update(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !rc.hidden && !document.fullscreenElement) close(); });
  const draw = window.PLM?.draw; if (draw) window.PLM.draw = function () { draw.apply(this, arguments); update(); };
  window.PRACE = { open, close };
  if (new URLSearchParams(location.search).has("race")) { const go = () => (P.data().gp.length ? open() : setTimeout(go, 400)); go(); }
})();
