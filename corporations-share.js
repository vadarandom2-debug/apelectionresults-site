// Share results as an image: draws a PNG card (canvas) for the current view (all / corporations / municipalities) or for one body, then
// shares it (Web Share with a file where the phone supports it) or downloads it. Uses window.CPX from corporations.js. No time stamp, no source on the card.
(() => {
  const COL = { K: "#d4a000", Y: "#1d5fc4", O: "#8a63d2" }, NAME = { K: "కూటమి", Y: "వైఎస్సార్సీపీ", O: "ఇతరులు" };
  const nf = (n) => Number(n || 0).toLocaleString("en-IN");
  const PC = { TDP: "#d4a000", JSP: "#e8232a", BJP: "#ff9933", YSRCP: "#1d5fc4", IND: "#8a63d2" };
  async function ready() { try { await Promise.all(['800 90px "Anek Telugu"', '700 30px "Anek Telugu"', '800 90px "Inter Tight"', '600 30px "Inter Tight"'].map((f) => document.fonts.load(f, "అ A1"))); } catch {} }
  const img = (src, cors) => new Promise((ok) => { const i = new Image(); if (cors) i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.referrerPolicy = "no-referrer"; i.src = src; });
  function kit(cv, W, H) {
    cv.width = W; cv.height = H; const c = cv.getContext("2d");
    return { c, T: (s, x, y, f, col, al = "left") => { c.font = f; c.fillStyle = col; c.textAlign = al; c.fillText(String(s), x, y); },
      rr: (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); } };
  }
  async function head(k, W, title, sub) {
    const { c, T, rr } = k; c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, 2000);
    const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "#fff4cc"); g.addColorStop(1, "#ffffff"); c.fillStyle = g; c.fillRect(0, 0, W, 330);
    const lg = await img("assets/brand/apresults-icon.svg"); if (lg) { rr(60, 52, 76, 76, 18, "#fff"); c.drawImage(lg, 68, 60, 60, 60); }
    T("AP·results", 152, 92, '800 38px "Inter Tight"', "#111827"); T("ఎన్నికల ఫలితాలు", 152, 124, '700 24px "Anek Telugu"', "#b97800");
    const live = "● LIVE"; rr(W - 190, 60, 130, 50, 25, "#e11d2e"); T(live, W - 125, 94, '800 24px "Inter Tight"', "#fff", "center");
    T(title, 60, 232, '800 78px "Anek Telugu"', "#111827"); T(sub, 60, 296, '700 36px "Anek Telugu"', "#b97800");
  }
  function foot(k, W, H) { const { rr, T } = k; rr(0, H - 88, W, 88, 0, "#111827"); T("apelectionresults.com", 60, H - 32, '600 30px "Inter Tight"', "#fff"); T("లైవ్ ఫలితాలు · Live results", W - 60, H - 32, '700 26px "Anek Telugu"', "#f2c230", "right"); }
  const sums = (list, tally) => { const T = { K: 0, Y: 0, O: 0, n: 0, heads: { K: 0, Y: 0, O: 0 }, hd: 0 }; for (const c of list) { const t = tally(c); T.K += t.K; T.Y += t.Y; T.O += t.O; T.n += c.total || c.divs.length; if (c.mayor.side) { T.heads[c.mayor.side]++; T.hd++; } } T.dec = T.K + T.Y + T.O; return T; };

  const P1 = 15, PN = 23; // rows on the first page (with the big numbers) and on the next pages (1080 x up to 1920, so WhatsApp / X do not crop it)
  const pages = (list) => { const o = [list.slice(0, P1)]; for (let i = P1; i < list.length; i += PN) o.push(list.slice(i, i + PN)); return o; };
  async function drawSummary(cv, X, rows, pi, np) {
    const { kind } = X.get(), all = X.view(), W = 1080, rowH = 60, first = pi === 0, y0 = first ? 850 : 360, H = y0 + 44 + rows.length * rowH + 40 + 88;
    const k = kit(cv, W, H); await ready(); const { c, T, rr } = k, t = sums(all, X.tally);
    await head(k, W, "ఫలితాలు", (kind === "C" ? "కార్పొరేషన్లు · మేయర్ & డివిజన్లు" : kind === "M" ? "మున్సిపాలిటీలు · చైర్‌పర్సన్ & వార్డులు" : "కార్పొరేషన్లు & మున్సిపాలిటీలు") + (np > 1 ? ` · ${pi + 1}/${np}` : ""));
    if (first) {
      T(nf(t.dec), 60, 500, '800 170px "Inter Tight"', "#111827"); const nw = c.measureText(nf(t.dec)).width;
      T(`/ ${nf(t.n)}`, 60 + nw + 20, 500, '700 52px "Inter Tight"', "#98a2b3"); T("వార్డులు / డివిజన్ల ఫలితాలు ప్రకటించారు", 64, 556, '700 32px "Anek Telugu"', "#475467");
      rr(60, 580, W - 120, 16, 8, "#eceef3"); if (t.n) rr(60, 580, Math.max(16, (W - 120) * (t.dec / t.n)), 16, 8, "#111827");
      const bw = (W - 120 - 40) / 3;
      ["K", "Y", "O"].forEach((s, i) => { const x = 60 + i * (bw + 20); rr(x, 630, bw, 190, 24, "#f7f8fa"); rr(x, 630, 10, 190, 5, COL[s]); T(nf(t[s]), x + 34, 728, '800 84px "Inter Tight"', COL[s]); T(NAME[s], x + 34, 772, '700 30px "Anek Telugu"', "#111827"); T(`అధిపతులు ${t.heads[s]}`, x + 34, 806, '600 24px "Anek Telugu"', "#667085"); });
    }
    const y = y0; T("సంస్థ", 70, y + 30, '700 24px "Anek Telugu"', "#667085"); T("మేయర్ / చైర్‌పర్సన్", 440, y + 30, '700 24px "Anek Telugu"', "#667085");
    ["K", "Y", "O"].forEach((s, i) => T(NAME[s].slice(0, 4), 790 + i * 100 + 40, y + 30, '700 24px "Anek Telugu"', COL[s], "right"));
    rows.forEach((b, i) => { const ty = y + 44 + i * rowH, tt = X.tally(b); if (i % 2 === 0) rr(60, ty, W - 120, rowH - 4, 10, "#f7f8fa");
      T(b.te || b.en, 76, ty + 38, '700 28px "Anek Telugu"', "#111827");
      if (b.mayor.party) { const col = PC[b.mayor.party] || COL.O; rr(440, ty + 11, 12, 34, 6, col); T(`${b.mayor.party} ${b.mayor.status === "won" ? "✔" : "↑"}`, 464, ty + 38, '800 24px "Inter Tight"', "#111827"); } else T("—", 444, ty + 38, '600 26px "Inter Tight"', "#98a2b3");
      ["K", "Y", "O"].forEach((s, j) => T(tt[s], 790 + j * 100 + 40, ty + 38, '800 28px "Inter Tight"', tt[s] ? COL[s] : "#98a2b3", "right")); });
    foot(k, W, H);
  }

  async function drawBody(cv, X) {
    const { data, sel } = X.get(), b = X.view().find((x) => x.id === sel) || X.view()[0]; if (!b) return;
    const W = 1080, cols = 12, ts = (W - 120 - (cols - 1) * 8) / cols, rows = Math.ceil(b.divs.length / cols), gridH = rows * (ts + 8), H = 830 + gridH + 40 + 88;
    const k = kit(cv, W, H); await ready(); const { c, T, rr } = k, t = X.tally(b), n = b.total || b.divs.length, M = b.kind === "M";
    await head(k, W, b.te || b.en, `${b.en} · ${n} ${M ? "వార్డులు" : "డివిజన్లు"}`);
    // head (mayor / chairperson)
    const m = b.mayor; rr(60, 350, W - 120, 150, 24, "#f7f8fa"); rr(60, 350, 12, 150, 6, COL[m.side] || "#98a2b3");
    let tx = 100; const ph = m.photo ? await img(m.photo, true) : null;
    if (ph) { c.save(); c.beginPath(); c.arc(150, 425, 56, 0, 7); c.clip(); c.drawImage(ph, 94, 369, 112, 112); c.restore(); tx = 230; }
    T(M ? "చైర్‌పర్సన్" : "మేయర్", tx, 400, '700 26px "Anek Telugu"', "#667085");
    T(m.cand_te || m.cand_en || "వెయిటింగ్ · Awaiting", tx, 452, '800 42px "Anek Telugu"', "#111827");
    if (m.party) T(`${m.party} · ${m.status === "won" ? "గెలుపు" : "ఆధిక్యం"}`, tx, 488, '800 28px "Inter Tight"', COL[m.side]);
    // numbers
    const bw = (W - 120 - 40) / 3;
    ["K", "Y", "O"].forEach((s, i) => { const x = 60 + i * (bw + 20); rr(x, 530, bw, 170, 24, "#f7f8fa"); rr(x, 530, 10, 170, 5, COL[s]); T(nf(t[s]), x + 34, 626, '800 84px "Inter Tight"', COL[s]); T(NAME[s], x + 34, 674, '700 30px "Anek Telugu"', "#111827"); });
    const dec = t.K + t.Y + t.O; rr(60, 724, W - 120, 18, 9, "#eceef3"); let x0 = 60; for (const s of ["K", "Y", "O"]) { const w = n ? (W - 120) * (t[s] / n) : 0; if (w) { rr(x0, 724, w, 18, 9, COL[s]); x0 += w; } }
    const maj = Math.floor(n / 2) + 1; c.fillStyle = "#111827"; c.fillRect(60 + (W - 120) * (maj / n) - 1, 716, 3, 34);
    T(`ప్రకటించినవి ${dec}/${n} · మెజారిటీ ${maj}`, 60, 790, '700 30px "Anek Telugu"', "#475467");
    b.divs.forEach((d, i) => { const x = 60 + (i % cols) * (ts + 8), y = 830 + Math.floor(i / cols) * (ts + 8);
      rr(x, y, ts, ts, 12, d[1] ? PC[d[2]] || COL[d[1]] : "#eef0f5"); T(d[0], x + ts / 2, y + ts / 2 + (d[2] ? 4 : 10), '800 26px "Inter Tight"', d[2] === "TDP" || d[2] === "BJP" || (d[1] === "K" && !PC[d[2]]) ? "#1b1400" : d[1] ? "#fff" : "#98a2b3", "center");
      if (d[2]) T(d[2], x + ts / 2, y + ts / 2 + 24, '800 13px "Inter Tight"', d[1] === "K" ? "#1b1400" : "#fff", "center"); });
    foot(k, W, H);
  }

  async function drawOverview(cv, X) {
    const L = X.get().data.corps, W = 1080, H = 360 + 2 * 470 + 40 + 88, k = kit(cv, W, H); await ready(); const { c, T, rr } = k;
    await head(k, W, "మేయర్ / చైర్‌పర్సన్", "ఫలితాల అవలోకనం · Overview");
    [["C", "కార్పొరేషన్లు · మేయర్", "Corporations"], ["M", "మున్సిపాలిటీలు · చైర్‌పర్సన్", "Municipalities"]].forEach(([kd, te, en], i) => {
      const y = 360 + i * 470, B = L.filter((x) => (x.kind || "C") === kd), w = B.filter((x) => x.mayor.status === "won"), l = B.filter((x) => x.mayor.status === "lead"), p = B.length - w.length - l.length, by = (a, z) => a.filter((x) => x.mayor.side === z).length;
      rr(60, y, W - 120, 430, 28, "#f7f8fa"); T(te, 96, y + 70, '800 46px "Anek Telugu"', "#111827"); T(en, 96, y + 112, '600 28px "Inter Tight"', "#667085"); T(B.length, W - 96, y + 92, '800 76px "Inter Tight"', "#111827", "right");
      let x0 = 96; const bw = W - 192; for (const [n, col] of [[w.length, "#18b26b"], [l.length, "#f2c230"], [p, "#cfd4de"]]) { const ww = B.length ? bw * (n / B.length) : 0; if (ww) { rr(x0, y + 140, ww, 22, 11, col); x0 += ww; } }
      [[w.length, "గెలుపు", "Declared won", "#18b26b"], [l.length, "ఆధిక్యం", "Leading", "#d49a00"], [p, "పెండింగ్", "Pending", "#667085"]].forEach(([n, a, b2, col], j) => { const xx = 96 + j * 300; T(n, xx, y + 250, '800 96px "Inter Tight"', col); T(a, xx, y + 292, '700 32px "Anek Telugu"', "#111827"); T(b2, xx, y + 326, '600 24px "Inter Tight"', "#667085"); });
      T("గెలిచినవారిలో:", 96, y + 394, '700 28px "Anek Telugu"', "#475467");
      [["K", "కూటమి"], ["Y", "వైసీపీ"], ["O", "ఇతరులు"]].forEach(([sd, nm], j) => { const xx = 330 + j * 240; rr(xx, y + 372, 18, 18, 9, COL[sd]); T(`${nm} ${by(w, sd)}`, xx + 30, y + 394, '800 30px "Anek Telugu"', "#111827"); });
    });
    foot(k, W, H);
  }

  const toBlob = (cv) => new Promise((ok) => cv.toBlob(ok, "image/png"));
  function caption(X, one) {
    const url = "https://apelectionresults.com/corporations.html", list = X.view();
    if (one) { const b = list.find((x) => x.id === X.get().sel) || list[0], t = X.tally(b), n = b.total || b.divs.length;
      return `🗳️ ${b.te || b.en} ${b.kind === "M" ? "మున్సిపాలిటీ" : "కార్పొరేషన్"} లైవ్\nకూటమి ${t.K} · వైసీపీ ${t.Y} · ఇతరులు ${t.O} (${t.K + t.Y + t.O}/${n})${b.mayor.party ? `\n${b.kind === "M" ? "చైర్‌పర్సన్" : "మేయర్"}: ${b.mayor.cand_te || ""} (${b.mayor.party})` : ""}\n${url}`; }
    const t = sums(list, X.tally); return `🗳️ కార్పొరేషన్లు & మున్సిపాలిటీల లైవ్ ఫలితాలు\nకూటమి ${t.K} · వైసీపీ ${t.Y} · ఇతరులు ${t.O} (${t.dec}/${t.n})\n${url}`;
  }
  let box;
  async function open(mode) {
    const one = mode === "one", ov = mode === "ov";
    const X = window.CPX; if (!X?.get().data) return;
    if (!box) { box = document.createElement("div"); box.className = "shm"; box.innerHTML = '<div class="shm-in"><div class="shm-bar"><b>ఇమేజ్ షేర్ <small>Share as image</small></b><button type="button" data-a="x" aria-label="Close">✕</button></div><div class="shm-cv"></div><div class="shm-act"><button type="button" data-a="share">📤 షేర్ <small>Share</small></button><button type="button" data-a="dl">⬇ డౌన్‌లోడ్ <small>Download</small></button><button type="button" data-a="cap">📋 క్యాప్షన్ కాపీ <small>Copy caption</small></button></div><p class="shm-msg"></p></div>'; document.body.appendChild(box);
      box.addEventListener("click", async (e) => { const a = e.target.closest("[data-a]")?.dataset.a; if (e.target === box || a === "x") { box.hidden = true; return; } if (!a) return;
        const cvs = [...box.querySelectorAll("canvas")], msg = box.querySelector(".shm-msg"), base = `ap-results-${box.dataset.one === "1" ? "body" : box.dataset.ov === "1" ? "overview" : "all"}-${Date.now()}`;
        try {
          if (a === "cap") { await navigator.clipboard.writeText(box.dataset.cap); msg.textContent = "క్యాప్షన్ కాపీ అయింది · Caption copied"; return; }
          const blobs = await Promise.all(cvs.map(toBlob)), files = blobs.map((b, i) => new File([b], `${base}${blobs.length > 1 ? "-" + (i + 1) : ""}.png`, { type: "image/png" }));
          if (a === "share" && navigator.canShare?.({ files })) { await navigator.share({ files, text: box.dataset.cap }); return; }
          for (const f of files) { const u = URL.createObjectURL(f), l = document.createElement("a"); l.href = u; l.download = f.name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 8000); await new Promise((r) => setTimeout(r, 400)); }
          msg.textContent = a === "share" ? "ఈ డివైస్‌లో నేరుగా షేర్ కాదు — ఇమేజ్(లు) డౌన్‌లోడ్ అయ్యాయి · Saved, attach in X / WhatsApp" : `డౌన్‌లోడ్ అయింది (${files.length}) · Saved`;
        } catch (err) { if (err?.name !== "AbortError") msg.textContent = "ఇమేజ్ చేయడంలో సమస్య · Could not make the image"; } }); }
    const holder = box.querySelector(".shm-cv"); holder.innerHTML = ""; box.hidden = false; box.querySelector(".shm-msg").textContent = "తయారవుతోంది… Making the image…";
    box.dataset.one = one ? "1" : "0"; box.dataset.ov = ov ? "1" : "0"; box.dataset.cap = ov ? caption(X, false) : caption(X, one);
    try {
      const pg = one || ov ? [null] : pages(X.view());
      for (let i = 0; i < pg.length; i++) { const cv = document.createElement("canvas"); holder.appendChild(cv); await (ov ? drawOverview(cv, X) : one ? drawBody(cv, X) : drawSummary(cv, X, pg[i], i, pg.length)); }
      box.querySelector(".shm-msg").textContent = pg.length > 1 ? `${pg.length} ఇమేజ్‌లు — షేర్ చేస్తే అన్నీ వెళ్తాయి · ${pg.length} images, all are shared together` : "";
    } catch { box.querySelector(".shm-msg").textContent = "ఇమేజ్ చేయడంలో సమస్య · Could not make the image"; }
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-share]"); if (b) open(b.dataset.share); });
})();
