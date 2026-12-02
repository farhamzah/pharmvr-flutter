import React, { useState } from 'react';
import { SecondaryController, useSecondary } from './controller';
import { Action, RECIPE, Station, acceptedCount, countsFor, pendingRejects } from './model';
import { Point, PORTAL, STATIONS, inReach } from './navigation';
import { stationChoices } from './actions';
import './secondary.css';

export default function SecondaryHud({ controller, selected, onSelect, point, onAction, onClose, onDoor, doorOpen, audio, onAudio }:
  { controller: SecondaryController; selected: Station | null; onSelect: (s: Station) => void; point: Point;
    onAction: (a: Action) => void; onClose: () => void; onDoor: () => void; doorOpen: boolean; audio: boolean; onAudio: () => void }) {
  const s = useSecondary(controller);
  const [journal, setJournal] = useState(false), [reflection, setReflection] = useState(''), [stationsOpen,setStationsOpen]=useState(false);
  const reached = !!selected && inReach(point, selected);
  const choices = selected ? stationChoices(s, selected) : [];
  return <div className="sp-ui" data-secondary-ui>
    <header className="sp-header"><div className="sp-brand"><img className="sp-mark" src="/assets/logo.png" alt="" /><div><strong>PharmVR</strong><small>VIRTUAL PHARMACEUTICAL MANUFACTURING</small></div></div>
      <div className="sp-title"><span>PENGEMASAN SEKUNDER</span><strong>Dari blister ke Finished Goods</strong></div>
      <div className="sp-batch"><span>{s.mode} · Draf</span><strong>{RECIPE.batch}</strong></div>
    </header>
    <div className="sp-toolbar"><button aria-expanded={stationsOpen} onClick={()=>setStationsOpen(!stationsOpen)}>Stasiun</button><button onClick={onDoor} disabled={Math.hypot(point.x-PORTAL.center[0],point.z-PORTAL.center[2])>2.2} title="Dekati pintu personel untuk menggunakan handle">{doorOpen ? 'Tutup pintu' : 'Pintu'}</button><button onClick={onAudio}>{audio ? 'Audio aktif' : 'Audio'}</button><button aria-expanded={journal} onClick={() => setJournal(!journal)}>Catatan · {s.events.length}</button></div>
    <nav className={'sp-stations'+(stationsOpen?' is-open':'')} aria-label="Stasiun pengemasan">{Object.entries(STATIONS).map(([key, station], i) => <button key={key} className={selected === key ? 'is-active' : ''} onClick={() => {onSelect(key as Station);setStationsOpen(false);}}><span>{String(i + 1).padStart(2, '0')}</span>{station.label}</button>)}</nav>
    {selected && <aside className="sp-panel"><div className="sp-panel-heading"><div><small>STASIUN {Object.keys(STATIONS).indexOf(selected) + 1}</small><h2>{STATIONS[selected].label}</h2></div><button aria-label="Tutup panel stasiun" onClick={onClose}>×</button></div>
      {!reached && <p className="sp-distance">Berjalan mendekati stasiun untuk menggunakan alat. Jarak {Math.hypot(point.x - STATIONS[selected].position[0], point.z - STATIONS[selected].position[2]).toFixed(1)} m.</p>}
      <details className="sp-recipe"><summary>Dokumen bets & hasil pengamatan</summary><p>{RECIPE.product}<br />Bets {RECIPE.batch} · ED {RECIPE.expiry}<br />Karton {RECIPE.carton} · Artwork {RECIPE.artwork}<br />Leaflet {RECIPE.leaflet}<br />2 blister/karton · 12 karton/case<br />Contoh bobot 35,00–36,00 g · Alat IPC: 35,40 g</p><code>{RECIPE.barcode}</code><small>Seluruh angka adalah contoh draf yang belum divalidasi.</small></details>
      {selected === 'reject' && <p>{pendingRejects(s).length ? pendingRejects(s).map(u => `${u.id}: ${u.fault} · ${u.weight.toFixed(2)} g`).join(' / ') : 'Tidak ada produk menunggu keputusan reject.'}</p>}
      {selected === 'handover' && <div className="sp-tally"><table><caption>Catatan hitung per material</caption><thead><tr><th>Bahan</th><th>Keluar</th><th>Baik</th><th>Reject</th><th>Sampel</th><th>Sisa</th></tr></thead><tbody>{Object.entries(countsFor(s)).map(([key, row]) => <tr key={key}><th>{key}</th><td>{row.issued}</td><td>{row.accepted}</td><td>{row.rejected}</td><td>{row.sample}</td><td>{row.unused}</td></tr>)}</tbody></table></div>}
      <div className="sp-choices">{choices.map((choice, i) => <button key={`${i}-${choice.action.type}`} disabled={!reached} onClick={() => onAction(choice.action)}><span>{choice.label}</span>{choice.detail && <small>{choice.detail}</small>}</button>)}</div>
      {s.mode === 'Training' && <><p className="sp-coach">Amati → cocokkan dengan dokumen → lakukan tindakan → jelaskan alasan. Pindah stasiun atau selesai animasi tidak menyelesaikan latihan.</p><button onClick={() => onAction({ type: 'modeling', station: selected })}>Lihat contoh keputusan instruktur</button></>}
      {s.mode !== 'Assessment' && <button className="sp-hint" onClick={() => onAction({ type: 'hint' })}>Minta petunjuk · {s.hints}</button>}
    </aside>}
    {journal && <aside className="sp-journal"><div className="sp-panel-heading"><h2>Catatan latihan lokal</h2><button aria-label="Tutup bukti" onClick={() => setJournal(false)}>×</button></div><p>{s.events.length} tindakan · {s.mistakes} kesalahan · {s.hints} bantuan</p>
      <label>Jelaskan alasan keputusan<textarea value={reflection} onChange={e => setReflection(e.target.value)} placeholder="Hubungkan risiko mix-up, IPC, reject, dan ketertelusuran…" /></label><button onClick={() => onAction({ type: 'reflect', reason: reflection })}>Catat refleksi</button>
      <small>Catatan sementara. Materi dan rubrik belum disahkan; tidak ada nilai atau hasil resmi.</small>
      <ol className="sp-event-list">{s.events.slice(-8).reverse().map(event => <li key={event.client_event_id}><strong>{event.action}</strong><span>{event.accepted ? 'Tercatat' : 'Diblokir'} · {event.reason}</span></li>)}</ol>
    </aside>}
    <div className={`sp-feedback ${s.feedbackKind}`} role="status"><span>{s.machine === 'running' ? '●' : s.machine === 'emergency' ? '■' : '◉'}</span><div><strong>{s.machine === 'running' ? 'Lini berjalan' : s.machine === 'emergency' ? 'Emergency stop' : 'Lini berhenti'}</strong><p>{s.feedback}</p></div></div>
    <footer className="sp-status"><span>Baik <strong>{acceptedCount(s)} / {RECIPE.target}</strong></span><span>Reject <strong>{s.units.filter(u => u.destination === 'rejected').length}</strong></span><span>Case <strong>{s.cases} / 2</strong></span><span className={s.handover ? 'sp-quarantine' : ''}>{s.handover?'FG — KARANTINA':'Dalam proses'}</span></footer>
    <div className="sp-controls-help">WASD / joystick untuk berjalan · Seret layar untuk melihat · E untuk pintu terdekat</div>
  </div>;
}
