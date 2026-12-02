import {useRd} from '../rd-complex-r01/store';
import { Html } from '@react-three/drei';
import { useEffect, useState, type FormEvent } from 'react';
import { create } from 'zustand';
import { useAppStore } from '../../stores/useAppStore';
import { equipment, type EquipmentId, type LearningMode, type Parameter } from '../rnd-equipment-next/catalog';
import { equipmentEvidence, type EquipmentAction } from '../rnd-equipment-next/process';
import { airParts, MachineModel, moldParts } from './MachineModels';
import { airStopped, applyMoldPreparation, machineAction, newMachineSession, trainingQuantity, type MachineSession, type MoldAction } from './machineRun';
import { loadWavePartGuide, wavePartGuide } from './partGuide';
import { WavePartLens } from './WavePartLens';
import { speakVira,stopVira } from '../vira/ViraSpeechService';
import './stations.css';

const placements = [
  { id: 'S11-FBC', area: 'pilot', p: [-15.1, 0, -25.9] },
  { id: 'S11-SD', area: 'pilot', p: [-12.3, 0, -25.9] },
  { id: 'S13-SUP', area: 'formulation', p: [-9.55, 0, -12.2] },
  { id: 'S13-OVU', area: 'formulation', p: [-6.95, 0, -12.25] },
] as const;

type Sessions = Partial<Record<EquipmentId, MachineSession>>;
const useMachines = create<{ sessions: Sessions; detail: EquipmentId | null; showDetail: (id: EquipmentId | null) => void; update: (id: EquipmentId, next: MachineSession) => void }>(set => ({
  sessions: {},
  detail: null,
  showDetail: detail => set({ detail }),
  update: (id, next) => set(state => ({ sessions: { ...state.sessions, [id]: next } })),
}));

export function wave3MachinesForRoom(area: string) {
  return placements.filter(item => item.area === area).map(({ id }) => ({ id, label: equipment[id].title }));
}

export function Wave3RoomEquipment({ area, activeStation, paused = false, onSelect }: {
  area: string; activeStation?: string | null; paused?: boolean; onSelect?: (id: string) => void;
}) {
  const { sessions, update, detail } = useMachines();
  const pose=useRd(s=>s.pose);
  return <group name="RD-Wave3-Machines">{placements.filter(item => item.area === area).map(({ id, p }) => {
    const session = sessions[id];
    const open = activeStation === id;
    return <group key={id} position={[...p]}>
      <MachineModel id={id} session={session} paused={paused} open={open} select={part => {
        if (!paused && session) update(id, machineAction(session, { type: 'inspect', part }));
      }} />
      <WavePartLens open={open && detail === id} machineName={id + (id.startsWith('S13') ? '-bench' : '-machine')}
        part={session?.run.selectedPart ?? null}/>
      {onSelect && !activeStation && !paused && (area!=='pilot'||Math.hypot(pose.x-p[0],pose.z-p[2])<3) && <Html position={[0, id.startsWith('S11') ? 2.36 : 1.55, .3]} center distanceFactor={6} zIndexRange={[4, 0]}>
        <button type="button" className="wave3-marker" onClick={() => onSelect(id)}>{equipment[id].title}</button>
      </Html>}
    </group>;
  })}</group>;
}

const modes: LearningMode[] = ['training', 'practice', 'assessment'];
const levels = { low: 'Rendah', medium: 'Sedang', high: 'Tinggi' } as const;
const phases: Record<MachineSession['run']['phase'], string> = {
  setup: 'Persiapan', ready: 'Siap', running: 'Berjalan', observed: 'Pengamatan tercatat', collected: 'Hasil tersedia',
  filling: 'Pengisian', cooling: 'Pendinginan', ready_release: 'Siap dilepas', complete: 'Selesai',
};

function downloadEvidence(id: EquipmentId, session: MachineSession) {
  const data = { ...equipmentEvidence(session.run), preparation: session.preparation.log, inspected_units: session.inspection.map(index => index + 1) };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = id + '-bukti-lokal.json';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Wave3StationPanel({ station, close, paused = false, learningOnly = false }: { station: string; close: () => void; paused?: boolean; learningOnly?:boolean }) {
  const id = placements.find(item => item.id === station)?.id;
  if (!id) return null;
  return <MachineControls key={id} id={id} close={close} paused={paused} learningOnly={learningOnly}/>;
}

function MachineControls({ id, close, paused, learningOnly }: { id: EquipmentId; close: () => void; paused: boolean; learningOnly:boolean }) {
  const { sessions, update, detail, showDetail } = useMachines();
  const session = sessions[id];
  const spec = equipment[id];
  const [mode, setMode] = useState<LearningMode>('training');
  const [inspectOnly,setInspectOnly]=useState(false);
  const [deviation, setDeviation] = useState(false);
  const [coaching, setCoaching] = useState(false);
  const [answer, setAnswer] = useState('');
  const [mass, setMass] = useState('');
  const [feedback, setFeedback] = useState('');
  const [packet, setPacket] = useState<Awaited<ReturnType<typeof loadWavePartGuide>> | null>(null);
  const spatial = useAppStore(state => state.isVRActive || state.platform === 'cardboard');
  const mold = id === 'S13-SUP' || id === 'S13-OVU';
  const parts = mold ? moldParts : airParts[id];
  const run = session?.run;
  const completed = Boolean(session?.submitted);
  const focused = parts.find(([part]) => part === run?.selectedPart);
  const runMode = run?.mode;
  const guidance = packet && runMode && runMode !== 'assessment' ? wavePartGuide(packet, id, run?.selectedPart) : null;
  useEffect(() => {
    if (!runMode || runMode === 'assessment') return;
    let mounted = true;
    void loadWavePartGuide().then(data => { if (mounted) setPacket(data); }, () => {});
    return () => { mounted = false; };
  }, [runMode]);
  useEffect(() => () => {
    if (useMachines.getState().detail === id) showDetail(null);
    stopVira();
  }, [id, showDetail]);
  useEffect(()=>{if(paused)stopVira();},[paused]);
  function start(explore=false) {
    setInspectOnly(explore);
    setCoaching(false);
    setAnswer('');
    setMass('');
    setFeedback('');
    update(id, newMachineSession(id, explore||learningOnly&&mode==='assessment'?'training':mode, deviation));
  }
  function act(action: EquipmentAction) {
    if (!session || paused) return;
    const next = machineAction(session, action);
    const event = next.run.events[next.run.events.length - 1];
    if (next === session) {
      setFeedback('Interlock aktif. Periksa urutan proses.');
      return;
    }
    if (event && next.run.events.length > session.run.events.length) {
      setFeedback(event.status === 'blocked' ? String(event.facts.reason) : '');
    }
    update(id, { ...next, submitted: next.run.phase === 'complete' });
  }
  function prepare(action: MoldAction, raw?: string) {
    if (!session || paused || run?.paused) return;
    const value = raw?.trim() ? Number(raw.trim().replace(',', '.')) : undefined;
    const next = applyMoldPreparation(session.preparation, id, action, value);
    setFeedback(next.step === session.preparation.step ? 'Catatan belum cocok dengan data batch latihan.' : '');
    update(id, { ...session, preparation: next });
  }
  function massInput(label: string, value: string, change: (value: string) => void, action: MoldAction) {
    const save = (event: FormEvent) => { event.preventDefault(); prepare(action, value); };
    return <form className="wave3-inline" onSubmit={save}>
      <label>{label}<input inputMode="decimal" value={value} onChange={event => change(event.target.value)} required /></label>
      <button>Simpan</button>
    </form>;
  }
  function parameter(name: Parameter, label: string) {
    return <label>{label}<select aria-label={label} value={run?.levels[name]} onChange={event => act({ type: 'set', parameter: name, value: event.target.value as keyof typeof levels })}>
      {Object.entries(levels).map(([value, title]) => <option value={value} key={value}>{title}</option>)}
    </select></label>;
  }
  const amount = trainingQuantity(id);
  const event = run?.events[run.events.length - 1];
  const phase = run ? phases[run.phase] : '';
  return <section className="wave3-panel" data-wave3-machine={id} aria-label={spec.title}>
    <header><div><small>R&D · {spec.room.split(' · ')[0]}</small><h2>{spec.title}</h2></div><button onClick={close}>Tutup</button></header>
    {!session || !run ? <div className="wave3-body">
      <p>Simulasi lokal dengan data latihan sintetis.</p>
      {learningOnly&&<button type="button" disabled={paused} onClick={()=>start(true)}>Explorer bagian mesin</button>}
      <label>Mode<select aria-label="Mode" value={mode} onChange={e => setMode(e.target.value as LearningMode)}>{modes.filter(item=>!learningOnly||item!=='assessment').map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Kasus<select aria-label="Kasus" value={deviation ? 'deviation' : 'normal'} onChange={e => setDeviation(e.target.value === 'deviation')}>
        <option value="normal">Operasi normal</option><option value="deviation">Investigasi penyimpangan</option>
      </select></label>
      <button className="wave3-primary" type="button" disabled={paused} onClick={()=>start()}>Mulai percobaan</button>
    </div> : <div className="wave3-body">
      <div className="wave3-status" role="status">
        <strong>{paused || run.paused ? 'Dijeda' : run.hold ? spec.faultLabel + ' · HOLD' : phase}</strong>
        <span>{inspectOnly?'Explorer':run.mode} · data sintetis</span>
      </div>
      {run.mode === 'training' && <p>{spec.modeling}</p>}
      {run.mode === 'practice' && <><button type="button" disabled={paused} onClick={() => setCoaching(open => !open)}>{coaching ? 'Tutup bantuan' : 'Minta bantuan'}</button>{coaching && <p>{spec.coaching}</p>}</>}
      {run.mode === 'assessment' && <p>{spec.assessment}</p>}
      {inspectOnly&&<div className="wave3-grid">
        <button type="button" disabled={paused} onClick={()=>start()}>Beralih ke Training</button>
        <button type="button" disabled={paused} onClick={()=>{setMode('practice');setInspectOnly(false);update(id,newMachineSession(id,'practice',deviation));}}>Beralih ke Practice</button>
      </div>}
      {!inspectOnly&&!completed && <button type="button" disabled={paused} onClick={() => act({ type: run.paused ? 'resume' : 'pause' })}>{run.paused ? 'Lanjutkan alat' : 'Jeda alat'}</button>}
      <fieldset disabled={paused || run.paused || completed}>
        <legend>Inspeksi bagian</legend>
        <div className="wave3-grid">{parts.map(([part, label]) =>
          <button key={part} type="button" aria-pressed={run.selectedPart === part} onClick={() => act({ type: 'inspect', part })}>{label}</button>)}
        </div>
        {focused && <p><strong>{focused[1]}</strong>{run.mode !== 'assessment' && <> · {focused[2]}</>}</p>}
        {focused && !spatial && <button type="button" aria-pressed={detail === id}
          onClick={() => showDetail(detail === id ? null : id)}>{detail === id ? 'Kembali ke alat' : 'Fokus 3D'}</button>}
        {guidance && <details>
          <summary>Mekanisme dan referensi</summary>
          {guidance.part && <p><strong>{guidance.part.name} · {guidance.part.nameEn}</strong><br/>{guidance.part.principle}</p>}
          <p>{guidance.mechanism}</p>
          <button type="button" onClick={()=>speakVira(guidance.part?.principle??guidance.mechanism)}>Dengar penjelasan Vira</button>
          <ul>{guidance.references.map(reference => <li key={reference.url}><a href={reference.url} target="_blank" rel="noreferrer">{reference.title}</a></li>)}</ul>
        </details>}
      </fieldset>
      {!inspectOnly&&!completed && <fieldset disabled={paused || run.paused}>
        <legend>{mold ? 'Penyiapan dan pencetakan' : 'Panel kendali · tingkat simulasi'}</legend>
        {mold ? <>
          {session.preparation.step === 'formula' && <button type="button" onClick={() => prepare('formula')}>Ambil kartu formula {spec.title}</button>}
          {['calculation', 'weighing'].includes(session.preparation.step) && <p>
            Kartu batch 10 unit · kapasitas kosong {amount.blank} SU · bahan model {amount.ingredient} SU · faktor perpindahan {amount.displacedPerUnit} SU basis per SU bahan.<br />
            SU adalah satuan simulasi.
            {run.mode === 'training' && <> Dasar hitung = kapasitas kosong − massa bahan × faktor perpindahan.</>}
          </p>}
          {session.preparation.step === 'calculation' && massInput('Hasil perhitungan basis (SU)', answer, setAnswer, 'calculation')}
          {session.preparation.step === 'weighing' && massInput('Pembacaan neraca basis (SU)', mass, setMass, 'weighing')}
          {session.preparation.step === 'melting' && <button type="button" onClick={() => prepare('melting')}>Lelehkan basis</button>}
          {session.preparation.step === 'mixing' && <button type="button" onClick={() => prepare('mixing')}>Campurkan bahan ke basis</button>}
          {session.preparation.step === 'ready' && run.phase === 'setup' && <button type="button" onClick={() => act({ type: 'prepare' })}>Siapkan cetakan</button>}
          {run.phase === 'filling' && <>
            <div className="wave3-grid" aria-label="Sepuluh rongga">{run.cavities.map((fill, index) =>
              <button key={index} type="button" disabled={fill !== 'empty' || Boolean(run.hold)} onClick={() => act({ type: 'fill', cavity: index })}>
                {index + 1} · {fill === 'empty' ? 'Isi' : fill === 'underfilled' ? 'Kurang' : 'Terisi'}
              </button>)}</div>
            {run.hold && <button type="button" onClick={() => act({ type: 'correct' })}>Pisahkan isian ragu</button>}
            {parameter('cooling', 'Intensitas pendinginan')}
            <button type="button" disabled={run.cavities.some(fill => fill !== 'filled')} onClick={() => act({ type: 'cool' })}>Mulai pendinginan</button>
          </>}
          {run.phase === 'cooling' && <>{parameter('cooling', 'Intensitas pendinginan')}<button type="button" onClick={() => act({ type: 'check_cooling' })}>Periksa kesiapan lepas</button></>}
          {run.phase === 'ready_release' && <button type="button" onClick={() => act({ type: 'release' })}>Lepas sepuluh unit</button>}
          {run.phase === 'collected' && <div className="wave3-grid" aria-label="Pemeriksaan unit hasil">
            {run.cavities.map((_, index) => <button key={index} type="button" disabled={session.inspection.includes(index)} onClick={() => update(id, { ...session, inspection: [...session.inspection, index] })}>
              Unit {index + 1} · {session.inspection.includes(index) ? 'Diperiksa' : 'Periksa'}
            </button>)}
          </div>}
        </> : <>
          {parameter('airflow', 'Udara proses')}{parameter('feed', 'Umpan')}
          {run.phase === 'setup' && <button type="button" onClick={() => act({ type: 'prepare' })}>Konfirmasi inspeksi awal</button>}
          {run.phase === 'ready' && !run.hold && <button className="wave3-primary" type="button" onClick={() => act({ type: 'start' })}>START</button>}
          {run.phase === 'running' && !run.hold && <button type="button" onClick={() => act({ type: 'observe' })}>Amati perubahan bahan</button>}
          {(run.phase === 'running' || run.phase === 'observed') && !airStopped(run) && <button type="button" onClick={() => act({ type: 'stop' })}>STOP</button>}
          {run.phase === 'ready' && run.hold && <button type="button" onClick={() => {
            if (!run.selectedPart) return;
            const next = machineAction({ ...session, rejectedPart: run.selectedPart }, { type: 'correct' });
            setFeedback(next.run.hold ? 'Koreksi belum diterima. Periksa bagian dan status proses.' : 'Koreksi tercatat.');
            update(id, next);
          }}>Konfirmasi koreksi bagian</button>}
          {airStopped(run) && <button type="button" onClick={() => act({ type: 'collect' })}>{id === 'S11-FBC' ? 'Ambil sampel inti tersalut' : 'Ambil serbuk dari penampung'}</button>}
        </>}
        {run.phase === 'collected' && <>
          <label>Catatan hasil<textarea value={run.observation} maxLength={600} onChange={e => act({ type: 'note', value: e.target.value })} /></label>
          {run.mode !== 'assessment' && <p>{spec.reflection}</p>}
          <button className="wave3-primary" type="button" disabled={!run.observation.trim() || mold && session.inspection.length < 10} onClick={() => act({ type: 'submit' })}>Simpan bukti latihan</button>
        </>}
      </fieldset>}
      {feedback && <p role="status">{feedback}</p>}
      {event?.status === 'corrected' && <p>Catatan koreksi terhubung ke kejadian {event.correctionFor}.</p>}
      {completed && <><p>Bukti tersedia dari percobaan ini. Belum dinilai.</p><button onClick={() => downloadEvidence(id, session)}>Unduh bukti lokal</button>
        <button disabled={paused} onClick={() => start()}>Ulang percobaan</button></>}
    </div>}
  </section>;
}
