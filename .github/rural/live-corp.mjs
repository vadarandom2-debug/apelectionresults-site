// Municipal corporation (Mayor + division) results on the 30 Nov counting day: reads ETV Bharat's tracker and writes live/corp.json for corporations.html.
//   node scripts/live-corp.mjs   → prints "changed" or "same". Same pipeline as live-gp.mjs (GitHub job loop + fast-update-corp.sh).
// Hand results live in data/corp-overrides.json: { "mayor": [{c, party, cand, status}], "div": [{c, n, party, cand}] }  (c = ETV corporation name, upper-case-insensitive).
import fs from "node:fs";
const BASE = process.env.GP_BASE || "https://d1cbf5vryixueg.cloudfront.net";
const DAYS = (process.env.CORP_DAYS || "2026-11-30").split(",");
const OUT = "live/corp.json";
const get = async (u) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(30000) }); return r.ok ? await r.json() : null; } catch { return null; } };
const KUT = ["TDP", "JANASENA", "JSP", "BJP", "NDA", "KUTAMI"];
const side = (p) => { const x = String(p || "").toUpperCase().trim(); return !x ? "" : KUT.includes(x) ? "K" : x === "YSRCP" ? "Y" : "O"; };
const pty = (p) => { const x = String(p || "").toUpperCase().trim(); return x === "JANASENA" ? "JSP" : x === "INDEPENDENT" ? "IND" : x; };
const nz = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const newest = (idx, key) => [...(idx?.[key] || [])].sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)))[0];
let day = null, idx = null;
for (const d of DAYS) { const i = await get(`${BASE}/${d}/latest.json?_=${Date.now()}`); if (i?.["pointers-by-division_ward"]) { day = d; idx = i; } }
if (!idx) { console.log("same (no corporation feed yet)"); process.exit(0); }
const pull = async (key) => { const p = newest(idx, key); const j = p?.directory ? await get(p.directory) : null; return { j: j?.Corporate || null, m: j?.Muncipality || j?.Municipality || null, ts: p?.timestamp || "" }; };
const [wards, mayors, sheet] = await Promise.all([pull("pointers-by-division_ward"), pull("pointers-by-mayor_chairperson"), pull("pointers-by-byMunicipalCorporation")]);
const list = [...(Array.isArray(sheet.j) ? sheet.j : []), ...(Array.isArray(sheet.m) ? sheet.m : [])];
const corps = new Map();
const corp = (en, te, dist, kind) => { const k = nz(en); if (!corps.has(k)) corps.set(k, { id: k, kind, en: String(en).trim(), te: te || "", district: dist || "", total: 0, mayor: { status: "", party: "", side: "", cand_te: "", cand_en: "", photo: "" }, divs: [] }); return corps.get(k); };
for (const [K, kind] of [["j", "C"], ["m", "M"]]) {
for (const m of mayors[K]?.Results || []) {
  const c = corp(m.name_in_english, m.name_in_local, m.district_in_local || m.region_in_local, kind), st = m.status_in_english, done = /^(Won|Lead)$/i.test(st || "") && m.party_in_english;
  c.mayor = { status: done ? String(st).toLowerCase() : "", party: done ? pty(m.party_in_english) : "", side: done ? side(m.party_in_english) : "", cand_te: m.candidate_in_local || "", cand_en: m.candidate_in_english || "", photo: /noimg/.test(m.candidate_photo || "") ? "" : m.candidate_photo || "" };
}
for (const w of wards[K]?.Results || []) {
  const mc = w.munciplaity_corporation || {}, c = corp(mc.name_in_english, mc.name_in_local, mc.district_in_local, kind), st = w.status_in_english, done = /^(Won|Lead)$/i.test(st || "") && w.party_in_english;
  c.divs.push([Number(w.code) || c.divs.length + 1, done ? side(w.party_in_english) : "", done ? pty(w.party_in_english) : "", done ? w.candidate_in_local || "" : "", done ? w.candidate_in_english || "" : "", done ? String(st).toLowerCase() : "", done && !/noimg/.test(w.candidate_photo || "") ? w.candidate_photo || "" : ""]);
}
}
let OVF = null; try { OVF = JSON.parse(fs.readFileSync("data/corp-overrides.json", "utf8")); } catch {}
for (const o of OVF?.mayor || []) { const c = corps.get(nz(o.c)); if (c) c.mayor = { ...c.mayor, status: o.status || "won", party: pty(o.party), side: side(o.party), cand_te: o.cand || c.mayor.cand_te, cand_en: o.cand ? "" : c.mayor.cand_en, photo: c.mayor.photo, margin: Number(o.margin) || c.mayor.margin || 0 }; }
for (const o of OVF?.div || []) { const c = corps.get(nz(o.c)), d = c?.divs.find((x) => x[0] === Number(o.n)); if (d) { const ch = !!o.cand || (d[2] && d[2] !== pty(o.party)); d[1] = side(o.party); d[2] = pty(o.party); if (ch) { d[3] = o.cand || ""; d[4] = ""; d[6] = ""; } d[5] = o.status || "won"; } }
for (const c of corps.values()) { c.divs.sort((a, b) => a[0] - b[0]); const s = list.find((x) => nz(x.Corporation || x.Municipality) === c.id); c.total = Math.max(c.divs.length, Number(s?.["District Total"]) || 0); }
const out = [...corps.values()].filter((c) => c.divs.length || c.mayor.cand_te || c.mayor.status);
for (const c of out) { c.mayor.photo = ""; for (const d of c.divs) d[6] = ""; } // no source photos on the site
fs.mkdirSync("live", { recursive: true });
const body = JSON.stringify({ updated: new Date().toISOString(), day, feed: { wards: wards.ts, mayors: mayors.ts }, corps: out });
let old = ""; try { old = fs.readFileSync(OUT, "utf8"); } catch {}
const strip = (s) => s.replace(/"updated":"[^"]*",/, "");
if (strip(old) === strip(body)) { console.log("same"); process.exit(0); }
fs.writeFileSync(OUT, body); console.log("changed", out.length, "corporations,", out.reduce((n, c) => n + c.divs.filter((d) => d[1]).length, 0), "divisions declared");
