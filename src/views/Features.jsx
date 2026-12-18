import React, { useState } from 'react';
import { useApp, Card, Icon, Btn, IconBtn, Chip, Pips, Seg } from '../components/ui.jsx';
import { SKILLS, WEAPONS, MASTERIES, RECHARGE, ECON } from '../rules/rules2024.js';
import { maxUses, FEAT_CATS, TAGS, evalScale } from '../domain/index.js';

export default function Features() {
  const { S, D, upd, open } = useApp();
  const [f, setF] = useState('all');
  const [future, setFuture] = useState(false);
  const c = S.c, L = D.L;
  const groups = [['class', 'Class Features'], ['subclass', 'Subclass'], ['species', 'Species Traits']];
  const expMax = L >= 6 ? 4 : 2;
  const profSkills = SKILLS.filter(([k]) => (c.skills[k]?.p ?? 0) >= 1);
  const masteryKinds = WEAPONS.map(w => w[0]);
  const mCount = id => id === 'b-mastery' ? (L >= 10 ? 4 : L >= 4 ? 3 : 2) : 2;
  const resources = [
    D.isDB && { n: 'Breath Weapon', max: D.breath.max, used: D.breath.used, id: 'd-breath', r: 'long' },
    ...D.feats.filter(x => x.active && x.uses).map(x => ({ n: x.name, max: x.uses, used: S.used[x.id] || 0, id: x.id, r: x.recharge })),
    ...D.customFeats.filter(x => x.active !== false && maxUses(x, L, D.P) != null).map(x => ({ n: x.name, max: maxUses(x, L, D.P), used: S.used[x.id] || 0, id: x.id, r: x.recharge, hb: x.tag === 'homebrew' })),
  ].filter(Boolean);
  return <div className="page">
    <div className="row gap"><Seg k="sm grow" value={f} onChange={setF} opts={[['all', 'Alle'], ['class', 'Class'], ['subclass', 'Subclass'], ['species', 'Species'], ['custom', 'Eigene']]} /></div>
    {resources.length > 0 && (f === 'all') && <Card title="Resources" icon="bolt">
      <ul className="res">{resources.map(r => <li key={r.id}><span>{r.n}{r.hb && <Chip k="hb">HB</Chip>}</span><Pips max={r.max} used={r.used} onToggle={d => upd(s => { s.used[r.id] = Math.max(0, Math.min(r.max, (s.used[r.id] || 0) + d)); })} /><small>{r.max - r.used}/{r.max} · {RECHARGE[r.r] || '—'}</small></li>)}</ul>
    </Card>}
    {groups.filter(([k]) => f === 'all' || f === k).map(([k, sub]) => {
      const list = D.feats.filter(x => x.kind === k && (future || x.active));
      if (!list.length) return null;
      const title = list[0].origin;
      return <Card key={k} title={title + ' · ' + sub} icon={k === 'species' ? 'flame' : k === 'subclass' ? 'spells' : 'features'} k={k === 'subclass' ? 'magic' : ''}>
        <ul className="feats">
          {list.map(x => <li key={x.id} className={x.active ? '' : 'locked'}>
            <div className="fh2"><b>{x.name}</b><Chip k={x.active ? 'em' : ''}>L{x.lvl}</Chip>{x.econ !== 'passive' && <Chip>{ECON[x.econ]}</Chip>}{!x.active && <Chip>ab Level {x.lvl}</Chip>}</div>
            {x.active && <p className="clampable">{x.id === 'd-breath' ? `${D.breath.dice} ${D.breath.type} · DC ${D.breathDC.v ?? '? (CON fehlt)'} · ${D.breath.max - D.breath.used}/${D.breath.max} Uses (= Proficiency Bonus) · ` : ''}{x.id === 'r-sneak' ? `Aktuell ${D.sneak.v}d6. ` : ''}{x.desc}</p>}
            {x.active && x.id === 'r-expertise' && <div className="sub">
              <small>Expertise ({c.expertise.length}/{expMax}) – wähle aus Skills mit Proficiency:</small>
              <div className="chips wrap">{profSkills.map(([sk, en]) => <button type="button" key={sk} className={'chip tog' + (c.expertise.includes(sk) ? ' on gold' : '')} onClick={() => upd(s => {
                const e = s.c.expertise; const i = e.indexOf(sk);
                if (i >= 0) { e.splice(i, 1); s.c.skills[sk].p = 1; } else { e.push(sk); s.c.skills[sk].p = 2; }
              })}>{en}</button>)}</div>
              {c.expertise.length > expMax && <p className="hint warn"><Icon n="warn" s={14} />Mehr Expertise als laut Regeln ({expMax}). Erlaubt, aber prüfen.</p>}
            </div>}
            {x.active && (x.id === 'r-mastery' || x.id === 'b-mastery') && <div className="sub">
              <small>Weapon Mastery ({mCount(x.id)} Weapon Types{x.id === 'b-mastery' ? ', Simple/Martial Melee' : ''}, nach Long Rest tauschbar):</small>
              <div className="row gap wrap">{Array.from({ length: mCount(x.id) }, (_, i) => i).map(i => <select key={i} aria-label={'Mastery ' + (i + 1)} value={c.mastery[i] || ''} onChange={e => upd(s => { s.c.mastery[i] = e.target.value; })}>
                <option value="">– nicht gewählt –</option>{masteryKinds.filter(w => x.id !== 'b-mastery' || !WEAPONS.find(z => z[0] === w)[7]).map(w => { const wd = WEAPONS.find(z => z[0] === w); return <option key={w} value={w}>{w} ({wd[4]})</option>; })}
                {S.items.filter(it => it.type === 'weapon' && it.weapon?.kind && !masteryKinds.includes(it.weapon.kind)).map(it => <option key={it.id} value={it.weapon.kind}>{it.weapon.kind} ({it.weapon.mastery || '?'})</option>)}
              </select>)}</div>
              <ul className="mini">{c.mastery.filter(Boolean).map(m => { const w = WEAPONS.find(z => z[0] === m); const mm = w ? w[4] : S.items.find(it => it.weapon?.kind === m)?.weapon.mastery; return <li key={m}><b>{m} · {mm}</b> {MASTERIES[mm] || ''}</li>; })}</ul>
            </div>}
          </li>)}
        </ul>
      </Card>;
    })}
    <div className="row gap center wrap">
      <button type="button" className="linkbtn" onClick={() => setFuture(x => !x)}>{future ? 'Kommende Features ausblenden' : 'Kommende Features (höhere Level) anzeigen'}</button>
      <Btn k="sm ghost" icon="up" onClick={() => open('levelUp')}>Level-up</Btn>
    </div>
    {(f === 'all' || f === 'custom') && <Card title="Feats & eigene Einträge" icon="star" right={<div className="row gap"><Btn k="sm gold" icon="plus" onClick={() => open('featLib')}>Feat</Btn><Btn k="sm ghost" icon="plus" onClick={() => open('homebrew')}>Eigenes</Btn></div>}>
      {D.customFeats.length === 0 && <p className="muted">Noch keine eigenen Einträge. Lege Feats, Species Traits, Class Features, Combat Actions, Ressourcen oder passive Fähigkeiten an – auch klassenfremde.</p>}
      <ul className="feats">
        {D.customFeats.map(x => {
          const mx = maxUses(x, L, D.P);
          return <li key={x.id} className={x.active === false ? 'locked' : ''}>
            <div className="fh2"><b>{x.name}</b><Chip k={x.tag === 'homebrew' ? 'hb' : x.tag === 'dm' ? 'gold' : 'em'}>{TAGS[x.tag] || 'Eigener Eintrag'}</Chip><Chip>{FEAT_CATS[x.cat] || x.cat}</Chip>{x.econ && x.econ !== 'none' && <Chip>{ECON[x.econ]}</Chip>}
              <div className="sp" /><IconBtn n="edit" label="Bearbeiten" onClick={() => open('homebrew', { id: x.id })} /></div>
            <p>{x.origin && <em>{x.origin}. </em>}{x.desc}{x.dice ? ` · Würfel: ${evalScale(x.dice, L, D.P)}${x.dtype ? ' ' + x.dtype : ''}` : ''}{x.prereq ? ` · Voraussetzung: ${x.prereq}` : ''}{x.minLevel ? ` · ab Level ${x.minLevel}` : ''}</p>
            {mx != null && <div className="row gap"><Pips max={mx} used={S.used[x.id] || 0} onToggle={d => upd(s => { s.used[x.id] = Math.max(0, Math.min(mx, (s.used[x.id] || 0) + d)); })} /><small className="muted">{mx - (S.used[x.id] || 0)}/{mx} · {RECHARGE[x.recharge] || '—'}</small></div>}
            {x.warn && <p className="hint warn"><Icon n="warn" s={14} />{x.warn}</p>}
          </li>;
        })}
      </ul>
    </Card>}
  </div>;
}
