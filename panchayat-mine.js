// "My villages" (a star on any panchayat, kept on this phone only) and "Find my area" (the phone's location opens its district pop-up).
// Nothing is sent anywhere: the saved list lives in this browser's localStorage and the location is used only inside the page.
(() => {
  const P = window.PL; if (!P) return;
  const { COL, SIDE, nf, esc, mName, DISTS } = P, $ = (s) => document.querySelector(s);
  const dTe = Object.fromEntries(DISTS.map((d) => [d.id, d.te])), PT = { TDP: "టీడీపీ", JSP: "జనసేన", BJP: "బీజేపీ", YSRCP: "వైసీపీ", INC: "కాంగ్రెస్", INDEPENDENT: "స్వతంత్రులు" };
  const nm = (g) => g[9] || g[2], kk = (g) => g[0] + "|" + g[1] + "|" + g[2], side = (g) => SIDE[g[4]].split(" ")[0] + (g[10] && g[4] !== "Y" ? " · " + (PT[g[10]] || g[10]) : "");
  const LS = "pl-mine";
  const load = () => { try { const a = JSON.parse(localStorage.getItem(LS) || "[]"); return Array.isArray(a) ? a.slice(0, 60) : []; } catch { return []; } };
  const save = (a) => { try { localStorage.setItem(LS, JSON.stringify(a)); } catch {} };
  let mine = load(), was = new Map(); // was: key -> declared when last seen

  const css = document.createElement("style");
  css.textContent = `
.pl-quick{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0}
.pl-quick button{all:unset;cursor:pointer;border-radius:99px;padding:9px 18px;font:800 15px/1.2 "Anek Telugu","Inter Tight",sans-serif;background:#111827;color:#fff;display:inline-flex;gap:8px;align-items:center}
.pl-quick button.race{background:#d7263d}.pl-quick button.loc{background:#fff;color:#111827;border:2px solid #111827}
.pl-quick button:hover{filter:brightness(1.15)}
.pl-quick small{flex-basis:100%;font:600 12px "Inter Tight",sans-serif;color:#667085}
.pl-mine{margin:12px 0 6px;border:2px solid #d4a000;border-radius:20px;background:linear-gradient(180deg,#fffaf0,#fff);padding:12px 14px 14px}
.pl-mine[hidden]{display:none}
.pl-mine h2{font:800 20px "Anek Telugu","Inter Tight",sans-serif;margin:0 0 8px;display:flex;gap:8px;align-items:baseline}.pl-mine h2 small{font:600 13px "Inter Tight",sans-serif;color:#667085}
.pl-mine .cp{all:unset;cursor:pointer;margin-left:auto;background:#111827;color:#fff;border-radius:99px;padding:5px 14px;font:800 13px 'Anek Telugu','Inter Tight',sans-serif;white-space:nowrap}.pl-mine .cp small{color:#cbd2e0}.pl-mine h2{flex-wrap:wrap}.pl-mine .mg{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.pl-mine .mc{position:relative;border:1px solid #eceef3;border-left:8px solid var(--c);border-radius:14px;background:#fff;padding:9px 12px 10px;transition:box-shadow .3s}
.pl-mine .mc.fl{animation:mfl 1.2s ease 3}
@keyframes mfl{50%{box-shadow:0 0 0 5px #ffdd00aa}}
.pl-mine .mc b{display:block;font:800 19px/1.3 "Anek Telugu","Inter Tight",sans-serif;padding-right:30px}
.pl-mine .mc em{font-style:normal;display:block;font:600 14px/1.35 "Anek Telugu","Inter Tight",sans-serif;color:#667085}
.pl-mine .mc .r{font:800 16px/1.35 "Anek Telugu","Inter Tight",sans-serif;margin-top:4px;color:#111827}.pl-mine .mc .r s{text-decoration:none;color:var(--c)}
.pl-mine .mc .x{all:unset;cursor:pointer;position:absolute;right:8px;top:6px;font-size:24px;color:#d4a000}
.pl-mine .mc .sh{all:unset;cursor:pointer;margin-top:6px;background:#f1f3f7;border-radius:99px;padding:3px 12px;font:800 13px "Anek Telugu","Inter Tight",sans-serif;display:inline-block}
.pl-mine .mc .sh:hover{background:#ffdd00}
`;
  document.head.appendChild(css);

  // ---------- copy my link / open a copied link ----------
  const b64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64 = (t) => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
  const myLink = () => location.origin + location.pathname + "?mine=" + b64(mine.slice(0, 30).join("~"));
  function fromLink() {
    const v = new URLSearchParams(location.search).get("mine"); if (!v) return 0;
    let keys = []; try { keys = unb64(v).split("~").filter((k) => /^[^|~]+\|[^|~]+\|[^|~]+$/.test(k)).slice(0, 30); } catch {}
    const add = keys.filter((k) => !mine.includes(k)); mine = [...add, ...mine].slice(0, 60); save(mine);
    try { const u = new URL(location.href); u.searchParams.delete("mine"); history.replaceState(null, "", u.pathname + (u.search || "") + u.hash); } catch {}
    return keys.length;
  }
  const rowOf = (key) => P.data().gp.find((g) => kk(g) === key);
  const has = (g) => mine.includes(kk(g));
  function toggle(key) { mine = mine.includes(key) ? mine.filter((k) => k !== key) : [key, ...mine]; save(mine); strip(); }

  // ---------- strip at the top of the page ----------
  const box = document.createElement("section"); box.className = "pl-mine"; box.id = "plMine"; box.hidden = true;
  const hero = document.querySelector(".pl-hero"); hero ? hero.before(box) : document.querySelector("main")?.prepend(box);
  function strip(flash) {
    const rows = mine.map((k) => ({ k, g: rowOf(k) })).filter((x) => x.g);
    box.hidden = !rows.length; if (!rows.length) return;
    box.innerHTML = `<h2>⭐ నా పంచాయతీలు <small>My villages · saved on this phone</small><button type="button" class="cp" id="plCopy">🔗 నా లింక్ కాపీ <small style="font-weight:600">Copy my link</small></button></h2><div class="mg">${rows.map(({ k, g }) => { const c = g[4] ? COL[g[4]] : "#cdd2dc";
      return `<div class="mc ${flash?.has(k) ? "fl" : ""}" style="--c:${c}" data-k="${esc(k)}"><button type="button" class="x" data-rm="${esc(k)}" aria-label="Remove">★</button><b>${esc(nm(g))}</b><em>${esc(mName(g[0], g[1]))} · ${esc(dTe[g[0]] || "")} · దశ ${g[3]}</em>
      <div class="r">${g[4] ? `${esc(g[5] || "సర్పంచ్ పేరు త్వరలో")} · <s>${esc(side(g))}</s>${g[7] === "unopposed" ? " · ఏకగ్రీవం" : g[6] ? " · మెజారిటీ " + nf(g[6]) : ""}` : "⏳ ఫలితం ఇంకా రాలేదు · awaiting"}</div>${g[4] ? `<button type="button" class="sh" data-sh="${P.data().gp.indexOf(g)}">📤 షేర్</button>` : ""}</div>`; }).join("")}</div>`;
  }
  box.addEventListener("click", async (e) => { if (e.target.closest("#plCopy")) { const u = myLink(), b = e.target.closest("#plCopy"), t = b.innerHTML; try { await navigator.clipboard.writeText(u); b.textContent = "✓ లింక్ కాపీ అయింది · Copied"; } catch { prompt("ఈ లింక్ కాపీ చేయండి · Copy this link", u); } setTimeout(() => (b.innerHTML = t), 2500); return; } const r = e.target.closest("[data-rm]"); if (r) toggle(r.dataset.rm); const c = e.target.closest(".mc"); if (c && !e.target.closest("button")) { const g = rowOf(c.dataset.k); if (g) window.PPOP?.open(g[0], g[1]); } });
  // a star in the pop-up
  document.addEventListener("click", (e) => { const b = e.target.closest?.(".pp-st"); if (!b) return; toggle(b.dataset.sv); b.textContent = mine.includes(b.dataset.sv) ? "★" : "☆"; });
  // the share buttons inside the strip use the share card of panchayat-live.js
  document.addEventListener("click", (e) => { const b = e.target.closest?.("#plMine .sh"); if (!b) return; const g = P.data().gp[+b.dataset.sh]; if (g) window.PLV?.share(g); });

  // ---------- told when a saved village's result arrives ----------
  let toast;
  function watch() {
    const nw = new Set();
    for (const k of mine) { const g = rowOf(k); if (!g) continue; const d = !!g[4]; if (was.has(k) && !was.get(k) && d) nw.add(k); was.set(k, d); }
    strip(nw);
    if (nw.size) { const g = rowOf([...nw][0]); toast ||= Object.assign(document.createElement("div"), { className: "pl-newtoast" }); if (!toast.isConnected) document.body.appendChild(toast);
      toast.innerHTML = `⭐ <b>మీ పంచాయతీ ఫలితం వచ్చింది!</b> ${esc(nm(g))} · ${esc(g[5] || "")} (${esc(side(g))})`; toast.onclick = () => { window.scrollTo({ top: 0, behavior: "smooth" }); }; toast.classList.add("on"); setTimeout(() => toast.classList.remove("on"), 9000); }
  }
  const draw = window.PLM?.draw; if (draw) window.PLM.draw = function () { draw.apply(this, arguments); watch(); };
  const added = fromLink(); // a copied link adds its villages to this phone's list
  watch();
  if (added) { toast ||= Object.assign(document.createElement("div"), { className: "pl-newtoast" }); document.body.appendChild(toast); toast.innerHTML = `⭐ <b>${added}</b> పంచాయతీలు మీ జాబితాలో చేరాయి`; toast.onclick = null; requestAnimationFrame(() => toast.classList.add("on")); setTimeout(() => toast.classList.remove("on"), 7000); }

  // ---------- buttons under the search box ----------
  const q = document.createElement("div"); q.className = "pl-quick";
  q.innerHTML = `<button type="button" class="loc" id="plLoc">📍 నా ప్రాంతం <span style="font-weight:600">Find my area</span></button><button type="button" class="race" id="plRaceBtn">📺 లైవ్ రేస్ స్క్రీన్ <span style="font-weight:600">Counting race</span></button><small id="plLocNote">మీ లొకేషన్ ఎక్కడికీ పంపబడదు · Your location never leaves your phone</small>`;
  document.querySelector(".pl-search")?.after(q);

  // ---------- location -> district ----------
  // the district map is a plain projection of latitude / longitude; this straight-line fit was calibrated on the district headquarters (error about 20 km)
  const toXY = (lat, lon) => [114.824 * lon - 7.4016 * lat - 8735.54, -6.0654 * lon - 106.845 * lat + 2535.562];
  function whichDistrict(lat, lon) {
    const svg = $("#plMap svg"); if (!svg) return null; const [x, y] = toXY(lat, lon), pt = svg.createSVGPoint(); pt.x = x; pt.y = y;
    const paths = [...svg.querySelectorAll(".mp")]; let hit = paths.find((p) => p.isPointInFill?.(pt)); if (hit) return hit.dataset.d;
    let best = null, bd = 1e12; for (const p of paths) { const b = p.getBBox(), d = (b.x + b.width / 2 - x) ** 2 + (b.y + b.height / 2 - y) ** 2; if (d < bd) { bd = d; best = p; } }
    return Math.sqrt(bd) < 160 ? best?.dataset.d : null; // near the state, else not in Andhra Pradesh
  }
  const say = (t) => { $("#plLocNote").textContent = t; };
  $("#plLoc").addEventListener("click", () => {
    if (!navigator.geolocation) return say("ఈ ఫోన్‌లో లొకేషన్ లేదు · Location is not available. Tap your district on the map.");
    say("లొకేషన్ కోసం చూస్తున్నాం… · Finding you…");
    navigator.geolocation.getCurrentPosition((pos) => {
      const d = whichDistrict(pos.coords.latitude, pos.coords.longitude);
      if (!d) return say("మీరు ఆంధ్రప్రదేశ్‌లో ఉన్నట్టు కనిపించడం లేదు · You don't seem to be in Andhra Pradesh. Tap a district on the map.");
      say("మీ లొకేషన్ ఎక్కడికీ పంపబడదు · Your location never leaves your phone");
      window.PPOP?.open(d, null, `📍 మీ ప్రాంతం ప్రకారం <b>${esc(dTe[d] || d)}</b> జిల్లా. సరిహద్దుకు దగ్గరగా ఉంటే మ్యాప్‌లో మీ జిల్లా నొక్కండి.`);
    }, (err) => say(err.code === 1 ? "లొకేషన్ అనుమతి ఇవ్వలేదు · Location permission was denied. Tap your district on the map." : "లొకేషన్ దొరకలేదు · Could not find your location. Tap your district on the map."), { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
  });
  window.PMINE = { has, toggle, myLink };
})();
