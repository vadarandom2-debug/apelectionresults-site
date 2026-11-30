// Corporation results page. Reads live/corp.json (written every ~10 s by the GitHub job live-corp.yml / scripts/fast-update-corp.sh from ETV Bharat)
// straight from the repo; if that copy is stale it also tries ETV Bharat's feed directly. Shape: { updated, corps:[{id,en,te,district,total,mayor,divs:[[n,side,party,cand_te,cand_en,status]]}] }
(() => {
  const RAW = "https://raw.githubusercontent.com/vadarandom2-debug/apelectionresults-site/main/live/corp.json";
  const ETV = "https://d1cbf5vryixueg.cloudfront.net";
  const COL = { K: "#e0a200", Y: "#1d5fc4", O: "#8a63d2" };
  const SIDE = { K: ["కూటమి", "Kutami"], Y: ["వైఎస్సార్సీపీ", "YSRCP"], O: ["ఇతరులు", "Others"] };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let data = null, kind = "A", sel = "", seen = new Set(), first = true, lastOk = 0, mayorOk = {};
  const KUT = ["TDP", "JANASENA", "JSP", "BJP", "NDA", "KUTAMI"];
  const side = (p) => { const x = String(p || "").toUpperCase().trim(); return !x ? "" : KUT.includes(x) ? "K" : x === "YSRCP" ? "Y" : "O"; };
  const pty = (p) => { const x = String(p || "").toUpperCase().trim(); return x === "JANASENA" ? "JSP" : x === "INDEPENDENT" ? "IND" : x; };
  const nz = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const getJ = async (u, ms = 12000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { signal: c.signal, cache: "no-store" }); return r.ok ? await r.json() : null; } catch { return null; } finally { clearTimeout(t); } };

  // direct from ETV (fallback when the repo copy is older than 2 minutes or missing); same mapping as scripts/live-corp.mjs, without hand overrides
  async function fromEtv() {
    const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const idx = await getJ(`${ETV}/${day}/latest.json?_=${Date.now()}`); if (!idx) return null;
    const pull = async (k) => { const p = [...(idx[k] || [])].sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)))[0]; return p ? await getJ(p.directory) : null; };
    const [w, m] = await Promise.all([pull("pointers-by-division_ward"), pull("pointers-by-mayor_chairperson")]); if (!w?.Corporate && !w?.Muncipality) return null;
    const map = new Map(), mk = (en, te, d, kd) => { const k = nz(en); if (!map.has(k)) map.set(k, { id: k, kind: kd, en, te, district: d || "", total: 0, mayor: { status: "", party: "", side: "", cand_te: "", cand_en: "", photo: "" }, divs: [] }); return map.get(k); };
    for (const [K, kd] of [["Corporate", "C"], ["Muncipality", "M"]]) {
      for (const r of m?.[K]?.Results || []) { const c = mk(r.name_in_english, r.name_in_local, r.district_in_local, kd), done = /^(Won|Lead)$/i.test(r.status_in_english || "") && r.party_in_english; c.mayor = { status: done ? r.status_in_english.toLowerCase() : "", party: done ? pty(r.party_in_english) : "", side: done ? side(r.party_in_english) : "", cand_te: r.candidate_in_local || "", cand_en: r.candidate_in_english || "", photo: /noimg/.test(r.candidate_photo || "") ? "" : r.candidate_photo || "" }; }
      for (const r of w?.[K]?.Results || []) { const q = r.munciplaity_corporation || {}, c = mk(q.name_in_english, q.name_in_local, q.district_in_local, kd), done = /^(Won|Lead)$/i.test(r.status_in_english || "") && r.party_in_english; c.divs.push([Number(r.code) || c.divs.length + 1, done ? side(r.party_in_english) : "", done ? pty(r.party_in_english) : "", done ? r.candidate_in_local || "" : "", done ? r.candidate_in_english || "" : "", done ? r.status_in_english.toLowerCase() : "", done && !/noimg/.test(r.candidate_photo || "") ? r.candidate_photo || "" : ""]); }
    }
    for (const c of map.values()) { c.divs.sort((a, b) => a[0] - b[0]); c.total = c.divs.length; }
    return { updated: new Date().toISOString(), corps: [...map.values()] };
  }

  async function load() {
    let j = null;
    if (!/[?&]local/.test(location.search)) {
      const q = `?t=${Math.floor(Date.now() / 5000)}`, [a, b] = await Promise.all([getJ(RAW + q), getJ(RAW.replace("/main/", "/refs/heads/main/") + q)]);
      j = a && b ? (Date.parse(b.updated) >= Date.parse(a.updated) ? b : a) : a || b;
    }
    if (!j?.corps?.length) j = await getJ(`live/corp.json?t=${Math.floor(Date.now() / 5000)}`);
    for (const c of j?.corps || []) { c.mayor.photo = ""; for (const d of c.divs) d[6] = ""; }
    const age = j ? Date.now() - Date.parse(j.updated) : 1e12;
    // the job only rewrites the file when numbers change, so "updated" can be old on a quiet minute: only go direct if it is very old or missing
    if (!j?.corps?.length || age > 6 * 60 * 1000) { const e = await fromEtv(); if (e?.corps?.length && (!j?.corps?.length || count(e) >= count(j))) j = e; }
    if (j?.corps?.length) { data = j; lastOk = Date.now(); render(); }
    tickAge();
  }
  const view = () => (data?.corps || []).filter((c) => kind === "A" || (c.kind || "C") === kind).sort((a, b) => ((a.kind || "C") === "C" ? 0 : 1) - ((b.kind || "C") === "C" ? 0 : 1));
  const isM = (c) => c.kind === "M";
  const count = (d) => d.corps.reduce((n, c) => n + c.divs.filter((x) => x[1]).length + (c.mayor.status ? 1 : 0), 0);
  const tally = (c) => { const t = { K: 0, Y: 0, O: 0, by: {} }; for (const d of c.divs) if (d[1]) { t[d[1]]++; t.by[d[2]] = (t.by[d[2]] || 0) + 1; } return t; };

  function mayorHtml(c) {
    const m = c.mayor, col = COL[m.side] || "#445", label = m.status === "won" ? "గెలుపు · WON" : m.status === "lead" ? "ఆధిక్యం · LEAD" : "వెయిటింగ్ · Awaiting";
    const who = m.cand_te || m.cand_en;
    return `<div class="mayor" style="--c:${col}">${m.photo ? `<img src="${esc(m.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<div><span>${isM(c) ? "చైర్‌పర్సన్ · Chairperson" : "మేయర్ · Mayor"}</span><b>${who ? esc(who) : "—"}</b>${m.party ? `<span>${esc(m.party)}${m.margin ? ` · ${m.status === "won" ? "మెజారిటీ" : "ఆధిక్యం"} ${Number(m.margin).toLocaleString("en-IN")}` : ""}</span>` : ""}</div><em class="st ${m.status}">${label}</em></div>`;
  }
  function chips(t) {
    const order = ["TDP", "JSP", "BJP", "YSRCP", "IND"], cl = { TDP: COL.K, JSP: "#e8232a", BJP: "#ff9933", YSRCP: COL.Y, IND: COL.O };
    const keys = [...order.filter((k) => t.by[k]), ...Object.keys(t.by).filter((k) => !order.includes(k))];
    return keys.map((k) => `<span class="chip" style="--c:${cl[k] || COL.O}"><u></u>${esc(k)} ${t.by[k]}</span>`).join("") || `<span class="chip">ఇంకా లేవు · none yet</span>`;
  }
  function card(c) {
    const t = tally(c), n = c.total || c.divs.length, dec = t.K + t.Y + t.O, pc = (v) => (n ? (v / n) * 100 : 0).toFixed(2), maj = Math.floor(n / 2) + 1;
    return `<article class="cc${c.id === sel ? " on" : ""}" data-id="${c.id}"><h3>${esc(c.te || c.en)}<small>${esc(c.en)} · ${n} ${isM(c) ? "wards" : "divisions"} · majority ${maj}</small></h3>${mayorHtml(c)}
      <div class="bar" title="Kutami ${t.K} · YSRCP ${t.Y} · Others ${t.O}"><i style="width:${pc(t.K)}%;background:${COL.K}"></i><i style="width:${pc(t.Y)}%;background:${COL.Y}"></i><i style="width:${pc(t.O)}%;background:${COL.O}"></i><b class="mid" style="left:${(maj / n) * 100}%"></b></div>
      <div class="chips"><span class="chip" style="--c:${COL.K}"><u></u>కూటమి ${t.K}</span><span class="chip" style="--c:${COL.Y}"><u></u>YSRCP ${t.Y}</span><span class="chip" style="--c:${COL.O}"><u></u>ఇతరులు ${t.O}</span></div>
      <div class="prog"><span>ప్రకటించినవి ${dec}/${n}</span><span>${n ? Math.round((dec / n) * 100) : 0}%</span></div></article>`;
  }
  function score() {
    const T = { K: 0, Y: 0, O: 0, n: 0, dec: 0, my: { K: 0, Y: 0, O: 0 }, mdec: 0 };
    for (const c of view()) { const t = tally(c); T.K += t.K; T.Y += t.Y; T.O += t.O; T.n += c.total || c.divs.length; if (c.mayor.side) { T.my[c.mayor.side]++; T.mdec++; } }
    T.dec = T.K + T.Y + T.O;
    const tile = (k, v, l) => `<div class="sc" style="--c:${COL[k]}"><div class="t">${SIDE[k][0]} <small>${SIDE[k][1]}</small></div><div class="n">${v}</div><div class="s">${l}</div></div>`;
    $("cpScore").innerHTML = ["K", "Y", "O"].map((k) => tile(k, T[k], `వార్డులు/డివిజన్లు · Heads: ${T.my[k]}`)).join("") + `<div class="sc" style="--c:#93a0bd"><div class="t">ప్రకటించినవి <small>Declared</small></div><div class="n">${T.dec}<span style="font-size:.4em;color:var(--mut)"> / ${T.n}</span></div><div class="s">హెడ్ పోస్టులు ${T.mdec}/${view().length}</div></div>`;
  }
  function detail() {
    const vw = view(), c = vw.find((x) => x.id === sel) || vw[0]; if (!c) return; sel = c.id;
    $("cpDetail").hidden = false;
    $("cpTabs").innerHTML = vw.map((x) => `<button type="button" role="tab" data-id="${x.id}" aria-selected="${x.id === sel}">${esc(x.te || x.en)}</button>`).join("");
    const t = tally(c), n = c.total || c.divs.length;
    const tiles = c.divs.map((d) => { const k = `${c.id}|${d[0]}`, fresh = d[1] && !first && !seen.has(k); if (d[1]) seen.add(k); return `<div class="tl ${d[1]}${d[2] ? " p-" + esc(d[2]) : ""}${fresh ? " new" : ""}" title="${esc(`Division ${d[0]}${d[3] ? " · " + d[3] : ""}${d[2] ? " · " + d[2] : ""}`)}">${d[0]}${d[2] ? `<small>${esc(d[2])}</small>` : ""}</div>`; }).join("");
    const done = c.divs.filter((d) => d[1]).reverse();
    $("cpBody").innerHTML = `<div class="dv-head"><h2>${esc(c.te || c.en)} <small>${esc(c.en)}</small></h2><button type="button" class="shbtn" data-share="one">🖼️ ఇమేజ్‌గా షేర్ <small>Share image</small></button><div class="legend">${["K", "Y", "O"].map((k) => `<span style="--c:${COL[k]}"><u></u>${SIDE[k][0]} ${t[k]}</span>`).join("")}<span><u style="background:#1b2338;border:1px dashed #2f3b58"></u>వెయిటింగ్ ${n - t.K - t.Y - t.O}</span></div></div>${mayorHtml(c)}
      <div class="cols"><div><div class="grid">${tiles}</div></div><div class="list"><h4>తాజా ఫలితాలు · Declared divisions (${done.length})</h4>${done.map((d) => `<div class="row"><span class="dn">#${d[0]}</span>${d[6] ? `<img class="av" src="${esc(d[6])}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : `<span class="av"></span>`}<span class="nm">${esc(d[3] || d[4] || "—")}${d[4] && d[3] ? `<small>${esc(d[4])}</small>` : ""}</span><span class="pt ${d[1]}${d[2] === "JSP" || d[2] === "BJP" ? " p-" + d[2] : ""}" style="--c:${COL[d[1]]}">${esc(d[2])}</span></div>`).join("") || `<p class="empty">ఇంకా ఫలితాలు రాలేదు · No division declared yet</p>`}</div></div>`;
  }
  function overview() {
    const row = (k, te, en) => {
      const L = data.corps.filter((c) => (c.kind || "C") === k), w = L.filter((c) => c.mayor.status === "won"), l = L.filter((c) => c.mayor.status === "lead"), p = L.length - w.length - l.length, by = (a, x) => a.filter((c) => c.mayor.side === x).length;
      const seg = (n, cls) => (L.length ? `<i class="${cls}" style="width:${(n / L.length) * 100}%"></i>` : "");
      return `<div class="ov"><div class="ovh"><b>${te}</b> <small>${en}</small><span>${L.length}</span></div><div class="ovbar">${seg(w.length, "w")}${seg(l.length, "l")}${seg(p, "p")}</div><div class="ovn"><span class="w"><b>${w.length}</b> గెలుపు <small>Declared won</small></span><span class="l"><b>${l.length}</b> ఆధిక్యం <small>Leading</small></span><span class="p"><b>${p}</b> పెండింగ్ <small>Pending</small></span></div><div class="ovs">గెలిచినవారిలో · Won: <u style="--c:${COL.K}"></u>కూటమి ${by(w, "K")} <u style="--c:${COL.Y}"></u>YSRCP ${by(w, "Y")} <u style="--c:${COL.O}"></u>ఇతరులు ${by(w, "O")}</div></div>`;
    };
    $("cpOver").innerHTML = row("C", "కార్పొరేషన్లు · మేయర్", "Corporations · Mayor") + row("M", "మున్సిపాలిటీలు · చైర్‌పర్సన్", "Municipalities · Chairperson") + `<div class="ovshare"><button type="button" class="shbtn" data-share="ov">🖼️ ఓవర్‌వ్యూ ఇమేజ్‌గా షేర్ <small>Share overview as image</small></button></div>`;
  }
  function render() { const n = (k) => data.corps.filter((c) => (c.kind || "C") === k).length; $("cpKind").innerHTML = [["A", "అన్నీ", "All", data.corps.length], ["C", "కార్పొరేషన్లు", "Corporations", n("C")], ["M", "మున్సిపాలిటీలు", "Municipalities", n("M")]].map(([k, te, en, v]) => `<button type="button" data-kind="${k}" aria-pressed="${k === kind}">${te} <small>${en}</small> <b>${v}</b></button>`).join(""); overview(); score(); $("cpCards").innerHTML = view().map(card).join(""); detail(); first = false; }

  document.addEventListener("click", (e) => {
    const kb = e.target.closest("[data-kind]"); if (kb && data) { kind = kb.dataset.kind; sel = ""; render(); return; }
    const a = e.target.closest("[data-id]"); if (a && data) { sel = a.dataset.id; render(); if (a.classList.contains("cc")) $("cpDetail").scrollIntoView({ behavior: "smooth", block: "start" }); }
    if (e.target.closest("#cpRefresh")) load();
  });
  function tickAge() {
    $("cpClock").textContent = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" }) + " IST";
    const s = lastOk ? Math.round((Date.now() - lastOk) / 1000) : null, live = s !== null && s < 90;
    $("cpAge").textContent = s === null ? "లోడ్ అవుతోంది… Loading" : `${s} సెకన్ల క్రితం చెక్ చేశాం · checked ${s}s ago`;
    $("cpLive").classList.toggle("off", !live); $("cpLiveT").textContent = live ? "LIVE" : "RECONNECTING";
  }
  window.CPX = { get: () => ({ data, kind, sel }), view, tally };
  setInterval(tickAge, 1000); setInterval(load, 10000); load();
})();
