import {useState, type ReactNode} from 'react';
import {equipmentPhotoUrl, factoryAreaNotes, factoryEquipment} from './factoryGuide';
import {departments, factoryDestinations, hall, mapDesk, portals, viraPosition, type DepartmentId, type Portal} from './factoryLayout';

export type DoorDecision =
  | {state: 'ready' | 'locked' | 'unavailable' | 'checking'; reason: string}
  | {state: 'pretest'; moduleSlug: string; reason: string};
const order = ['Persiapan personel', 'Hygiene', 'Locker / Gowning', 'Airlock', 'Koridor Produksi'];
export const productionDirections = order.join(' → ');

const pin = (x: number, z: number) => ({x: 192 + x * 12.8, y: 137 + z * 11.8});
export function FacilityDiagram({selected}: {selected?: string}) {
  const north = pin(0, -hall.halfDepth), south = pin(0, hall.halfDepth);
  return <svg className="r06-diagram" viewBox="0 0 384 278" role="img" aria-label="Denah Factory Lobby dengan sembilan departemen dan jalur personel">
    <title>Denah orientasi Factory Lobby R06</title>
    <defs>
      <pattern id="r06-grid" width="12.8" height="11.8" patternUnits="userSpaceOnUse">
        <path d="M 12.8 0 L 0 0 0 11.8" fill="none" stroke="#8fc6eb" strokeOpacity=".17" strokeWidth="1"/>
      </pattern>
    </defs>
    <rect width="384" height="278" rx="13" fill="#102c4d"/>
    <rect x={51.2} y={north.y} width={281.6} height={south.y - north.y} rx="7" fill="#244766" stroke="#9bc1df"/>
    <rect x={51.2} y={north.y} width={281.6} height={south.y - north.y} rx="7" fill="url(#r06-grid)"/>
    <path d={'M 192 252 L 192 17'} stroke="#70d1ff" strokeWidth="4" strokeLinecap="round" strokeDasharray="6 5"/>
    <path d="M 17 220 L 17 69" stroke="#ebb97e" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 5"/>
    <text x="24" y="213" fill="#ffd6a1" fontSize="9" transform="rotate(-90 24 213)">LOGISTIK DI LUAR LOBBY · KONSEP</text>
    <text x="199" y="14" fill="#eaf7ff" fontSize="11">N / HYGIENE</text>
    <text x="199" y="257" fill="#eaf7ff" fontSize="11">LOBBY PREMIUM</text>
    {[{item: mapDesk, label: 'Peta'}, {item: viraPosition, label: 'Vira'}].map(({item, label}) => {
      const pos = pin(item.x, item.z);
      return <g key={label}>
        <rect x={pos.x - item.width * 6.4} y={pos.y - item.depth * 5.9} width={item.width * 12.8}
          height={item.depth * 11.8} rx="4" fill="#719dbc" stroke="#c8e9ff"/>
        <text x={pos.x} y={pos.y + 3} textAnchor="middle" fill="#112d48" fontSize="9" fontWeight="700">{label}</text>
      </g>;
    })}
    {portals.map(portal => {
      const at = pin(portal.x, portal.z);
      const accent = portal.id === selected ? '#ffce8b' : portal.id === 'production' ? '#aadfff' : '#e5f5ff';
      const east = portal.wing === 'east';
      return <g key={portal.id}>
        <circle cx={at.x} cy={at.y} r={portal.id === selected ? 7 : 4.7} fill={accent}/>
        <text x={at.x + (east ? -10 : 10)} y={at.y + 4} fill={accent} textAnchor={east ? 'end' : 'start'} fontSize="10" fontWeight="700">
          {portal.short}
        </text>
      </g>;
    })}
  </svg>;
}

export function FacilityPanel({onClose, getStatus}: {
  onClose: () => void; getStatus: (portal: Portal) => DoorDecision;
}) {
  const [selection, setSelection] = useState(departments[0]);
  const [view, setView] = useState<'map' | 'equipment'>('map');
  const [index, setIndex] = useState(0);
  const area = selection.id as DepartmentId;
  const equipment = factoryEquipment[area];
  const item = equipment[index];
  return <div className="r06-panel-scrim" onPointerDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="r06-panel" role="dialog" aria-label="Peta fasilitas" aria-modal="true">
      <header><div><span>PHARMVR / DIREKTORI PABRIK</span><h2>Peta fasilitas</h2></div>
        <button autoFocus onClick={onClose} aria-label="Tutup panel">Tutup</button>
      </header>
      <div className="r06-map-controls" aria-label="Mode peta">
        <button aria-pressed={view === 'map'} onClick={() => setView('map')}>Denah</button>
        <button aria-pressed={view === 'equipment'} onClick={() => setView('equipment')}>Peralatan</button>
      </div>
      {view === 'map' && <FacilityDiagram selected={selection.id}/>}
      <div className="r06-map-controls" aria-label="Departemen">
        {departments.map(portal => <button key={portal.id} type="button" aria-pressed={selection.id === portal.id}
          onClick={() => { setSelection(portal); setIndex(0); }}>{portal.number} · {portal.title}</button>)}
      </div>
      {view === 'map' ? <>
        <div className="r06-map-note">
          <strong>{selection.scene ? factoryDestinations[selection.scene].title : selection.title}</strong>
          <p>{area === 'production' ? productionDirections : factoryAreaNotes[area]}</p>
          <p>{getStatus(selection).reason}</p>
        </div>
        <p className="r06-legend">Garis biru: jalur personel. Garis emas: logistik terpisah di luar lobby, berupa skema orientasi.</p>
      </> : <>
        {item ? <>
          <div className="r06-map-controls" aria-label="Pilih peralatan">
            {equipment.map((machine, i) => <button key={machine.name} type="button" aria-pressed={index === i}
              onClick={() => setIndex(i)}>{machine.name}</button>)}
          </div>
          <figure className="r06-equipment-card" aria-live="polite">
            <div className="r06-equipment-photo" role="img" aria-label={'Ilustrasi ' + item.name}
              style={{backgroundImage: 'url(' + equipmentPhotoUrl(item.photo) + ')',
                backgroundPosition: item.photo[1]}}/>
            <figcaption>
              <div className="r06-equipment-brand"><img src="/assets/logo.png" alt=""/>PharmVR</div>
              <strong>{item.name}</strong>
              <p className="r06-equipment-room">{item.room}</p>
              <p>{item.purpose}</p>
              <small>Ilustrasi peralatan</small>
            </figcaption>
          </figure>
        </> : <p>Belum ada peralatan yang dimodelkan di area ini.</p>}
      </>}
    </section>
  </div>;
}

export function FactoryHeader({preview, onMap, onVira, onAudio, muted}: {
  preview: boolean; onMap: () => void; onVira: () => void; onAudio: () => void; muted: boolean;
}) {
  return <header className="r06-header">
    <div className="r06-brand"><img src="/assets/logo.png" alt=""/><div>
      <small>PHARMVR / 06</small><strong>Factory Lobby</strong>
      {preview && <em>PROTOTIPE LOKAL · TANPA BACKEND</em>}
    </div></div>
    <nav aria-label="Panduan Factory Lobby">
      <button onClick={onMap}>Peta fasilitas</button><button onClick={onVira}>Vira</button>
      <button onClick={onAudio} aria-pressed={!muted}>{muted ? 'Audio' : 'Bisukan'}</button>
    </nav>
  </header>;
}

export function FactoryCue({children, action}: {children: ReactNode; action?: ReactNode}) {
  return <section className="r06-cue"><div role="status">{children}</div>{action}</section>;
}

