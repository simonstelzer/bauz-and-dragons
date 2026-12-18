// Würfel-Engine: Formeln parsen und würfeln (unabhängig von React)
const rnd = s => {
  try { const a = new Uint32Array(1); crypto.getRandomValues(a); return (a[0] % s) + 1; } catch { return Math.floor(Math.random() * s) + 1; }
};
export function parseFormula(f) {
  const s = String(f || '').replace(/\s+/g, '').replace(/W/gi, 'd');
  if (!s) return null;
  const re = /([+-]?)(\d*)d(\d+)|([+-]?)(\d+)/gy;
  const out = []; let m, pos = 0;
  while (pos < s.length) {
    re.lastIndex = pos; m = re.exec(s);
    if (!m || m.index !== pos) return null;
    if (m[3]) out.push({ sign: m[1] === '-' ? -1 : 1, n: m[2] === '' ? 1 : +m[2], s: +m[3] });
    else out.push({ sign: m[4] === '-' ? -1 : 1, k: +m[5] });
    pos = re.lastIndex;
  }
  if (out.some(t => t.n > 100 || t.s > 1000)) return null;
  return out.length ? out : null;
}
// parts: [{label, formula}] ; opts: {adv, crit, kind, label, d20, half, note}
export function rollParts(parts, opts = {}) {
  const res = { label: opts.label || 'Wurf', kind: opts.kind || 'raw', adv: opts.adv || 0, crit: !!opts.crit, parts: [], total: 0, t: Date.now(), nat: null, note: opts.note || '' };
  for (const p of parts) {
    const toks = parseFormula(p.formula);
    if (!toks) { res.error = 'Ungültige Formel: ' + p.formula; continue; }
    const part = { label: p.label || '', dice: [], mod: 0, sum: 0 };
    for (const t of toks) {
      if (t.k != null) { part.mod += t.sign * t.k; continue; }
      if (t.s === 20 && t.n === 1 && res.adv && res.nat == null && opts.d20) {
        const a = rnd(20), b = rnd(20);
        const keep = res.adv > 0 ? Math.max(a, b) : Math.min(a, b);
        const keepA = keep === a;
        part.dice.push({ s: 20, r: a, drop: !keepA, sign: t.sign }, { s: 20, r: b, drop: keepA, sign: t.sign });
        res.nat = keep; continue;
      }
      const n = res.crit && !opts.d20 ? t.n * 2 : t.n;
      for (let i = 0; i < n; i++) {
        const r = rnd(t.s); part.dice.push({ s: t.s, r, sign: t.sign });
        if (t.s === 20 && opts.d20 && res.nat == null) res.nat = r;
      }
    }
    part.sum = part.dice.filter(d => !d.drop).reduce((a, d) => a + d.sign * d.r, 0) + part.mod;
    res.parts.push(part); res.total += part.sum;
  }
  if (opts.half) res.half = Math.floor(res.total / 2);
  return res;
}
