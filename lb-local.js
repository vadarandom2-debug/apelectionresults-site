// Local Bodies 2026 tab: overview numbers only, no candidate names.
// Panchayats by phase (live/gp.json), MPTC, ZPTC (live/rural.json) and mayors / corporations (data/ulb-results.js + live/ulb2.json).
(() => {
  const { nf, p5, PN, COL, load, rural, urban, e5, esc } = window.LB;
  const root = document.getElementById("lbRoot"); if (!root) return;
  const P5 = ["TDP", "JSP", "BJP", "YSRCP", "O"];
  const PH = [[1, "మొదటి దశ", "Phase 1", "26 Nov"], [2, "రెండో దశ", "Phase 2", "29 Nov"], [3, "మూడో దశ", "Phase 3", "2 Dec"]];
  const th5 = () => P5.map((p) => `<span class="lb-ph" style="color:${COL[p]}">${PN[p][0]}</span>`).join("");
  const c5 = (o) => P5.map((p) => `<span class="lb-n5${o[p] ? "" : " z"}" style="color:${COL[p]}">${nf(o[p])}</span>`).join("");
  const sum5 = (o) => P5.reduce((a, p) => a + o[p], 0);
  const strip = (items) => `<div class="lb-sumstrip">${items.map(([t, v, c, s]) => `<div><small>${t}</small><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<i>${s}</i>` : ""}</div>`).join("")}</div>`;
  let GP = null;

  // with / without unanimous, party-wise (phases 1+2 final, phase 3 live; unanimous totals across all phases)
  function uSplit() {
    const p3 = P3 || { TDP: 0, JSP: 0, BJP: 0, YSRCP: 0, OTH: 0 };
    const W = { TDP: 2329 + 2945 + p3.TDP, JSP: 189 + 311 + p3.JSP, BJP: 25 + 35 + p3.BJP, YSRCP: 1111 + 1329 + p3.YSRCP, O: 295 + 349 + p3.OTH };
    const U = { TDP: 823, JSP: 17, BJP: 22, YSRCP: 32, O: 18 };
    const cols = "minmax(0,1.2fr) repeat(3,minmax(0,.8fr))";
    const k = (o) => o.TDP + o.JSP + o.BJP, tot = (o) => k(o) + o.YSRCP + o.O;
    const row = (n, p, b) => { const w = W[p] ?? k(W), u = U[p] ?? k(U); return `<div class="lb-row${b ? " lb-sum" : ""}" style="--cols:${cols}"><span class="lb-name"><b>${n}</b></span><span class="lb-tot">${nf(w)}</span><span class="lb-tot">${nf(u)}</span><span class="lb-tot">${nf(w - u)}</span></div>`; };
    const T = { w: tot(W), u: tot(U) };
    return `<h3 class="lb-h">ఏకగ్రీవాలతో · లేకుండా · With / without unanimous</h3><div class="lb-list"><div class="lb-row lb-hd" style="--cols:${cols}"><span>పార్టీ · Party</span><span class="lb-tot">ఏకగ్రీవాలతో</span><span class="lb-tot">ఏకగ్రీవాలు</span><span class="lb-tot">లేకుండా</span></div>${row("కూటమి · Kutami", null, 1)}${row("&nbsp;&nbsp;టీడీపీ · TDP", "TDP")}${row("&nbsp;&nbsp;జనసేన · JSP", "JSP")}${row("&nbsp;&nbsp;బీజేపీ · BJP", "BJP")}${row("వైసీపీ · YSRCP", "YSRCP")}${row("ఇతరులు · Others", "O")}<div class="lb-row lb-sum" style="--cols:${cols}"><span class="lb-name"><b>మొత్తం · Total</b></span><span class="lb-tot">${nf(T.w)}</span><span class="lb-tot">${nf(T.u)}</span><span class="lb-tot">${nf(T.w - T.u)}</span></div></div>`;
  }

  // ---------- gram panchayats, by phase ----------
  function panchayats() {
    if (!GP) return `<p class="lb-empty">లోడ్ అవుతోంది… · Loading…</p>`;
    const rows = GP.gp || [], S = {};
    for (const [n] of PH) S[n] = { t: 0, K: 0, Y: 0, O: 0, u: 0, uK: 0, uY: 0, uO: 0 };
    for (const r of rows) {
      const s = S[r[3]]; if (!s) continue; s.t++;
      const k = r[4]; if (!k) continue; s[k]++;
      if (r[7] === "unopposed") { s.u++; s["u" + k]++; }
    }
    if (P3) Object.assign(S[3], { t: P3.t, K: P3.TDP + P3.JSP + P3.BJP, Y: P3.YSRCP, O: P3.OTH });
    const A = { t: 0, K: 0, Y: 0, O: 0, u: 0, uK: 0, uY: 0, uO: 0 }; for (const n in S) for (const k in A) A[k] += S[n][k];
    const cols = "minmax(0,1.3fr) repeat(3,minmax(0,.7fr)) minmax(0,.9fr) minmax(0,.9fr)";
    const hd = `<div class="lb-row lb-hd" style="--cols:${cols}"><span>దశ · Phase</span><span class="lb-ph" style="color:var(--TDP)">కూటమి</span><span class="lb-ph" style="color:var(--YSRCP)">వైసీపీ</span><span class="lb-ph" style="color:var(--OTH)">ఇతరులు</span><span class="lb-tot">ఏకగ్రీవాలు</span><span class="lb-tot">తేలినవి</span></div>`;
    const row = (name, sub, s) => `<div class="lb-row" style="--cols:${cols}"><span class="lb-name"><b>${name}</b><small>${sub}</small></span><span class="lb-n5" style="color:var(--TDP)">${nf(s.K)}</span><span class="lb-n5" style="color:var(--YSRCP)">${nf(s.Y)}</span><span class="lb-n5" style="color:var(--OTH)">${nf(s.O)}</span><span class="lb-tot">${nf(s.u)}</span><span class="lb-tot">${nf(s.K + s.Y + s.O)}<small>/${nf(s.t)}</small></span></div>`;
    const body = PH.map(([n, te, en, d]) => row(te, `${en} · ${d}${n === 3 ? (P3 ? " · కౌంటింగ్ జరుగుతోంది · counting live" : " · పోలింగ్ జరగాల్సి ఉంది · polling pending") : ""}`, S[n])).join("");
    return strip([["కూటమి · Kutami", nf(A.K), "var(--TDP)", `ఏకగ్రీవం ${nf(A.uK)}`], ["వైసీపీ · YSRCP", nf(A.Y), "var(--YSRCP)", `ఏకగ్రీవం ${nf(A.uY)}`], ["ఇతరులు · Others", nf(A.O), "var(--OTH)", `ఏకగ్రీవం ${nf(A.uO)}`], ["తేలినవి · Declared", nf(A.K + A.Y + A.O), "", `of ${nf(A.t)} పంచాయతీలు`]])
      + `<div class="lb-list">${hd}${body}<div class="lb-row lb-sum" style="--cols:${cols}"><span class="lb-name"><b>మొత్తం · Total</b></span><span class="lb-n5" style="color:var(--TDP)">${nf(A.K)}</span><span class="lb-n5" style="color:var(--YSRCP)">${nf(A.Y)}</span><span class="lb-n5" style="color:var(--OTH)">${nf(A.O)}</span><span class="lb-tot">${nf(A.u)}</span><span class="lb-tot">${nf(A.K + A.Y + A.O)}<small>/${nf(A.t)}</small></span></div></div>
      ${uSplit()}
      <p class="lb-note">గ్రామ పంచాయతీ సర్పంచ్ ఫలితాలు · ఏకగ్రీవాలు కూడా లెక్కలో ఉన్నాయి. Gram panchayat (Sarpanch) results by polling phase; unanimous seats are included in the party counts.</p>`;
  }

  // ---------- MPTC / ZPTC ----------
  function parishad(kind, R) {
    const isZ = kind === "zptc", o = isZ ? R.total.z : R.total.m, dec = isZ ? R.total.zd : R.total.md, tot = isZ ? R.total.zt : R.total.mt, K = o.TDP + o.JSP + o.BJP;
    const cols = "minmax(0,1.5fr) repeat(5,minmax(0,.5fr)) minmax(0,.7fr)";
    const rows = R.list.map((x) => { const v = isZ ? x.z : x.m; return `<div class="lb-row" style="--cols:${cols}"><span class="lb-name"><b>${esc(x.te)}</b><small>${esc(x.name)}</small></span>${c5(v)}<span class="lb-tot">${nf(isZ ? x.zd : x.md)}<small>/${nf(isZ ? x.zt : x.mt)}</small></span></div>`; }).join("");
    return strip([["కూటమి · Kutami", nf(K), "var(--TDP)", `టీడీపీ ${nf(o.TDP)} · జనసేన ${nf(o.JSP)} · బీజేపీ ${nf(o.BJP)}`], ["వైసీపీ · YSRCP", nf(o.YSRCP), "var(--YSRCP)", ""], ["ఇతరులు · Others", nf(o.O), "var(--OTH)", ""], ["తేలినవి · Declared", nf(dec), "", `of ${nf(tot)}`]])
      + `<h3 class="lb-h">జిల్లాల వారీ · District-wise</h3><div class="lb-list"><div class="lb-row lb-hd" style="--cols:${cols}"><span>జిల్లా · District</span>${th5()}<span class="lb-tot">తేలినవి</span></div>${rows}</div>`;
  }

  // ---------- mayors and corporations ----------
  function mayors(U) {
    const T = U.T, corps = U.rows.filter((b) => b.type === "C");
    const cols = "minmax(0,1.5fr) minmax(0,.9fr) repeat(3,minmax(0,.6fr)) minmax(0,.8fr)";
    const heads = (t) => { const o = T.heads[t]; return sum5(o); };
    const hrow = (n, t) => `<div class="lb-row" style="--cols:${"minmax(0,1.6fr) repeat(5,minmax(0,.5fr)) minmax(0,.6fr)"}"><span class="lb-name"><b>${n}</b></span>${c5(T.heads[t])}<span class="lb-tot">${T.pend[t] || "—"}</span></div>`;
    const all = e5(); for (const t of ["C", "M", "NP"]) for (const p of P5) all[p] += T.heads[t][p];
    const crow = (b) => { const p = b.hp; return `<div class="lb-row" style="--cols:${cols}"><span class="lb-name"><b>${esc(window.AP_TE?.bodies?.[b.id] || b.name)}</b><small>${esc(b.name)} · ${b.wards} డివిజన్లు</small></span><span class="lb-tot">${p ? `<span class="lb-chip" style="--c:${COL[p]}">${PN[p][0]}</span>` : `<span class="lb-wait">ఎదురుచూపు</span>`}</span><span class="lb-n5${b.w.K ? "" : " z"}" style="color:var(--TDP)">${nf(b.w.K)}</span><span class="lb-n5${b.w.Y ? "" : " z"}" style="color:var(--YSRCP)">${nf(b.w.Y)}</span><span class="lb-n5${b.w.O ? "" : " z"}" style="color:var(--OTH)">${nf(b.w.O)}</span><span class="lb-tot">${nf(b.declared)}<small>/${nf(b.wards)}</small></span></div>`; };
    const hcols = "minmax(0,1.6fr) repeat(5,minmax(0,.5fr)) minmax(0,.6fr)";
    return strip([["మేయర్ / చైర్‌పర్సన్ · Heads won", nf(sum5(all)), "", `of ${U.rows.length}`], ["కూటమి · Kutami", nf(all.TDP + all.JSP + all.BJP), "var(--TDP)", `టీడీపీ ${all.TDP} · జనసేన ${all.JSP} · బీజేపీ ${all.BJP}`], ["వైసీపీ · YSRCP", nf(all.YSRCP), "var(--YSRCP)", ""], ["ఇతరులు · Others", nf(all.O), "var(--OTH)", ""]])
      + `<div class="lb-list"><div class="lb-row lb-hd" style="--cols:${hcols}"><span></span>${th5()}<span class="lb-tot">మిగిలినవి</span></div>${hrow(`కార్పొరేషన్లు · Corporations (${T.n.C})`, "C")}${hrow(`మున్సిపాలిటీలు · Municipalities (${T.n.M})`, "M")}${hrow(`నగర పంచాయతీలు · Nagar Panchayats (${T.n.NP})`, "NP")}</div>
      <h3 class="lb-h">కార్పొరేషన్ల వారీ · Corporation-wise <small>మేయర్ పార్టీ · డివిజన్లు (కూటమి · వైసీపీ · ఇతరులు)</small></h3>
      <div class="lb-list"><div class="lb-row lb-hd" style="--cols:${cols}"><span>కార్పొరేషన్ · Corporation</span><span class="lb-tot">మేయర్ · Mayor</span><span class="lb-ph" style="color:var(--TDP)">కూటమి</span><span class="lb-ph" style="color:var(--YSRCP)">వైసీపీ</span><span class="lb-ph" style="color:var(--OTH)">ఇతరులు</span><span class="lb-tot">తేలినవి</span></div>${corps.map(crow).join("")}</div>`;
  }

  // ---------- page ----------
  let P3 = null;
  const st = { tab: "gp" };
  function draw() {
    const tabs = [["gp", "పంచాయతీలు", "Panchayats"], ["mptc", "ఎంపీటీసీ", "MPTC"], ["zptc", "జడ్పీటీసీ", "ZPTC"], ["mayor", "మేయర్ · కార్పొరేషన్లు", "Mayors & corporations"]];
    let body = "";
    if (!window.LB.ready) body = `<p class="lb-empty">లోడ్ అవుతోంది… · Loading…</p>`;
    else if (st.tab === "gp") body = panchayats();
    else if (st.tab === "mayor") body = mayors(urban());
    else body = parishad(st.tab, rural(window.LB.D));
    root.innerHTML = `<div class="wrap lb"><div class="lb-top"><p class="eyebrow">Andhra Pradesh · Local bodies 2026</p><h2>స్థానిక సంస్థల ఫలితాలు <span class="lb-en">Local body results · overview</span></h2>
      <p class="muted">పంచాయతీలు మూడు దశల్లో (26, 29 నవంబర్, 2 డిసెంబర్), ఎంపీటీసీ · జడ్పీటీసీ 7 నవంబర్, పట్టణాలు 3 నవంబర్ · 30 నవంబర్. Totals only: no candidate names. <a href="about.html">About us</a></p></div>
      <div class="lb-tabs" role="tablist">${tabs.map(([k, te, en]) => `<button type="button" role="tab" data-t="${k}" aria-selected="${st.tab === k}">${te} <small>${en}</small></button>`).join("")}</div><div id="lbBody">${body}</div></div>`;
  }
  root.addEventListener("click", (e) => { const t = e.target.closest("[data-t]"); if (t) { st.tab = t.dataset.t; draw(); } });
  const gp = fetch(`live/gp.json?t=${Math.floor(Date.now() / 60000)}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const p3 = fetch(`live/phase3.json?t=${Math.floor(Date.now() / 60000)}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  draw();
  setInterval(() => { if (!window.LB.ready) return; fetch(`live/phase3.json?t=${Date.now()}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((p) => { if (p && JSON.stringify(p) !== JSON.stringify(P3)) { P3 = p; draw(); } }).catch(() => {}); }, 60000);
  Promise.all([load(), gp, p3]).then(([d, g, p]) => { P3 = p; window.LB.D = d; window.LB.ready = true; GP = g || { gp: [] }; draw(); });
})();
