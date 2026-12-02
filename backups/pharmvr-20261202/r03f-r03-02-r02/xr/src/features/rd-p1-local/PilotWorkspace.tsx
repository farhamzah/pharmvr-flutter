import {useEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {clearInput,rdCanInput,useRd} from '../rd-complex-r01/store';
import {useRdForm} from '../rd-complex-r01/formState';
import {Keyboard} from '../rd-complex-r01/SpatialForms';
import {isLocalPilotEnabled,pilotRequest,PilotResponseError,type PilotAction,type PilotEvent,type PilotInput,type PilotMode,type PilotStage,type PilotState} from './api';
import copy from './case-copy.json';
import './pilot.css';

const steps = [
  {name:'HSG', inspect:'Pelindung dan pengaduk pada kontrol tinggi-geser.', observation:'Putaran pengaduk terlihat.'},
  {name:'Pengayak basah', inspect:'Kasa dan outlet penampung granul basah.', observation:'Bahan model melewati kasa.'},
  {name:'FBD', inspect:'Ruang bed dan aliran udara pada pengering.', observation:'Bed model bergerak mengikuti aliran.'},
  {name:'Pengayak kering', inspect:'Kasa dan jalur pengambilan setelah pengeringan.', observation:'Serbuk model menuju area pengambilan.'},
];
const caseStages: PilotStage[] = ['route','readiness','granulation','sample','transfer','receive','testing','interpretation','complete'];
const testingStages = new Set<PilotStage>(['receive','testing','interpretation','complete']);
type Control = SpatialAction & {pressed?: boolean};
const toolModes: PilotMode[] = ['training','practice','assessment'];
const panelFor = (stage: PilotStage) => testingStages.has(stage) ? 'testing' : 'pilot';

/** The selected fixture token and pending requests live in this component only. */
export default function PilotWorkspace({token,spatial,live,initialTrial}:{token:string;spatial:boolean;live:()=>boolean;initialTrial?:PilotState|null}) {
  const q = useRd();
  const devices = useRequiredSceneDevices();
  const form = useRdForm();
  const [mode,setMode] = useState<PilotMode>('training');
  const [trial,setTrial] = useState<PilotState | null>(initialTrial ?? null);
  const [label,setLabel] = useState('');
  const [inspected,setInspected] = useState(false);
  const [material,setMaterial] = useState(false);
  const [equipment,setEquipment] = useState(false);
  const [observed,setObserved] = useState(0);
  const [visualSpeed,setVisualSpeed] = useState(1);
  const [busy,setBusy] = useState(false);
  const [hint,setHint] = useState(false);
  const [status,setStatus] = useState('');
  const pending = useRef<PilotEvent | null>(null);
  const active = useRef(false);
  const mounted = useRef(true);
  const visible = Boolean(q.panel && ['station','map','vira','journal'].includes(q.panel) && !q.paused && !q.hudOpen);
  const showDialog = visible && !spatial;
  useLobbyDialogFocus(showDialog,'.pilot-workspace');
  useEffect(() => {mounted.current = true; return () => {mounted.current = false;};},[]);
  useEffect(() => {
    if (trial?.label) useRd.setState({localPilotEvidence:{label:trial.label,received:testingStages.has(trial.stage),hold:trial.hold}});
  },[trial]);
  useEffect(() => {
    if (!showDialog) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !active.current) useRd.getState().open(null);
    };
    window.addEventListener('keydown',closeOnEscape);
    return () => window.removeEventListener('keydown',closeOnEscape);
  },[showDialog]);

  const stage = trial?.stage ?? 'route';
  const activeMode = trial?.mode ?? mode;
  const location = panelFor(stage);
  const rightRoom = q.area === location;
  const canInteract = () => isLocalPilotEnabled() && live() && rdCanInput() && !useRd.getState().hudOpen;
  const transact = async (work: () => Promise<PilotState>, accepted?: (state: PilotState) => void) => {
    if (active.current || !canInteract()) return;
    active.current = true;
    setBusy(true);
    setStatus('');
    try {
      const state = await work();
      if (!mounted.current || !live()) return;
      setTrial(state);
      setHint(false);
      accepted?.(state);
    } catch (error) {
      if (!mounted.current) return;
      if (error instanceof PilotResponseError && [401,403,404,422].includes(error.status)) pending.current = null;
      setStatus(error instanceof PilotResponseError ? error.message.slice(0,250) : copy.feedback.retry);
    } finally {
      active.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  const refresh = () => {
    if (!trial) return;
    void transact(() => pilotRequest(token,'/' + trial.id), state => {
      const request = pending.current;
      if (request && (state.events.some(event => event.event_id === request.event_id) || state.sequence >= request.sequence)) pending.current = null;
      if (pending.current) setStatus('Tindakan belum tercatat. Coba kirim ulang tindakan yang sama.');
    });
  };
  const send = (request: PilotEvent) => {
    if (!trial || !canInteract() || active.current || useRd.getState().area !== location) return;
    pending.current = request;
    void transact(() => pilotRequest(token,'/' + trial.id + '/events',request), state => {
      pending.current = null;
      if (request.action === 'transfer_sample' && state.stage === 'receive') useRd.getState().open(null);
      if (request.action === 'correct_label' && !state.hold) setStatus(copy.feedback.corrected);
    });
  };
  const issue = (action: PilotAction,input: PilotInput = {}) => {
    if (!trial || pending.current) return;
    send({event_id:crypto.randomUUID(),sequence:trial.sequence+1,action,input});
  };
  const controls: Control[] = [];
  const add = (id:string,text:string,run:() => void,disabled=false,pressed?:boolean) => controls.push({
    id,label:text,disabled:disabled || busy,pressed,
    run:() => {if (!disabled && !busy && canInteract()) run();},
  });
  const action = (id:PilotAction,input:PilotInput = {},disabled=false,label?:string) => add(id,label ?? copy.actions[id].label,() => issue(id,input),disabled);
  const process = steps[observed];
  if (q.panel === 'station' && rightRoom) {
    if (!trial) {
      for (const value of toolModes) add(value,copy.modes[value].label,() => setMode(value),false,value === mode);
      add('start','Mulai ' + copy.modes[mode].label,() => void transact(() => pilotRequest(token,'',{mode})));
    } else if (pending.current) {
      add('refresh','Baca ulang sebelum mengirim',refresh);
      add('retry','Kirim ulang tindakan yang sama',() => {const previous = pending.current;if (previous) send(previous);});
    } else if (stage === 'route') {
      for (const route of ['wet','dry','direct'] as const)
        add('route-' + route,copy.referenceCards[route].label,() => issue('choose_route',{route}));
    } else if (stage === 'readiness') {
      add('check-material','Periksa label bahan',() => setMaterial(v => !v),false,material);
      add('check-machine','Periksa kesiapan alat',() => setEquipment(v => !v),false,equipment);
      action('verify_readiness',{material,equipment});
    } else if (stage === 'granulation' && process) {
      const running = q.localPilotMotion?.running === true;
      add('inspect-machine','Inspeksi bagian ' + process.name,() => setInspected(true),running,inspected);
      add('visual-speed','Kecepatan visual: ' + (visualSpeed===1?'Normal':visualSpeed<1?'Lambat':'Cepat'),() => setVisualSpeed(value => value===1?1.35:value>1?.65:1),running);
      add('start-machine','Operasikan ' + process.name,() => {
        useRd.setState({localPilotMotion:{machine:observed,running:true,visualSpeed}});
        useRd.getState().open(null);
      },!inspected || running);
      add('observe-machine','Catat observasi ' + process.name,() => {
        useRd.setState({localPilotMotion:{machine:observed,running:false,visualSpeed}});
        setInspected(false);
        setObserved(value => value+1);
      },!running);
    } else if (stage === 'granulation') {
      action('operate_wet',{},false,'Selesaikan rangkaian dan catat lot');
    } else if (stage === 'sample') {
      action('collect_sample');
    } else if (stage === 'transfer') {
      action('transfer_sample');
    } else if (stage === 'receive') {
      const accept = trial.hold ? 'correct_label' : 'receive_sample';
      action(accept,{label:label.trim()},!label.trim());
      if (spatial && trial.label) {
        if (!trial.hold) add('scan-other','Pindai sampel tak cocok',() => issue(accept,{label:'SIM-LABEL-X'}));
        add('scan-actual','Pindai ' + trial.label,() => issue(accept,{label:trial.label ?? ''}));
      }
    } else if (stage === 'testing') {
      add('run-granule','Uji alikuot granul',() => issue('run_test',{sample:'granule'}),Boolean(trial.measurements.granule));
      add('run-comparison','Uji serbuk pembanding',() => issue('run_test',{sample:'comparison'}),Boolean(trial.measurements.comparison));
    } else if (stage === 'interpretation') {
      if (spatial) add('edit-observation','Tulis interpretasi',() => form.edit('text','Interpretasi percobaan'));
      action('submit_interpretation',{reason:form.text},!form.text.trim());
    } else if (stage === 'complete') {
      add('refresh','Baca ulang hasil server',refresh);
    }
    if (trial && activeMode === 'practice') add('hint','Minta petunjuk Vira',() => setHint(value => !value));
  }

  if (!visible) return null;
  const journal = q.panel === 'journal';
  const station = q.panel === 'station';
  const title = journal ? 'Bukti dan penilaian draf' : q.panel === 'map' ? 'Peta tujuh ruang R&D' : q.panel === 'vira' ? 'Vira · '+copy.modes[activeMode].label : copy.stages[stage].title;
  const close = () => {if (canInteract()) useRd.getState().open(null);};
  const prompt = !station ? (q.panel === 'map' ? 'Dekati pintu ruang dan buka dari posisi yang aman.' : q.panel === 'vira' ? copy.stages[stage][activeMode] : copy.stages.complete[activeMode])
    : !rightRoom ? 'Lanjutkan ke ' + copy.roomLabels[location] + '.' : !trial ? copy.modes[mode].brief
    : activeMode !== 'practice' || hint ? copy.stages[stage][activeMode] : 'Lakukan tindakan yang tersedia. Petunjuk dapat dibuka jika diperlukan.';
  const text = [prompt, trial?.hold && copy.feedback.hold, inspected && process?.inspect, q.localPilotMotion?.running && process?.observation, status].filter(Boolean).join(' ');
  const evidenceDisplay = Boolean(trial && (journal || stage === 'complete'));
  if (spatial) {
    const revision = [trial?.id,trial?.sequence,q.panel,q.area].join(':');
    if (form.keyboard) return <Keyboard valid={() => canInteract() && useRd.getState().area === location}/>;
    const summary = trial ? [trial.lot_id,trial.sample_id,...Object.values(trial.measurements).map(m => m.value+' '+m.unit),
      ...Object.entries(trial.criteria).map(([id,c]) => id+': '+(c.points === null ? 'Pending' : c.points))].filter(Boolean).join(' · ') : '';
    return <SceneSpatialPanel id={'p1-pilot:'+revision} title={title} text={text+' '+summary} actions={controls} modal onClose={close}
      launcher={{label:'Stasiun',open:() => {},controls:[{id:'pause',label:'Jeda',run:() => devices.controls?.pause()},
        {id:'exit',label:'Keluar VR',run:() => {void devices.session.exit();}}]}}/>;
  }
  return <Html wrapperClass="rd-host-overlay" onOcclude={() => {}} style={{position:'absolute',inset:0,pointerEvents:'none'}}>
    <div className="rd-modal-shade">
      <section className="rd-modal pilot-workspace" role="dialog" aria-modal="true" aria-labelledby="pilot-title"
        data-testid="pilot-workspace" data-stage={stage} data-area={q.area} data-trial={trial?.id ?? ''}>
        <header><div><span className="rd-eyebrow">R&amp;D · S05 → S06</span><h1 id="pilot-title">{title}</h1></div>
          <button type="button" data-testid="pilot-close" onClick={close}>Kembali ke ruangan</button></header>
        <p className="pilot-status">{copy.feedback.synthetic} · {copy.feedback.draft}</p>
        <p>{prompt}</p>
        {status && <p role="status" data-testid="pilot-status">{status}</p>}
        {trial?.hold && <p className="rd-error" role="alert" data-testid="pilot-hold">{copy.feedback.hold}</p>}
        {q.panel === 'map' && <ol>{['Formulation Design & QbD','Preformulation & Characterization','Formulation Laboratory','Pilot Plant & Scale-Up',
          'Prototype Testing & Dissolution','Stability & R&D Sample Archive','Development Review & Tech Transfer'].map(name => <li key={name}>{name}</li>)}</ol>}
        {station && stage === 'route' && trial && <dl>{Object.values(copy.referenceCards).map(card => <div key={card.label}><dt>{card.label}</dt><dd>{card.summary}</dd></div>)}</dl>}
        {station && stage === 'readiness' && <p>Dokumen latihan: material SIM-GRANULASI. Pemeriksaan peralatan dilakukan dari konsol Pilot.</p>}
        {station && stage === 'granulation' && <p data-testid="pilot-mechanism" data-observed={observed}>{process ? process.name + ' · ' + (inspected ? process.inspect : 'Siap diinspeksi.') : 'Empat observasi siap dicatat.'}
          {q.localPilotMotion?.running && process && ' '+process.observation}</p>}
        {station && rightRoom && stage === 'receive' && <label className="rd-field">Label yang dipindai
          <input data-testid="pilot-label" value={label} maxLength={120} onChange={event => setLabel(event.target.value)}/></label>}
        {station && rightRoom && stage === 'interpretation' && <label className="rd-field">Interpretasi berdasarkan bacaan
          <textarea data-testid="pilot-reason" value={form.text} maxLength={1000} rows={3} onChange={event => form.setText(event.target.value)}/></label>}
        {trial && (station || journal) && <dl className="pilot-ids">
          <div><dt>{copy.evidenceLabels.lot}</dt><dd data-testid="pilot-lot">{trial.lot_id ?? '—'}</dd></div>
          <div><dt>{copy.evidenceLabels.sample}</dt><dd data-testid="pilot-sample">{trial.sample_id ?? '—'}</dd></div>
          <div><dt>{copy.evidenceLabels.comparison}</dt><dd>{trial.comparison_sample_id ?? '—'}</dd></div>
          <div><dt>Label serah terima</dt><dd data-testid="pilot-expected-label">{trial.label ?? '—'}</dd></div>
        </dl>}
        {trial && Object.values(trial.measurements).length > 0 && (station || journal) && <ul data-testid="pilot-measurements">{Object.values(trial.measurements).map(item =>
          <li key={item.material_role}>{item.sample_id} · {item.value} {item.unit} · {item.valid ? 'Valid pada fixture' : 'Data tidak sah'}</li>)}</ul>}
        {evidenceDisplay && trial && <>
          <table><caption>Kriteria dari server</caption><tbody>{Object.entries(trial.criteria).map(([id,criterion]) => <tr key={id}>
            <th scope="row">{id} · {criterion.label}</th><td data-testid={'pilot-criterion-'+id}>{criterion.points === null ? copy.feedback.pending : criterion.points+' / '+criterion.max_points}</td>
          </tr>)}</tbody></table>
          <ol data-testid="pilot-evidence">{trial.events.map(event => <li key={event.event_id}>{event.sequence}. {copy.actions[event.action]?.label ?? event.action} · {event.outcome}
            {event.correction_ref && ' · mengoreksi '+event.correction_ref}</li>)}</ol>
        </>}
        {journal && trial && <button type="button" onClick={refresh} disabled={busy}>Baca ulang hasil server</button>}
        <div className="rd-actions">{controls.map(control => <button key={control.id} type="button" data-testid={'pilot-'+control.id}
          disabled={control.disabled} aria-pressed={control.pressed} onClick={control.run}>{control.label}</button>)}</div>
        {busy && <p role="status">Menyimpan ke server lokal…</p>}
        <footer><span>Kasus latihan sintetis · tanpa nilai resmi</span>{devices.controls && <button type="button" onClick={devices.controls.pause}>Jeda</button>}</footer>
      </section>
    </div>
  </Html>;
}
