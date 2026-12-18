import React, { useState } from 'react';
import { useApp, Card, Icon, Btn, IconBtn, Chip, Pips, Seg, Unconf } from '../components/ui.jsx';
import { RECHARGE, MASTERIES, ABN } from '../rules/rules2024.js';
import { ITEM_TYPES, sgn } from '../domain/index.js';
import { weaponStats } from './Combat.jsx';

export default function Inventory() {
  const { S, D, upd, open } = useApp();
  const [t, setT] = useState('all');
  const items = S.items.filter(i => t === 'all' || i.type === t);
  const weight = S.items.reduce((a, i) => a + (+i.weight || 0) * (+i.qty || 1), 0);
  const unknownW = S.items.some(i => i.weight == null || i.weight === '');
  const attuned = S.items.filter(i => i.attune?.on).length;
  const M = S.money;
  return <div className="page">
    <Card title="Currency" icon="ring" right={<IconBtn n="edit" label="Währung bearbeiten" onClick={() => open('money')} />}>
      <div className="coins">{[['pp', 'PP'], ['gp', 'GP'], ['ep', 'EP'], ['sp', 'SP'], ['cp', 'CP']].map(([k, l]) =>
        <button type="button" key={k} className={'coin ' + k} onClick={() => open('money')}><b>{M[k] ?? '—'}</b><small>{l}</small></button>)}</div>
      <div className="row gap sm muted"><span>Weight: <b>{weight.toFixed(1)} lb</b>{unknownW && ' (teils unbekannt)'}</span><span>Attuned: <b>{attuned}/3</b></span></div>
    </Card>
    <div className="filters">
      {new Set(S.items.map(i => i.type)).size > 1 && <Seg k="sm" value={t} onChange={setT} opts={[['all', 'Alle'], ...Object.entries(ITEM_TYPES).filter(([k]) => S.items.some(i => i.type === k))]} />}
    </div>
    <div className="row gap"><Btn k="gold sm" icon="plus" onClick={() => open('itemEdit', {})}>Item</Btn><Btn k="sm" icon="combat" onClick={() => open('itemTemplates')}>Aus SRD-Liste</Btn></div>
    <div className="ents">
      {items.length === 0 && <p className="muted pad">Keine Gegenstände in dieser Kategorie. Ausrüstung ist noch nicht eingetragen.</p>}
      {items.map(it => <ItemCard key={it.id} it={it} />)}
    </div>
  </div>;
}

function ItemCard({ it }) {
  const { S, D, upd, open } = useApp();
  const [o, setO] = useState(false);
  const set = fn => upd(s => fn(s.items.find(x => x.id === it.id)));
  const spells = (it.grants?.spells || []).map(id => S.spells.find(s => s.id === id)).filter(Boolean);
  const actions = S.feats.filter(f => f.itemId === it.id);
  const ws = it.type === 'weapon' ? weaponStats(it, D, S) : null;
  const ch = it.charges || {};
  return <article className={'ent item ' + (it.type === 'magic' || it.type === 'potion' ? 'magic' : '') + (it.equipped ? '' : ' dim')}>
    <button type="button" className="ent-h" onClick={() => setO(x => !x)} aria-expanded={o}>
      <span className="ent-n">{it.name}{it.qty > 1 && <em> ×{it.qty}</em>}<small>{ITEM_TYPES[it.type]}{it.weight != null && it.weight !== '' ? ' · ' + it.weight + ' lb' : ''}{it.homebrew ? ' · Homebrew' : ''}</small></span>
      <span className="ent-q">
        {ws && <span className="q atk">{sgn(ws.atk)}<small>Hit</small></span>}
        {ws && <span className="q dmg">{it.weapon.dmg}{ws.dmgMod ? sgn(ws.dmgMod) : ''}<small>{it.weapon.dtype}</small></span>}
        {it.type === 'armor' && <span className="q">{it.armor?.kind === 'shield' ? '+' : ''}{it.armor?.base}<small>AC</small></span>}
      </span>
    </button>
    <div className="ent-m">
      <button type="button" className={'chip tog' + (it.equipped ? ' on em' : '')} onClick={() => set(x => { x.equipped = !x.equipped; })}>{it.equipped ? 'Equipped' : 'Unequipped'}</button>
      {it.attune?.req === 'yes' && <button type="button" className={'chip tog' + (it.attune.on ? ' on gold' : '')} onClick={() => set(x => { x.attune.on = !x.attune.on; })}>{it.attune.on ? 'Attuned' : 'Not attuned'}</button>}
      {it.attune?.req === 'unknown' && <Chip k="uc">Attunement unbestätigt</Chip>}
      {(ch.max != null || it.charges?.used > 0 || it.id === 'ring-hw') && (ch.max != null
        ? <span className="uses"><Pips max={ch.max} used={ch.used} onToggle={d => set(x => { x.charges.used = Math.max(0, Math.min(x.charges.max, x.charges.used + d)); if (x.type === 'consumable' || x.type === 'potion') x.qty = x.charges.max - x.charges.used; })} /><small>{ch.max - ch.used}/{ch.max} · {RECHARGE[ch.recharge] || '—'}</small></span>
        : <Chip k="uc">Charges unbestätigt · genutzt {ch.used || 0}</Chip>)}
      {ws?.mastery && <Chip k="gold">Mastery: {ws.mastery}</Chip>}
      <div className="sp" />
      {ws && <Btn k="sm gold" icon="dice" onClick={() => open('attack', { itemId: it.id })}>Attack</Btn>}
      {(it.type === 'potion' || it.type === 'consumable') && <Btn k="sm" icon="check" onClick={() => set(x => { if (x.charges?.max != null) { x.charges.used = Math.min(x.charges.max, (x.charges.used || 0) + 1); x.qty = x.charges.max - x.charges.used; } else x.qty = Math.max(0, (+x.qty || 1) - 1); })}>Use</Btn>}
    </div>
    {o && <div className="ent-x">
      {it.desc && <p className="ent-d">{it.desc}</p>}
      {ws && <p className="sm muted">{(it.weapon.props || []).join(', ')} · {ABN[ws.ab]} · {ws.prof ? 'proficient' : 'nicht proficient'}{it.weapon.mastery ? ` · Mastery ${it.weapon.mastery}: ${MASTERIES[it.weapon.mastery] || ''}${ws.mastery ? '' : ' (nicht als Weapon Mastery gewählt)'}` : ''}</p>}
      {spells.map(sp => <div key={sp.id} className="granted">
        <Icon n="spells" s={16} c="var(--vio)" /><span><b>{sp.name}</b> · {sp.time} · {sp.range}<small>Gewährter Spell · kein Arcane-Trickster-Slot</small></span>
        <Btn k="sm vio" onClick={() => open('cast', { spellId: sp.id })}>Cast</Btn>
        <IconBtn n="trash" label={sp.name + ' entfernen'} onClick={() => open('confirm', { title: sp.name + ' entfernen?', text: 'Der Spell wird vom Item ' + it.name + ' entfernt.', ok: 'Entfernen', fn: () => upd(s => { s.spells = s.spells.filter(x => x.id !== sp.id); const i = s.items.find(x => x.id === it.id); if (i.grants?.spells) i.grants.spells = i.grants.spells.filter(x => x !== sp.id); }) })} />
      </div>)}
      {actions.map(f => <div key={f.id} className="granted"><Icon n="bolt" s={16} /><span><b>{f.name}</b><small>Gewährte Aktion/Fähigkeit</small></span><IconBtn n="edit" label={f.name + ' bearbeiten'} onClick={() => open('homebrew', { id: f.id })} /><IconBtn n="trash" label={f.name + ' entfernen'} onClick={() => open('confirm', { title: f.name + ' entfernen?', text: 'Die Aktion wird vom Item ' + it.name + ' entfernt.', ok: 'Entfernen', fn: () => upd(s => { s.feats = s.feats.filter(x => x.id !== f.id); delete s.used[f.id]; }) })} /></div>)}
      {it.spellCfg && spells.length > 0 && <div className="cfg">
        <b className="sm">Item-Spell-Einstellungen</b>
        <dl className="dl tight">
          <dt>Charges</dt><dd>{ch.max ?? <Unconf />} {ch.max == null && <span className="muted sm">(Zähler läuft trotzdem)</span>}</dd>
          <dt>Recharge</dt><dd>{ch.recharge === 'unknown' ? <Unconf /> : RECHARGE[ch.recharge]}</dd>
          <dt>Attunement</dt><dd>{it.attune?.req === 'unknown' ? <Unconf /> : it.attune?.req === 'yes' ? 'Erforderlich' : 'Nicht erforderlich'}</dd>
          <dt>Casting Level</dt><dd>{it.spellCfg.castLevel}{!it.spellCfg.confirmed && <Unconf />}</dd>
          <dt>Modifier</dt><dd>{it.spellCfg.ability ? ABN[it.spellCfg.ability] + ' ' + sgn(D.mods[it.spellCfg.ability].v) : it.spellCfg.fixed != null ? 'Fest ' + sgn(it.spellCfg.fixed) : <Unconf>unbestätigt – wird als +0 gerechnet</Unconf>}</dd>
        </dl>
      </div>}
      <div className="row gap wrap">
        <Btn k="sm ghost" icon="edit" onClick={() => open('itemEdit', { id: it.id })}>Bearbeiten</Btn>
        <Btn k="sm ghost" icon="plus" onClick={() => open('addSpell', { itemId: it.id })}>Spell zuordnen</Btn>
        <Btn k="sm ghost" icon="bolt" onClick={() => open('homebrew', { preset: { itemId: it.id, origin: it.name, cat: 'action', tag: 'homebrew' } })}>Aktion/Bonus zuordnen</Btn>
        <Btn k="sm ghost red" icon="trash" onClick={() => open('confirm', { title: it.name + ' löschen?', text: spells.length ? 'Auch die gewährten Spells (' + spells.map(s => s.name).join(', ') + ') und Actions werden entfernt.' : 'Das Item wird gelöscht.', ok: 'Löschen', fn: () => upd(s => { s.items = s.items.filter(x => x.id !== it.id); s.spells = s.spells.filter(x => x.itemId !== it.id); s.feats = s.feats.filter(x => x.itemId !== it.id); }) })}>Löschen</Btn>
      </div>
    </div>}
  </article>;
}
