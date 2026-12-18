import React, { useState } from 'react';
import { useApp, Card, Icon, Btn, IconBtn, Chip, Seg } from '../components/ui.jsx';
import { uid } from '../domain/index.js';

const SECT = [
  ['sessions', 'Sessions', 'Session Notes'], ['quests', 'Quests', 'Quests'], ['npcs', 'NPCs', 'NPCs'], ['locations', 'Locations', 'Locations'],
  ['dungeons', 'Dungeons', 'Dungeon Notes'], ['loot', 'Loot', 'Loot'], ['backstory', 'Backstory', 'Character Backstory'], ['notes', 'Notes', 'Persönliche Notizen'],
];
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

export default function Journal() {
  const { S, upd, open } = useApp();
  const [s, setS] = useState('sessions');
  const [q, setQ] = useState('');
  const sec = SECT.find(x => x[0] === s);
  const isText = s === 'backstory' || s === 'notes';
  const list = isText ? [] : (S.j[s] || []).filter(e => !q || (e.title + ' ' + e.body + ' ' + (e.tag || '')).toLowerCase().includes(q.toLowerCase()));
  const add = () => open('journalEdit', { sec: s, entry: { id: uid('j'), title: '', body: '', date: today(), status: s === 'quests' ? 'offen' : '', tag: '' }, isNew: true });
  return <div className="page">
    <div className="filters"><Seg k="sm" value={s} onChange={x => { setS(x); setQ(''); }} opts={SECT.map(x => [x[0], x[1]])} /></div>
    {isText ? <Card title={sec[2]} icon="journal">
      <textarea id={'j-' + s} className="jtext" rows={16} value={S.j[s] || ''} placeholder={s === 'backstory' ? 'Noch keine Backstory eingetragen.' : 'Persönliche Notizen…'} onChange={e => { const v = e.target.value; upd(st => { st.j[s] = v; }); }} />
      <p className="muted sm">Wird automatisch gespeichert.</p>
    </Card> : <>
      <div className="row gap">
        <input className="search" type="search" placeholder={'In ' + sec[2] + ' suchen'} value={q} onChange={e => setQ(e.target.value)} aria-label="Suchen" />
        <Btn k="gold sm" icon="plus" onClick={add}>Neu</Btn>
      </div>
      <div className="ents">
        {list.length === 0 && <p className="muted pad">Noch keine Einträge.</p>}
        {list.map(e => <article key={e.id} className="ent jent">
          <button type="button" className="ent-h" onClick={() => open('journalEdit', { sec: s, entry: e })}>
            <span className="ent-n">{e.title || 'Ohne Titel'}<small>{e.date}{e.tag ? ' · ' + e.tag : ''}</small></span>
            {s === 'quests' && <Chip k={e.status === 'erledigt' ? 'em' : e.status === 'gescheitert' ? 'red' : 'gold'}>{e.status || 'offen'}</Chip>}
          </button>
          {e.body && <p className="ent-d clamp3 pre">{e.body}</p>}
        </article>)}
      </div>
    </>}
  </div>;
}
export { SECT };
