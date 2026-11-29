// Map pop-up: tap a district on the map -> pop-up with its mandals -> tap a mandal -> its panchayats and Sarpanch results.
// Uses the live data of panchayat.js (window.PL) and refreshes itself whenever the data refreshes.
(() => {
  const P = window.PL; if (!P) return;
  const { DISTS, COL, SIDE, nf, esc, mName, tally, inPhase } = P, $ = (s) => document.querySelector(s);
  const PT = { TDP: "టీడీపీ", JSP: "జనసేన", BJP: "బీజేపీ", YSRCP: "వైసీపీ", INC: "కాంగ్రెస్", INDEPENDENT: "స్వతంత్రులు" };
  const nm = (g) => g[9] || g[2], short = (k) => SIDE[k].split(" ")[0];
  const S = { d: null, m: null, q: "", note: "" };

  const css = document.createElement("style");
  css.textContent = `
.pp-back{position:fixed;inset:0;z-index:90;background:rgba(17,24,39,.55);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px}
.pp-back[hidden]{display:none}
.pp{background:#fff;width:min(920px,100%);max-height:min(88vh,860px);border-radius:24px;box-shadow:0 30px 80px #0006;display:flex;flex-direction:column;overflow:hidden;font-family:"Anek Telugu","Inter Tight",system-ui,sans-serif;color:#111827}
.pp-head{padding:18px 22px 14px;border-bottom:1px solid #eceef3;position:relative;background:linear-gradient(180deg,#fffaf0,#fff)}
.pp-x{position:absolute;right:14px;top:12px;width:40px;height:40px;border-radius:50%;border:0;background:#f1f3f7;font-size:24px;line-height:1;cursor:pointer;color:#111827}
.pp-x:hover{background:#e3e6ee}
.pp-crumb{font:700 14px "Inter Tight",sans-serif;color:#667085;display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-height:22px}
.pp-crumb button{border:0;background:none;color:#b97800;font:inherit;font-weight:800;cursor:pointer;padding:0}
.pp-crumb button:hover{text-decoration:underline}
.pp-head h3{font-size:34px;font-weight:800;line-height:1.3;margin:2px 44px 6px 0}
.pp-head h3 small{font:600 17px "Inter Tight",sans-serif;color:#667085;margin-left:8px}
.pp-tally{display:flex;gap:10px;flex-wrap:wrap}
.pp-tally span{border-radius:12px;padding:6px 14px;background:#f4f5f8;font-weight:700;font-size:15px;line-height:1.25;display:flex;flex-direction:column}
.pp-tally span b{font:800 24px "Inter Tight",sans-serif;line-height:1.1}
.pp-tally .k b{color:${COL.K}}.pp-tally .y b{color:${COL.Y}}.pp-tally .o b{color:${COL.O}}
.pp-shbtn{all:unset;cursor:pointer;margin-top:10px;background:#111827;color:#fff;border-radius:99px;padding:7px 18px;font:800 15px "Anek Telugu","Inter Tight",sans-serif;display:inline-block}.pp-shbtn:hover{background:#d7263d}.pp-tools{padding:12px 22px 4px}
.pp-tools input{width:100%;font:600 17px "Anek Telugu","Inter Tight",sans-serif;padding:11px 16px;border:2px solid #e1e4ec;border-radius:14px;outline:none;background:#fafbfc}
.pp-tools input:focus{border-color:#d4a000;background:#fff}
.pp-body{overflow:auto;padding:10px 22px 22px;-webkit-overflow-scrolling:touch}
.pp-hint{font-weight:700;font-size:15px;color:#667085;margin:4px 0 10px}
.pp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.pp-m{all:unset;box-sizing:border-box;cursor:pointer;border:2px solid #eceef3;border-radius:16px;padding:11px 14px 12px;background:#fff;display:block;transition:.15s}
.pp-m:hover,.pp-m:focus-visible{border-color:#d4a000;box-shadow:0 6px 18px #d4a00033;transform:translateY(-1px)}
.pp-m b{display:flex;justify-content:space-between;gap:8px;font-weight:800;font-size:19px;line-height:1.3}
.pp-m b i{font:700 13px "Inter Tight",sans-serif;font-style:normal;color:#667085;white-space:nowrap;align-self:center}
.pp-bar{display:flex;height:9px;border-radius:9px;overflow:hidden;background:#eceef3;margin:7px 0 6px}
.pp-bar s{display:block}
.pp-m small{display:flex;gap:10px;font:800 14px "Inter Tight",sans-serif}
.pp-list{display:flex;flex-direction:column;gap:8px}
.pp-r{display:grid;grid-template-columns:8px 1fr auto auto;gap:12px;align-items:center;border:1px solid #eceef3;border-radius:14px;padding:10px 14px 10px 0;overflow:hidden;background:#fff}
.pp-r i{align-self:stretch;background:var(--c)}
.pp-r.w{opacity:.7}.pp-st{all:unset;cursor:pointer;font-size:26px;line-height:1;color:#d4a000;padding:4px 6px}.pp-st:hover{transform:scale(1.2)}.pp-note{background:#eefaf3;border:1px solid #bfe8cf;color:#14633a;border-radius:12px;padding:8px 12px;font-weight:700;font-size:15px;margin:2px 0 8px}
.pp-r b{display:block;font-weight:800;font-size:19px;line-height:1.3}
.pp-r em{font-style:normal;display:block;font-weight:600;font-size:15px;color:#475467;line-height:1.3}
.pp-r .s{text-align:right;font-weight:800;font-size:15px;line-height:1.3;color:var(--c)}
.pp-r .s small{display:block;font:700 13px "Anek Telugu","Inter Tight",sans-serif;color:#667085}
.pp-empty{padding:30px 10px;text-align:center;color:#667085;font-weight:700}
.pp-sum{display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap}
.pp-sum button{all:unset;cursor:pointer;border:2px solid #e1e4ec;border-radius:99px;padding:3px 14px;font-weight:800;font-size:15px}
.pp-sum button[aria-pressed=true]{background:#111827;color:#fff;border-color:#111827}
.pl-mapcue{font-weight:800;font-size:17px;line-height:1.4;margin:0 0 8px;color:#b97800;display:flex;gap:8px;align-items:center}
.pl-mapcue:before{content:"👆"}
.pl-map .mp{cursor:pointer}
@media(max-width:640px){.pp-back{padding:0;align-items:flex-end}.pp{border-radius:22px 22px 0 0;max-height:92vh;width:100%}.pp-head h3{font-size:28px}.pp-grid{grid-template-columns:1fr 1fr}.pp-m b{font-size:17px}.pp-body{padding:8px 14px 18px}.pp-head,.pp-tools{padding-left:14px;padding-right:14px}}
`;
  document.head.appendChild(css);

  const back = document.createElement("div"); back.className = "pp-back"; back.hidden = true;
  back.innerHTML = `<div class="pp" role="dialog" aria-modal="true" aria-label="District results"><div class="pp-head"><button class="pp-x" type="button" aria-label="Close">×</button><div class="pp-crumb" id="ppCrumb"></div><h3 id="ppTitle"></h3><div class="pp-tally" id="ppTally"></div><button type="button" class="pp-shbtn" id="ppShare"></button></div><div class="pp-tools"><input id="ppQ" type="search" autocomplete="off" /></div><div class="pp-body" id="ppBody"></div></div>`;
  document.body.appendChild(back);

  const rowsOf = (d, m) => P.data().gp.filter((g) => g[0] === d && (!m || g[1] === m) && inPhase(g));
  const tallyBox = (o) => `<span><small>ప్రకటించినవి</small><b>${nf(o.done)} <small style="font:600 14px 'Inter Tight'">/ ${nf(o.total)}</small></b></span><span class="k"><small>కూటమి</small><b>${nf(o.K)}</b></span><span class="y"><small>వైసీపీ</small><b>${nf(o.Y)}</b></span><span class="o"><small>ఇతరులు</small><b>${nf(o.O)}</b></span>`;
  const bar = (o) => { const t = Math.max(1, o.total); return `<div class="pp-bar"><s style="width:${(o.K / t) * 100}%;background:${COL.K}"></s><s style="width:${(o.Y / t) * 100}%;background:${COL.Y}"></s><s style="width:${(o.O / t) * 100}%;background:${COL.O}"></s></div>`; };

  function render() {
    if (back.hidden || !S.d) return;
    const dd = DISTS.find((x) => x.id === S.d), q = S.q.trim().toLowerCase(), crumb = $("#ppCrumb"), body = $("#ppBody"), inp = $("#ppQ");
    if (!S.m) {
      const rows = rowsOf(S.d), by = {}; rows.forEach((g) => (by[g[1]] ||= []).push(g));
      crumb.innerHTML = `<span>ఆంధ్రప్రదేశ్</span> › <b>${esc(dd.te)}</b>`;
      $("#ppTitle").innerHTML = `${esc(dd.te)}<small>${esc(dd.name)}</small>`; $("#ppTally").innerHTML = tallyBox(tally(rows));
      $("#ppShare").textContent = "📤 జిల్లా ఫలితాలు షేర్ చేయండి · Share district"; inp.placeholder = "🔍 మండలం వెతకండి · Find your mandal"; inp.style.display = "";
      let ms = Object.keys(by).map((m) => ({ m, n: mName(S.d, m), o: tally(by[m]) })).sort((a, b) => a.n.localeCompare(b.n, "te"));
      if (q) ms = ms.filter((x) => `${x.n} ${x.m}`.toLowerCase().includes(q));
      body.innerHTML = (S.note ? `<p class="pp-note">${S.note}</p>` : "") + `<p class="pp-hint">మీ మండలాన్ని నొక్కండి · Tap your mandal to see its results</p>` + (ms.length ? `<div class="pp-grid">${ms.map((x) => `<button type="button" class="pp-m" data-m="${esc(x.m)}"><b><span>${esc(x.n)}</span><i>${nf(x.o.done)}/${nf(x.o.total)}</i></b>${bar(x.o)}<small><span style="color:${COL.K}">${nf(x.o.K)}</span><span style="color:${COL.Y}">${nf(x.o.Y)}</span><span style="color:${COL.O}">${nf(x.o.O)}</span></small></button>`).join("")}</div>` : `<div class="pp-empty">మండలం దొరకలేదు · No mandal found</div>`);
    } else {
      const rows = rowsOf(S.d, S.m);
      crumb.innerHTML = `<span>ఆంధ్రప్రదేశ్</span> › <button type="button" data-up="1">${esc(dd.te)}</button> › <b>${esc(mName(S.d, S.m))}</b>`;
      $("#ppTitle").innerHTML = `${esc(mName(S.d, S.m))}<small>మండలం · ${esc(dd.te)}</small>`; $("#ppTally").innerHTML = tallyBox(tally(rows));
      $("#ppShare").textContent = "📤 మండల ఫలితాలు షేర్ చేయండి · Share mandal"; inp.placeholder = "🔍 గ్రామం / సర్పంచ్ పేరు వెతకండి · Find village or sarpanch"; inp.style.display = "";
      const GP = P.data().gp;
      let L = [...rows].sort((a, b) => (!!b[4] - !!a[4]) || nm(a).localeCompare(nm(b), "te"));
      if (q) L = L.filter((g) => `${g[2]} ${g[9] || ""} ${g[5] || ""}`.toLowerCase().includes(q));
      body.innerHTML = `<div class="pp-list">${L.length ? L.map((g) => { const k = g[4], c = k ? COL[k] : "#cdd2dc", party = g[10] && k !== "Y" ? PT[g[10]] || g[10] : "", st = g[7] === "unopposed" ? "ఏకగ్రీవం" : g[7] === "lead" ? "ముందంజ" : "";
        return `<div class="pp-r ${k ? "" : "w"}" style="--c:${c}"><i></i><div><b>${esc(nm(g))}</b><em>${k ? esc(g[5]) || "సర్పంచ్ పేరు త్వరలో" : "ఫలితం ఇంకా రాలేదు · awaiting"}</em></div><button type="button" class="pp-st" data-sv="${esc(g[0] + "|" + g[1] + "|" + g[2])}" aria-label="Save" title="Save my village">${window.PMINE?.has(g) ? "★" : "☆"}</button><div class="s">${k ? short(k) + (party ? " · " + esc(party) : "") : "—"}<small>${k ? [st, g[6] ? "మెజారిటీ " + nf(g[6]) : ""].filter(Boolean).join(" · ") : ""}</small>${k ? `<button type="button" class="pp-sh" data-sh="${GP.indexOf(g)}">📤 షేర్</button>` : ""}</div></div>`; }).join("") : `<div class="pp-empty">ఏదీ దొరకలేదు · No match</div>`}</div>`;
    }
  }
  function open(d, m, note) { S.d = d; S.m = m || null; S.q = ""; S.note = note || ""; $("#ppQ").value = ""; back.hidden = false; document.body.style.overflow = "hidden"; render(); $(".pp-body").scrollTop = 0; }
  function close() { back.hidden = true; document.body.style.overflow = ""; }

  back.addEventListener("click", (e) => {
    if (e.target === back || e.target.closest(".pp-x")) return close();
    const m = e.target.closest("[data-m]"); if (m) { S.m = m.dataset.m; S.q = ""; $("#ppQ").value = ""; render(); $(".pp-body").scrollTop = 0; return; }
    if (e.target.closest("[data-up]")) { S.m = null; S.q = ""; $("#ppQ").value = ""; render(); }
  });
  $("#ppQ").addEventListener("input", (e) => { S.q = e.target.value; render(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !back.hidden) { if (S.m) { S.m = null; S.q = ""; $("#ppQ").value = ""; render(); } else close(); } });
  // a tap on a district opens the pop-up (instead of the old selection strip)
  document.addEventListener("click", (e) => { const p = e.target.closest?.("#plMap .mp"); if (!p) return; e.stopImmediatePropagation(); e.preventDefault(); open(p.dataset.d); }, true);
  // keep the pop-up live: re-render when the page refreshes its data
  const draw = window.PLM?.draw; if (draw) window.PLM.draw = function () { draw.apply(this, arguments); render(); };
  // a cue above the map
  const h = document.querySelector(".pl-mapsec h2"); if (h) h.insertAdjacentHTML("afterend", `<p class="pl-mapcue"><span>మీ జిల్లాను నొక్కండి → మండలం ఎంచుకోండి → ఫలితాలు<br><small style="font:600 14px 'Inter Tight';color:#667085">Tap your district → pick your mandal → see results</small></span></p>`);
  window.PPOP = { open, close, render, state: () => ({ d: S.d, m: S.m }) };
})();
