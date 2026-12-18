import React, { useState } from 'react';
import { useApp, Card, Icon, Btn, IconBtn, Chip, Pips, Unconf, Seg } from '../components/ui.jsx';
import { SPELL_SRC, ABN } from '../rules/rules2024.js';
import { sgn } from '../domain/index.js';

export default function Spells() {
  const { S, D, upd, open } = useApp();
  const [src, setSrc] = useState('all');
  const [info, setInfo] = useState(false);
  const c = S.c;
  const cls = S.spells.filter(s => s.src === 'class');
  const cantrips = cls.filter(s => s.level === 0).length;
  const prepared = cls.filter(s => s.level > 0 && s.prepared).length;
  const srcs = ['all', ...Object.keys(SPELL_SRC).filter(k => S.spells.some(s => s.src === k))];
  const list = S.spells.filter(s => src === 'all' || s.src === src).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
  const levels = [...new Set(list.map(s => s.level))];
  const conc = S.conc ? S.spells.find(s => s.id === S.conc) : null;
  const missC = Math.max(0, D.cantripMax - cantrips), missP = Math.max(0, D.prepMax - prepared);
  return <div className="page">
    <section className="card magic spellhead">
      <div className="sh-top">
        {D.isAT ? <>
          <button type="button" className="sh-v" onClick={() => open('override', { k: 'spellAtk', label: 'Spell Attack Bonus', calc: D.spellAtk })}><small>Spell Attack</small><b>{sgn(D.spellAtk.v)}</b></button>
          <button type="button" className="sh-v" onClick={() => open('override', { k: 'spellDC', label: 'Spell Save DC', calc: D.spellDC })}><small>Save DC</small><b>{D.spellDC.v ?? '—'}</b></button>
          <div className="sh-slots">{D.slots.map(s => <div className="slot" key={s.l}><small>Slots L{s.l}</small>
            <Pips k="vio" max={s.max} used={s.used} onToggle={d => upd(x => { x.slotsUsed[s.l] = Math.max(0, Math.min(s.max, (x.slotsUsed[s.l] || 0) + d)); })} /></div>)}</div>
        </> : <p className="muted sm">Kein Class-Spellcasting auf diesem Level. Item-, Species-, Feat- und Homebrew-Spells funktionieren trotzdem.</p>}
        <div className="sp" />
        <IconBtn n="info" label="Spellcasting-Details" onClick={() => setInfo(x => !x)} />
        <Btn k="sm vio" icon="plus" onClick={() => open('addSpell')}>Spell</Btn>
      </div>
      {D.isAT && (missC > 0 || missP > 0) && <button type="button" className="todo" onClick={() => open('addSpell')}><Icon n="spells" s={15} />Noch wählen: {[missC && missC + ' Cantrip' + (missC > 1 ? 's' : ''), missP && missP + ' Level-1-Spell' + (missP > 1 ? 's' : '')].filter(Boolean).join(' und ')}<Icon n="chev" s={15} /></button>}
      {info && <div className="sh-info">
        <dl className="dl tight">
          <dt>Ability</dt><dd>Intelligence ({sgn(D.mods.int.v)})</dd>
          <dt>Focus</dt><dd>Arcane Focus{c.settings.ttFocus ? " oder Thieves' Tools" : ''}</dd>
          <dt>Cantrips</dt><dd>{cantrips} von {D.cantripMax} (Mage Hand ist Pflicht)</dd>
          <dt>Vorbereitet</dt><dd>{prepared} von {D.prepMax} Spells aus der Wizard-Liste, alle Schools (2024)</dd>
        </dl>
        {(cantrips > D.cantripMax || prepared > D.prepMax) && <p className="hint warn"><Icon n="warn" s={14} />Mehr als laut Tabelle erlaubt. Ist erlaubt, aber mit dem DM abklären.</p>}
      </div>}
    </section>
    {conc && <div className="concbar"><Icon n="spells" s={16} /> Concentration: <b>{conc.name}</b><div className="sp" /><Btn k="sm ghost" onClick={() => upd(s => { s.conc = null; })}>Beenden</Btn></div>}
    {srcs.length > 2 && <Seg k="sm" value={src} onChange={setSrc} opts={srcs.map(k => [k, k === 'all' ? 'Alle' : SPELL_SRC[k]])} />}
    {list.length === 0 && <p className="muted pad">Noch keine Spells. Tippe auf „+ Spell“.</p>}
    {levels.map(l => <React.Fragment key={l}>
      <h4 className="gh">{l === 0 ? 'Cantrips' : 'Level ' + l}</h4>
      <div className="ents">{list.filter(s => s.level === l).map(sp => <SpellCard key={sp.id} sp={sp} />)}</div>
    </React.Fragment>)}
  </div>;
}

export function SpellCard({ sp }) {
  const { S, D, upd, open } = useApp();
  const [o, setO] = useState(false);
  const item = sp.itemId ? S.items.find(i => i.id === sp.itemId) : null;
  const srcLabel = item ? 'Magic Item: ' + item.name : SPELL_SRC[sp.src] || sp.src;
  const mode = sp.mode || 'none';
  return <article className={'ent spell ' + (sp.mode === 'heal' ? 'heal' : 'magic') + (sp.src === 'class' && sp.level > 0 && !sp.prepared ? ' dim' : '')}>
    <button type="button" className="ent-h" onClick={() => setO(x => !x)} aria-expanded={o}>
      <span className="ent-n">{sp.name}<small>{sp.school} · {srcLabel}</small></span>
      <span className="ent-q">
        {mode === 'attack' && <span className="q atk">{sgn(D.spellAtk.v)}<small>Hit</small></span>}
        {mode.startsWith('save') && <span className="q dc">{D.spellDC.v ?? '?'}<small>{mode.split(':')[1]?.toUpperCase()} DC</small></span>}
        {sp.dice && <span className={'q ' + (mode === 'heal' ? 'heal' : 'dmg')}>{sp.dice}<small>{sp.dtype || (mode === 'heal' ? 'HP' : '')}</small></span>}
      </span>
    </button>
    <div className="ent-m">
      <Chip>{sp.time}</Chip>
      {sp.conc && <Chip k="vio">Concentration</Chip>}
      {item && <Chip k={item.unconfirmed ? 'uc' : ''}>{item.charges.max != null ? `Charges ${item.charges.max - item.charges.used}/${item.charges.max}` : `Charges ? · genutzt ${item.charges.used}`}</Chip>}
      {sp.src === 'class' && sp.level > 0 && <button type="button" className={'chip tog' + (sp.prepared ? ' on vio' : '')} onClick={() => upd(s => { const x = s.spells.find(y => y.id === sp.id); x.prepared = !x.prepared; })}>{sp.prepared ? 'Prepared' : 'Not prepared'}</button>}
      <div className="sp" />
      <Btn k="sm vio" icon="spells" onClick={() => open('cast', { spellId: sp.id })}>Cast</Btn>
    </div>
    {o && <div className="ent-x">
      <dl className="dl tight">
        <dt>Components</dt><dd>{sp.comp || '—'}</dd>
        <dt>Duration</dt><dd>{sp.duration || '—'}</dd>
        <dt>Wurf</dt><dd>{mode === 'attack' ? 'Spell Attack' : mode.startsWith('save') ? mode.split(':')[1].toUpperCase() + ' Saving Throw' : mode === 'heal' ? 'Healing' : mode === 'auto' ? 'Trifft automatisch' : '—'}</dd>
        <dt>Upcasting</dt><dd>{sp.upcast || '—'}</dd>
        <dt>Herkunft</dt><dd>{srcLabel}</dd>
        <dt>Kosten</dt><dd>{sp.level === 0 ? 'Keine (Cantrip)' : item ? 'Item-Charges, kein Spell Slot' : sp.src === 'class' ? 'Spell Slot' : sp.ownUses ? 'Eigene Uses' : 'Spell Slot oder eigene Uses'}</dd>
      </dl>
      <p className="ent-d">{sp.desc}</p>
      <div className="chips wrap"><Chip>Range {sp.range}</Chip>{sp.ritual && <Chip>Ritual</Chip>}{sp.mandatory && <Chip k="gold">Required Cantrip</Chip>}{sp.official === 'summary' && <Chip k="muted">Regel-Kurzfassung</Chip>}{sp.src === 'homebrew' && <Chip k="hb">Homebrew</Chip>}</div>
      <div className="row gap wrap">
        <Btn k="sm ghost" icon="edit" onClick={() => open('spellEdit', { spellId: sp.id })}>Bearbeiten</Btn>
        {sp.src === 'class' && !sp.mandatory && <Btn k="sm ghost" icon="next" onClick={() => open('addSpell', { swapId: sp.id, level: sp.level })}>Austauschen</Btn>}
        {!sp.mandatory && <Btn k="sm ghost red" icon="trash" onClick={() => open('confirm', { title: sp.name + ' entfernen?', text: item ? 'Der Spell wird auch vom Item „' + item.name + '“ gelöst.' : 'Der Spell wird aus deinem Spellbook entfernt.', ok: 'Entfernen', fn: () => upd(s => { s.spells = s.spells.filter(x => x.id !== sp.id); s.items.forEach(i => { if (i.grants?.spells) i.grants.spells = i.grants.spells.filter(id => id !== sp.id); }); if (s.conc === sp.id) s.conc = null; }) })}>Entfernen</Btn>}
      </div>
    </div>}
  </article>;
}
