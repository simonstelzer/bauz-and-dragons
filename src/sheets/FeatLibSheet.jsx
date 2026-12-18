import React from 'react';
import { useApp, Sheet, Icon, Chip } from '../components/ui.jsx';
import { FEAT_LIB } from '../rules/rules2024.js';
import { uid } from '../domain/index.js';

export function FeatLibSheet({ onClose }) {
  const { S, upd, toast, open } = useApp();
  const has = n => S.feats.some(f => (f.name || '').toLowerCase() === n.toLowerCase());
  const add = ([name, kat, src, prereq, desc, extra = {}]) => {
    upd(s => { s.feats.push({ id: uid('ft'), name, origin: kat + ' · ' + src, cat: 'feat', tag: 'official', econ: 'passive', dice: '', dtype: '', heal: false, save: '', dcMode: 'spell', dc: null, atkMode: 'none', atk: null, maxMode: 'none', maxUses: null, recharge: 'long', active: true, prereq, desc, ...extra }); });
    toast(name + ' hinzugefügt');
  };
  const groups = [...new Set(FEAT_LIB.map(f => f[1]))];
  return <Sheet title="Offizielle Feats (2024)" onClose={onClose} wide>
    <p className="hint"><Icon n="info" s={14} />Kurzfassungen der Regeln 2024. Fehlt ein Feat, lege es über „Eigenes Feat“ an.</p>
    {groups.map(g => <div key={g}><h4>{g}</h4>
      <ul className="pick full">{FEAT_LIB.filter(f => f[1] === g).map(f => <li key={f[0]}><button type="button" disabled={has(f[0])} onClick={() => add(f)}>
        <span><b>{f[0]}</b>{has(f[0]) && <Chip k="em">schon vorhanden</Chip>}<small>{f[3] ? 'Voraussetzung: ' + f[3] + ' · ' : ''}{f[4]}</small></span>{!has(f[0]) && <Icon n="plus" s={18} />}</button></li>)}</ul>
    </div>)}
    <p><button type="button" className="linkbtn" onClick={() => { onClose(); open('homebrew', { preset: { cat: 'feat', tag: 'official' } }); }}>Eigenes Feat anlegen</button></p>
  </Sheet>;
}
