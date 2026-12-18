import React from 'react';
import { sgn } from '../domain/util.js';

export function RollLine({ r, big }) {
  const kept = r.parts.flatMap(p => p.dice);
  return <div className={'rl' + (big ? ' big' : '')}>
    <div className="rl-h"><b>{r.label}</b>{r.adv > 0 && <span className="bdg ok">ADV</span>}{r.adv < 0 && <span className="bdg bad">DIS</span>}{r.crit && <span className="bdg red">CRIT</span>}
      {r.nat === 20 && <span className="bdg ok">Nat 20</span>}{r.nat === 1 && <span className="bdg bad">Nat 1</span>}</div>
    <div className="rl-b">
      <div className="rl-parts">{r.parts.map((p, i) => <span key={i} className="rp">{p.label && <i>{p.label}</i>}
        {p.dice.map((d, j) => <span key={j} className={'die d' + d.s + (d.drop ? ' drop' : '') + (d.s === 20 && d.r === 20 && !d.drop ? ' n20' : '') + (d.s === 20 && d.r === 1 && !d.drop ? ' n1' : '')} title={'d' + d.s}>{d.sign < 0 ? '−' : ''}{d.r}</span>)}
        {p.mod !== 0 && <span className="mod">{sgn(p.mod)}</span>}</span>)}</div>
      <div className="rl-t">{r.total}{r.half != null && <small>½ {r.half}</small>}</div>
    </div>
    {r.note && <div className="rl-n">{r.note}</div>}
  </div>;
}
