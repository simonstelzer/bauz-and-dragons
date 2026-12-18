import React, { useState } from 'react';
import { useApp, Card, Icon, Btn, IconBtn, Badge, Chip, Unk } from '../components/ui.jsx';
import { ABIL, SKILLS, CONDITIONS, COND_DE } from '../rules/rules2024.js';
import { sgn, uid } from '../domain/index.js';

export function rollCheck(roll, label, bonus, kind = 'check', adv = 0, note) {
  if (bonus == null) return roll([{ label: 'd20', formula: '1d20' }], { label: label + ' (Bonus unbekannt)', kind, d20: true, adv, note: 'Modifier nicht eingetragen – nur d20 gewürfelt.' });
  return roll([{ label: 'd20', formula: '1d20' + (bonus ? (bonus > 0 ? '+' : '') + bonus : '') }], { label, kind, d20: true, adv, note });
}

export function Stat({ label, v, onClick, sub, k = '' }) {
  return <button type="button" className={'stat ' + k} onClick={onClick}>
    <span className="sl">{label}</span>
    <span className="sv">{v.v == null ? '—' : v.fmt ? v.fmt(v.v) : v.v}<Badge v={v} /></span>
    {sub && <span className="ss">{sub}</span>}
  </button>;
}

export default function Overview() {
  const { S, D, upd, updRoot, root, open, roll, portrait } = useApp();
  const c = S.c;
  const [allSkills, setAll] = useState(false);
  const [condOpen, setCondOpen] = useState(false);
  const exNote = c.exhaustion ? 'Exhaustion ' + c.exhaustion + ': −' + 2 * c.exhaustion + ' auf d20-Tests (2024)' : '';
  const exPen = -2 * (c.exhaustion || 0);
  const withEx = b => (b == null ? null : b + exPen);
  const togCond = n => upd(s => { const i = s.c.conditions.indexOf(n); i >= 0 ? s.c.conditions.splice(i, 1) : s.c.conditions.push(n); });
  const mySkills = SKILLS.filter(([k]) => { const sk = D.skills[k]; return sk.p >= 1 || sk.ov; });
  const shown = allSkills || mySkills.length === 0 ? SKILLS : mySkills;
  const sub = [c.species, c.cls && (c.cls + (c.subclass ? ' (' + c.subclass + ')' : ''))].filter(Boolean).join(' · ');

  return <div className="page">
    {!root.ui?.tipsDone && <div className="tips">
      <Icon n="info" s={18} c="var(--gold)" />
      <div><b>Kurz erklärt</b>
        <ul><li>Tippe auf eine Zahl (Ability, Save, Skill, Initiative), um zu würfeln.</li>
          <li><b>Combat</b> zeigt, was du in deinem Zug tun kannst, sortiert nach Action, Bonus Action und Reaction.</li>
          <li>Oben rechts: Würfel, Einstellungen und Backup. Alles speichert automatisch.</li></ul></div>
      <IconBtn n="x" label="Hinweis ausblenden" onClick={() => updRoot(r => { r.ui = { ...(r.ui || {}), tipsDone: true }; })} />
    </div>}

    <section className="hero">
      <button type="button" className="portrait" onClick={() => open('portrait')} aria-label="Portrait ändern">
        {portrait ? <img src={portrait} alt="Portrait" /> : <span><Icon n="flame" s={26} /><small>Bild</small></span>}
      </button>
      <div className="hero-t">
        <h1>{c.name || 'Unbenannt'}</h1>
        <p>{sub || 'Noch keine Angaben'} · <b className="lv">Level {c.level}</b></p>
        <div className="hero-c">
          <button type="button" className={'chip insp' + (c.insp ? ' on' : '')} onClick={() => upd(s => { s.c.insp = !s.c.insp; })} aria-pressed={c.insp} title="Heroic Inspiration: einen Würfel neu würfeln"><Icon n="star" s={13} /> Inspiration</button>
          <Btn k="sm ghost" icon="cup" onClick={() => open('shortRest')}>Short Rest</Btn>
          <Btn k="sm ghost" icon="moon" onClick={() => open('longRest')}>Long Rest</Btn>
        </div>
      </div>
    </section>

    <div className="grid2">
      <HpCard />
      <Card title="Combat Stats" icon="shield">
        <div className="stats s4">
          <Stat label="Armor Class" v={D.ac} onClick={() => open('override', { k: 'ac', label: 'Armor Class', calc: D.ac })} />
          <Stat label="Initiative" v={{ ...D.init, fmt: sgn }} sub="würfeln" onClick={() => rollCheck(roll, 'Initiative', withEx(D.init.v), 'init', c.conditions.includes('Invisible') ? 1 : 0, exNote)} />
          <Stat label="Speed" v={{ ...D.speed, fmt: x => x + ' ft' }} onClick={() => open('override', { k: 'speed', label: 'Speed', calc: D.speed })} />
          <Stat label="Proficiency" v={{ ...D.pb, fmt: sgn }} onClick={() => open('override', { k: 'pb', label: 'Proficiency Bonus', calc: D.pb })} />
        </div>
        <div className="minis">
          <span>Passive Perception <b>{D.pp.v ?? '—'}</b></span>
          <button type="button" onClick={() => open('shortRest')}>Hit Dice <b>{D.hdTotal - c.hdUsed}/{D.hdTotal}</b> d{D.hdDie}</button>
          {D.isDB && <span>Darkvision <b>60 ft</b></span>}
        </div>
      </Card>
    </div>

    <Card title="Abilities & Saving Throws" icon="star" right={<IconBtn n="edit" label="Ability Scores bearbeiten" onClick={() => open('abilities')} />}>
      <div className="abil">
        {ABIL.map(([k, en, ab]) => {
          const mv = D.mods[k], sv = D.saves[k], a = c.abil[k];
          return <div className="ab" key={k}>
            <button type="button" className="ab-t" onClick={() => rollCheck(roll, en + ' Check', withEx(mv.v), 'check', 0, exNote)} title={en + ' Check würfeln'}>
              <span className="ab-n">{ab}</span>
              <span className="ab-m">{sgn(mv.v)}<Badge v={mv} /></span>
              <span className="ab-s">{a.score ?? (mv.v != null ? '' : 'leer')}</span>
            </button>
            <button type="button" className={'ab-sv' + (sv.prof ? ' prof' : '')} onClick={() => rollCheck(roll, en + ' Save', withEx(sv.v), 'save', 0, exNote)} title={en + ' Saving Throw würfeln'}>
              <i className={'dot' + (sv.prof ? ' on' : '')} />Save {sgn(sv.v)}
            </button>
          </div>;
        })}
      </div>
    </Card>

    <Card title={allSkills || !mySkills.length ? 'Alle Skills' : 'Deine Skills'} icon="features" right={<IconBtn n="edit" label="Skills bearbeiten" onClick={() => open('skills')} />}>
      <ul className="skills">
        {shown.map(([k, en, ab, de]) => {
          const sk = D.skills[k];
          return <li key={k}><button type="button" onClick={() => rollCheck(roll, en, withEx(sk.v), 'check', 0, exNote)}>
            <i className={'dot' + (sk.p === 2 ? ' exp' : sk.p === 1 ? ' on' : sk.p == null ? ' dq' : '')} title={sk.p === 2 ? 'Expertise' : sk.p === 1 ? 'Proficient' : sk.p == null ? 'Unbekannt' : 'Keine Proficiency'} />
            <span className="sk-n">{en}<small>{ab.toUpperCase()}</small></span>
            <span className="sk-v">{sgn(sk.v)}<Badge v={sk} /></span>
          </button></li>;
        })}
      </ul>
      {mySkills.length > 0 && <button type="button" className="linkbtn" onClick={() => setAll(x => !x)}>{allSkills ? 'Nur meine Skills zeigen' : 'Alle 18 Skills zeigen'}</button>}
    </Card>

    <Card title="Conditions" icon="skull" fold open={false} sum={c.conditions.length || c.exhaustion ? [...c.conditions, c.exhaustion ? 'Exhaustion ' + c.exhaustion : ''].filter(Boolean).join(', ') : 'keine'} k={c.conditions.length || c.exhaustion ? 'alert' : ''}>
      <div className="chips wrap">
        {CONDITIONS.map(n => <button type="button" key={n} className={'chip tog' + (c.conditions.includes(n) ? ' on red' : '')} onClick={() => togCond(n)} title={COND_DE[n]}>{n}</button>)}
      </div>
      {c.conditions.length > 0 && <ul className="mini">{c.conditions.map(n => <li key={n}><b>{n}</b> {COND_DE[n]}</li>)}</ul>}
      <div className="row gap">
        <span className="lbl">Exhaustion</span>
        <IconBtn n="minus" label="Exhaustion senken" onClick={() => upd(s => { s.c.exhaustion = Math.max(0, s.c.exhaustion - 1); })} />
        <b className="big">{c.exhaustion}</b>
        <IconBtn n="plus" label="Exhaustion erhöhen" onClick={() => upd(s => { s.c.exhaustion = Math.min(6, s.c.exhaustion + 1); })} />
        <span className="muted sm">{c.exhaustion ? `−${2 * c.exhaustion} auf d20-Tests, −${5 * c.exhaustion} ft Speed${c.exhaustion >= 6 ? ' · Tod' : ''}` : '−2 pro Stufe auf d20-Tests'}</span>
      </div>
    </Card>

    <Card title="Resistances, Languages & Tools" icon="shield" fold open={false} sum={[...D.resist.map(r => r.n + ' Resistance'), ...c.langs.map(l => l.n)].join(', ')}>
      <dl className="dl">
        <dt>Resistances</dt><dd>{D.resist.length ? D.resist.map((r, i) => <Chip key={i} k="em">{r.n} <small>· {r.src}</small></Chip>) : <Unk />}</dd>
        <dt>Immunities</dt><dd>{c.immun.length ? c.immun.map(r => <Chip key={r.id}>{r.n}</Chip>) : <Unk>keine eingetragen</Unk>}</dd>
        <dt>Senses</dt><dd>{D.isDB && <Chip>Darkvision 60 ft</Chip>}<Chip>Passive Perception {D.pp.v ?? '—'}</Chip></dd>
        <dt>Languages</dt><dd>{c.langs.map(l => <Chip key={l.id}>{l.n} <small>· {l.src}</small></Chip>)}{!c.langs.length && <Unk />}</dd>
        <dt>Tools</dt><dd>{c.tools.map(l => <Chip key={l.id}>{l.n} <small>· {l.src}</small></Chip>)}{!c.tools.length && <Unk />}</dd>
        <dt>Training</dt><dd className="sm">{c.profs || <Unk />}</dd>
      </dl>
      <div className="row gap wrap"><Btn k="sm ghost" icon="edit" onClick={() => open('defenses')}>Resistances</Btn><Btn k="sm ghost" icon="edit" onClick={() => open('profs')}>Languages & Tools</Btn></div>
    </Card>

    <Card title="Personality & Appearance" icon="overview" fold open={false} sum={[c.background, c.alignment].filter(Boolean).join(' · ') || 'noch leer'} right={<IconBtn n="edit" label="Bearbeiten" onClick={() => open('flavor')} />}>
      <dl className="dl">
        {[['Background', c.background], ['Alignment', c.alignment], ['XP', c.xp], ['Traits', c.flavor.traits], ['Ideals', c.flavor.ideals], ['Bonds', c.flavor.bonds], ['Flaws', c.flavor.flaws],
          ['Aussehen', [c.flavor.age && 'Alter ' + c.flavor.age, c.flavor.height, c.flavor.weight, c.flavor.eyes && 'Augen ' + c.flavor.eyes, c.flavor.skin && 'Haut/Schuppen ' + c.flavor.skin, c.flavor.hair, c.flavor.appearance].filter(Boolean).join(' · ')], ['Verbündete', c.flavor.allies]]
          .map(([a, b]) => <React.Fragment key={a}><dt>{a}</dt><dd className="pre">{b ?? <Unk />}{b === '' && <Unk />}</dd></React.Fragment>)}
      </dl>
    </Card>
  </div>;
}

export function HpCard({ compact }) {
  const { S, D, upd, open } = useApp();
  const hp = S.c.hp, max = D.hpMax.v, d = S.c.death;
  const pct = max ? Math.max(0, Math.min(100, (hp.cur ?? 0) / max * 100)) : 0;
  const death = (hp.cur === 0 || d.s > 0 || d.f > 0) && <div className="death">
    <span className="lbl">Death Saves</span>
    <span className="ds"><small>Successes</small>{[0, 1, 2].map(i => <button type="button" key={i} aria-label={'Erfolg ' + (i + 1)} className={'pip em' + (d.s > i ? ' on' : '')} onClick={() => upd(s => { s.c.death.s = s.c.death.s > i ? i : i + 1; })} />)}</span>
    <span className="ds"><small>Failures</small>{[0, 1, 2].map(i => <button type="button" key={i} aria-label={'Fehlschlag ' + (i + 1)} className={'pip red' + (d.f > i ? ' on' : '')} onClick={() => upd(s => { s.c.death.f = s.c.death.f > i ? i : i + 1; })} />)}</span>
    <DeathRoll />
  </div>;
  if (compact) return <div className="hprow">
    <button type="button" className="hpr-v" onClick={() => open('hp')} aria-label="Hit Points bearbeiten">
      <Icon n="heart" s={16} c="var(--red)" /><b>{hp.cur ?? '—'}</b><span>/ {max ?? '—'}</span>{hp.temp > 0 && <em>+{hp.temp}</em>}
      <span className="bar"><i style={{ width: pct + '%' }} /></span>
    </button>
    <IconBtn n="minus" k="red" label="Damage nehmen" onClick={() => open('hp', { mode: 'dmg' })} />
    <IconBtn n="plus" k="em" label="Heilen" onClick={() => open('hp', { mode: 'heal' })} />
    {death}
  </div>;
  return <Card title="Hit Points" icon="heart" k="hp">
    <button type="button" className="hpbig" onClick={() => open('hp')}>
      <span className="hpn"><b>{hp.cur ?? '—'}</b><span>/ {max ?? '—'}<Badge v={D.hpMax} /></span>{hp.temp > 0 && <span className="tmp">+{hp.temp} temp</span>}</span>
      <span className="bar"><i style={{ width: pct + '%' }} /></span>
      {max == null && <span className="unk">Max HP noch nicht eingetragen – hier tippen</span>}
    </button>
    <div className="row gap">
      <Btn k="red sm" icon="minus" onClick={() => open('hp', { mode: 'dmg' })}>Damage</Btn>
      <Btn k="em sm" icon="plus" onClick={() => open('hp', { mode: 'heal' })}>Heal</Btn>
      <Btn k="sm ghost" onClick={() => open('hp', { mode: 'temp' })}>Temp HP</Btn>
    </div>
    {death}
  </Card>;
}
function DeathRoll() {
  const { roll, upd } = useApp();
  return <Btn k="sm ghost" icon="dice" onClick={() => {
    const r = roll([{ label: 'd20', formula: '1d20' }], { label: 'Death Saving Throw', kind: 'save', d20: true, note: 'Nat 20: 1 HP. Nat 1: zwei Fehlschläge. ≥10 Erfolg.' });
    if (!r) return;
    upd(s => {
      const n = r.nat;
      if (n === 20) { s.c.hp.cur = 1; s.c.death = { s: 0, f: 0 }; }
      else if (n === 1) s.c.death.f = Math.min(3, s.c.death.f + 2);
      else if (r.total >= 10) s.c.death.s = Math.min(3, s.c.death.s + 1);
      else s.c.death.f = Math.min(3, s.c.death.f + 1);
    });
  }}>Würfeln</Btn>;
}
