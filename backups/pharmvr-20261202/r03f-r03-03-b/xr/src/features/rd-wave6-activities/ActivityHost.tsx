import { useCallback, useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useLobbyDialogFocus } from '../../components/lobby/prototype/LobbyControlHelp';
import { useLobbyInputMode } from '../../components/navigation/useLobbyInputMode';
import { SceneSpatialPanel, type SpatialAction } from '../../components/scene-ui/SceneSpatialPanel';
import { useSceneDevices } from '../../components/scene-ui/SceneDeviceControls';
import { rdCanInput } from '../rd-complex-r01/store';
import { speakVira, stopVira } from '../vira/ViraSpeechService';
import { ObjectWorkbench } from '../rd-wave7-object-activities/ObjectWorkbench';
import { emptySelection, inputContext, selectWorkbenchTarget, type WorkbenchPick } from '../rd-wave7-object-activities/gestures';
import { scenePlans } from '../rd-wave7-object-activities/scenePlans';
import { activityCatalog, caseIdentity, lookupActivity, type ActivityId } from './catalog';
import { performOperation, practiceDocument, resolveDeviation, startPractice, type PracticeRun, type Variant } from './practiceRun';
import type { OperationInput, Readings } from './activityTypes';
import { spatialInstrumentActions } from './spatialInstrument';
import {PracticeNotebook} from './PracticeNotebook';
import {comparisonReadings,compatibilityStudies,practiceLearning} from './practiceLearning';
import { directCompression, directLotTrace, directParentCase, directPracticeDocument, directWorkbench, directWorkflow } from './directCompression';
import { qbdPracticeActivity } from './qbdPracticeActivity';
import { practiceReflection, viraPracticeCue, type PracticeNote } from './viraPractice';
import {useMachineEducationCatalog} from '../rd-wave7-machines/useMachineEducation';
import EquipmentLearningCards from './EquipmentLearningCards';
import './activity.css';

export { wave6ActivitiesForRoom } from './catalog';
export { ActivityDesk } from './ActivityDesk';

type ActivityHostProps = {
  station: string | null;
  area: string;
  close: () => void;
  onPause?: () => void;
  paused?: boolean;
  muted?: boolean;
};
type CaseRuns = { current: PracticeRun; previous?: PracticeRun; notes?: readonly PracticeNote[] };

function savePracticeNote(draft: CaseRuns | undefined, runId: string, note: PracticeNote): CaseRuns | undefined {
  if (!draft || draft.current.id !== runId || draft.current.progress !== note.progress) return draft;
  const entries = (draft.notes ?? []).filter(entry => entry.kind !== note.kind || entry.progress !== note.progress);
  return { ...draft, notes: [...entries, note] };
}

function downloadPractice(run: PracticeRun, notes?: readonly PracticeNote[]) {
  const record = run.workflow === directWorkflow ? directPracticeDocument(run) : practiceDocument(run);
  const data = JSON.stringify(notes?.length ? { ...record, coaching_notes: notes } : record, null, 2);
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = run.caseId + '-praktik-' + run.id.slice(0, 8) + '.json';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const display = (value: string | number) => typeof value === 'number' ? value.toLocaleString('id-ID') : value;

function ReadingList({ facts }: { facts: Readings }) {
  const readings = Object.entries(facts);
  if (readings.length === 0) return null;
  return <dl className="w6-reading-list">
    {readings.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{display(value)}</dd></div>)}
  </dl>;
}

function Comparison({ current, previous }: { current: PracticeRun; previous?: PracticeRun }) {
  if (!previous) return null;
  const comparable = Object.entries(current.facts).filter(([key, value]) =>
    typeof value === 'number' && typeof previous.facts[key] === 'number');
  if (comparable.length === 0) return null;
  return <details className="w6-activity-card">
    <summary>Bandingkan dengan percobaan sebelumnya</summary>
    <table className="w6-comparison">
      <thead><tr><th>Pembacaan</th><th>Sebelumnya</th><th>Sekarang</th></tr></thead>
      <tbody>{comparable.map(([key, value]) =>
        <tr key={key}><th scope="row">{key}</th><td>{display(previous.facts[key])}</td><td>{display(value)}</td></tr>,
      )}</tbody>
    </table>
  </details>;
}

function InstrumentInput({ input, value, onChange, disabled }: {
  input: OperationInput;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  return <label className="w6-activity-card w7-instrument-input">
    {input.label}
    {input.kind === 'choice'
      ? <select aria-label={input.label} value={value} onChange={event => onChange(event.target.value)} disabled={disabled}>
        <option value="">Pilih</option>
        {input.options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
      </select>
      : <>
        <input aria-label={input.label} type="number" inputMode="decimal" value={value}
          onChange={event => onChange(event.target.value)} min={input.min} max={input.max} step={input.step} disabled={disabled} />
        <small>Rentang latihan {display(input.min)}–{display(input.max)}.</small>
      </>}
  </label>;
}

function ActivityPanel({ id, draft, direct, switchWorkflow, paused, muted, begin, update, saveNote, close, onPause, canOperate }: {
  id: ActivityId;
  draft: CaseRuns | undefined;
  direct: boolean;
  switchWorkflow?: () => void;
  paused: boolean;
  muted: boolean;
  begin: (variant: Variant) => void;
  update: (transform: (run: PracticeRun) => PracticeRun) => void;
  saveNote: (runId: string, note: PracticeNote) => void;
  close: () => void;
  onPause?: () => void;
  canOperate: () => boolean;
}) {
  const activity = direct ? directCompression : id === 'S14-QBD' ? qbdPracticeActivity : activityCatalog[id];
  const canonical = caseIdentity[id];
  const plan = direct ? directWorkbench : scenePlans[id];
  const run = draft?.current;
  const [variant, setVariant] = useState<Variant>('normal');
  const [selection, setSelection] = useState(emptySelection);
  const latestSelection = useRef(emptySelection);
  const [raw, setRaw] = useState('');
  const [notice, setNotice] = useState('');
  const [guidance, setGuidance] = useState<{ step: string; enabled: boolean }>();
  const [notebook,setNotebook] = useState(false);
  const [study,setStudy] = useState(0);
  const [cardIndex,setCardIndex] = useState(-1);
  const deviceMode = useLobbyInputMode();
  const devices = useSceneDevices();
  const spatial = deviceMode==='cardboard-gaze'||deviceMode==='headset-gaze'||deviceMode==='headset-controller';
  const held = run?.phase === 'held';
  const operation = run?.phase === 'ready' ? activity.operations[run.progress] : undefined;
  const procedure = held ? plan.correction : operation ? plan.operations[operation.id] : undefined;
  const label = (key: string) => plan.tools.find(tool => tool[0] === key)?.[1] ?? key;
  const last = run?.observations[run.observations.length - 1];
  const reading = run ? [...run.observations].reverse().find(item => item.outcome === 'recorded') : undefined;
  const step = run ? run.id + ':' + run.progress + ':' + run.phase : '';
  const automaticGuidance = held || (run?.progress ?? 0) < 2 || Boolean(notice) || last?.outcome === 'blocked';
  const guided = held || (guidance?.step === step ? guidance.enabled : automaticGuidance);
  const toggleGuidance = () => { if (canOperate()) setGuidance({ step, enabled: !guided }); };
  const question = practiceReflection(canonical.modules[0]);
  const cue = viraPracticeCue(activity, run, operation, notice, question);
  const noteKind = run?.phase === 'complete' ? 'reflection' : 'articulation';
  const note = draft?.notes?.find(entry => entry.kind === noteKind && entry.progress === run?.progress);
  const writeNote = (response: string, format: PracticeNote['format']) => {
    const text = response.trim();
    if (run && canOperate() && text.length >= 3 && text.length <= 480) {
      saveNote(run.id, { kind: noteKind, operation: operation?.id ?? last?.operation ?? null,
        progress: run.progress, response: text, format });
    }
  };
  const disabled = paused;
  const lesson=direct?undefined:practiceLearning[id];
  const education=useMachineEducationCatalog(true);
  const cards=activity.equipment.flatMap(key=>education[key]?[education[key]]:[]);
  const selectedCard=cards[cardIndex];
  const trace=direct&&run?directLotTrace(run):[];
  const latestTransfer=trace[trace.length-1];
  const toggleNotebook=()=>{if(canOperate())setNotebook(value=>!value);};

  useEffect(() => {
    if (last?.outcome === 'recorded') setRaw('');
  }, [last]);

  const beginPractice=(next:Variant)=>{
    if(!canOperate())return;
    latestSelection.current=emptySelection;
    setSelection(emptySelection);setRaw('');setNotice('');setGuidance(undefined);setNotebook(false);
    begin(next);
  };

  const pick:WorkbenchPick = (tool,point,method,intent) => {
    if (!run || !procedure || !canOperate()) return;
    const result = selectWorkbenchTarget(procedure, latestSelection.current, tool, point, method==='keyboard'?'keyboard':'canvas',intent);
    if (result.kind === 'retry') {
      setNotice('Objek belum cocok untuk tindakan ini.');
      return;
    }
    if (result.kind !== 'applied') {
      latestSelection.current = result.state;
      setSelection(result.state);
      setNotice('');
      return;
    }
    if (!held && operation?.input && !raw.trim()) {
      setNotice('Isi dokumen atau setelan instrumen sebelum melanjutkan.');
      return;
    }
    latestSelection.current = result.state;
    setSelection(result.state);
    setNotice('');
    update(current => {
      if (current.id !== run.id || current.progress !== run.progress
        || current.phase !== run.phase || current.observations.length !== run.observations.length) return current;
      const gesture={...result.gesture,interaction:{...inputContext(deviceMode,method,'practice_guided'),scenario_revision:canonical.revision}};
      if (held) return resolveDeviation(current, activity.deviation.allowedCorrection, gesture, activity);
      return operation ? performOperation(current, operation.id, raw, gesture, activity) : current;
    });
  };

  const spatialActions:SpatialAction[]=[];
  const switchLabel=direct?'Kembali ke perbandingan granulasi kering':'Buka siklus kempa langsung';
  if(switchWorkflow)spatialActions.push({id:'switch-workflow',label:switchLabel,run:switchWorkflow});
  if(!run||run.phase==='complete')spatialActions.push(
    {id:'begin',label:run?'Praktik baru':'Mulai praktik',run:()=>beginPractice('normal')},
    {id:'begin-deviation',label:'Mulai dengan penyimpangan',run:()=>beginPractice('deviation')},
  );
  if(operation?.input)spatialActions.push(...spatialInstrumentActions(operation.input,raw,setRaw));
  if(procedure&&!held)spatialActions.push({id:'guidance',label:guided?'Sembunyikan bantuan':'Tampilkan bantuan',run:toggleGuidance});
  if(onPause)spatialActions.push({id:'pause',label:'Jeda',run:onPause});
  if(!muted)spatialActions.push({id:'vira',label:'Dengarkan Vira',run:()=>{if(canOperate())speakVira(cue);}});
  if(run?.phase==='complete'&&!note)spatialActions.push({id:'mark-reflection',label:'Tandai untuk perbandingan',
    run:()=>writeNote('Bandingkan pembacaan run ini dengan latihan berikutnya.', 'learner_marker')});
  if(devices)spatialActions.push({id:'exit-device',label:deviceMode==='cardboard-gaze'?'Keluar Cardboard':'Keluar VR',
    run:()=>{if(deviceMode==='cardboard-gaze')devices.stereo.exit();else void devices.session.exit();}});
  if(lesson)spatialActions.push({id:'notebook',label:notebook?'Tutup lembar proses':'Buka lembar proses',run:toggleNotebook});
  if(cards.length)spatialActions.push({id:'machine-cards',label:selectedCard?'Kartu alat berikut':'Buka kartu alat',
    run:()=>{if(canOperate())setCardIndex(index=>index+1>=cards.length?-1:index+1);}});
  if(notebook&&id==='S02-COMPAT')spatialActions.push({id:'study',label:compatibilityStudies[study].title,
    run:()=>{if(canOperate())setStudy(index=>(index+1)%compatibilityStudies.length);}});
  const status=notice||(!run?'Pilih variasi untuk mulai.':run.phase==='complete'?'Praktik selesai.':
    (held?'HOLD · ':'')+run.progress+'/'+activity.operations.length+' · '+(held?'Perbaiki penyimpangan':operation?.label??''));
  const instrument=operation?.input?'\n'+operation.input.label+' · '+(raw||'belum disetel'):'';
  const instruction=guided&&procedure?'\n'+(procedure[0]?'Ambil '+label(procedure[0])+', lalu pilih ':'Pilih ')+label(procedure[1])+'.':'';
  const pairs=notebook&&run?comparisonReadings(id,run.facts):[];
  const pair=pairs[pairs.length-1];
  const notebookText=notebook&&lesson?'\n'+lesson.compact+
    (id==='S02-COMPAT'?' '+compatibilityStudies[study].setting+'.':'')+
    (pair?' '+pair.label+' '+display(pair.a)+' / '+display(pair.b)+' '+pair.unit+'.':''):'';

  return <>
    <ObjectWorkbench id={direct?'S07-PRESS':id} layout={direct?directWorkbench:undefined}
      run={run} procedure={procedure} selection={selection} paused={paused} onPick={pick} />
    {spatial?<SceneSpatialPanel id={'rd-w8-practice-'+id} title={activity.title}
      text={status+instrument+instruction+notebookText+(latestTransfer?'\nLot '+run?.lotId.slice(-8)+' · '+latestTransfer.to:'')
        +(run?.phase==='complete'?'\n'+(note?'Ditandai untuk perbandingan.':question):'')
        +(selectedCard?'\n'+selectedCard.title+' · '+selectedCard.observe[0]:'')}
      actions={spatialActions} modal beside holdAnchor
      pageResetKey={String(run?.progress??-1)+':'+(held?'held':'ready')} onClose={close}/>:
    <Html wrapperClass="w7-workbench-overlay" onOcclude={()=>{}} zIndexRange={[1520, 1500]}>
      <div className="w6-activity-overlay" hidden={paused}>
        <section className="w6-activity-panel" data-testid="wave6-activity-panel" data-wave6-case={id}
          data-practice-workflow={direct?directWorkflow:'canonical'}
          role="dialog" aria-modal="true" aria-label={activity.title}>
          <header className="w6-activity-header">
            <div><p>{canonical.modules.join(' · ')} · Practice</p><h2>{activity.title}</h2></div>
            <div className="w7-activity-header-actions">
              {onPause && <button type="button" onClick={() => { if (canOperate()) onPause(); }}>Jeda</button>}
              <button type="button" onClick={close}>Tutup</button>
            </div>
          </header>
          <div className="w6-activity-body">
            {switchWorkflow && <button type="button" disabled={disabled} onClick={switchWorkflow}>{switchLabel}</button>}
            {run && <div className="w6-run-progress">
              <progress max={activity.operations.length} value={run.progress} aria-label="Kemajuan operasi" />
              <span data-testid="wave6-activity-progress">{run.progress} dari {activity.operations.length} operasi terekam</span>
            </div>}
            {!run && <p>{activity.brief}</p>}
            {held && <section className="w6-activity-card w6-hold" aria-label="Penyimpangan">
              <h3>Operasi ditahan</h3>
              <p>{activity.deviation.observation}</p>
              <button type="button" disabled={disabled} onClick={() =>
                update(current => resolveDeviation(current, activity.deviation.corrections[0].id, undefined, activity))}>
                {activity.deviation.corrections[0].label}
              </button>
            </section>}
            {procedure && <section className="w6-activity-card w7-work-order" aria-label="Instruksi workstation"
              data-vira-scaffold={guided ? 'visible' : 'faded'}>
              <h3>{held ? 'Tindakan perbaikan' : operation?.label}</h3>
              {guided && <p>{procedure[0] ? 'Ambil ' + label(procedure[0]) + ', lalu pilih ' + label(procedure[1]) + '.'
                : 'Pilih ' + label(procedure[1]) + ' pada meja kerja.'}</p>}
              {!held && <button type="button" aria-expanded={guided} disabled={disabled} onClick={toggleGuidance}>
                {guided ? 'Sembunyikan petunjuk langkah' : 'Tampilkan petunjuk langkah'}
              </button>}
              {selection.held && <p role="status">Diambil {label(selection.held)}{procedure[3]
                ? ' · ' + selection.visited.length + ' dari ' + procedure[3] + ' posisi' : ''}</p>}
            </section>}
            {operation?.input && <InstrumentInput input={operation.input} value={raw} onChange={setRaw} disabled={disabled} />}
            {notice && <p className="w6-feedback w6-blocked" role="status">{notice}</p>}
            {procedure && <details className="w6-activity-card w7-keyboard">
              <summary>Kontrol objek dengan keyboard</summary>
              <div className="w6-actions">
                {plan.tools.map(([key, name]) => <button key={key} type="button" aria-pressed={selection.held === key}
                  disabled={disabled} onClick={() => pick(key, undefined, 'keyboard')}>Pilih {name}</button>)}
                {procedure[3] && selection.held === procedure[0] && Array.from({ length: procedure[3] }, (_, index) =>
                  <button key={index} type="button" disabled={disabled || selection.visited.includes(index + 1)}
                    onClick={() => pick(procedure[1], index + 1, 'keyboard')}>Pilih {label(procedure[1])} {index + 1}</button>)}
              </div>
            </details>}
            {!run && <p className="w6-practice-note">Simulasi sintetis untuk latihan. Bukti disimpan lokal. Nilai akademik OFF.</p>}
            <details className="w6-activity-card">
              <summary>Arahan Vira</summary>
              <p data-testid="vira-practice-cue">{cue}</p>
              {!muted && <button type="button" disabled={disabled} onClick={() => { if (canOperate()) speakVira(cue); }}>Dengarkan Vira</button>}
              {run && <form className="w11-coaching-note" key={step} onSubmit={event => {
                event.preventDefault();
                const response = new FormData(event.currentTarget).get('reflection');
                if (typeof response === 'string') writeNote(response, 'learner_text');
              }}>
                <label>{noteKind === 'reflection' ? 'Catatan refleksi' : 'Apa pertimbangan Anda pada langkah ini?'}
                  <textarea name="reflection" rows={3} required minLength={3} maxLength={480}
                    disabled={disabled} defaultValue={note?.response ?? ''} />
                </label>
                <button type="submit" disabled={disabled}>Simpan catatan latihan</button>
                {note && <small role="status">Catatan tersimpan untuk percobaan ini.</small>}
              </form>}
            </details>
            {!direct&&<PracticeNotebook id={id} run={run} open={notebook} toggle={toggleNotebook}
              study={study} setStudy={setStudy} disabled={disabled}/>}
            <EquipmentLearningCards cards={cards}/>
            {trace.length>0&&<details className="w6-activity-card" aria-label="Jejak transfer lot">
              <summary>Jejak transfer lot · {trace.length} perpindahan</summary>
              <p>{run?.lotId}</p>
              <ol>{trace.map(leg=><li key={leg.sequence}>{leg.from} → {leg.to}<br/>{leg.container_label}</li>)}</ol>
              {latestTransfer?.sample_ids&&<p>Sampel {latestTransfer.sample_ids.join(', ')}</p>}
            </details>}
            {last && <p className={last.outcome === 'blocked' ? 'w6-feedback w6-blocked' : 'w6-feedback'} role="status"
              data-outcome={last.outcome}>{last.message}</p>}
            {reading && <section className="w6-activity-card"><h3>Pembacaan terakhir</h3><ReadingList facts={reading.facts} /></section>}
            {run && run.observations.length > 0 && <details className="w6-activity-card w6-ledger">
              <summary>Catatan operasi · {run.observations.length} entri</summary>
              <p>{run.lotId}</p>
              <ol>{run.observations.map(observation =>
                <li key={observation.sequence} data-outcome={observation.outcome}>
                  <strong>{observation.message}</strong><ReadingList facts={observation.facts} />
                </li>,
              )}</ol>
            </details>}
            {run?.phase === 'complete' && <section className="w6-activity-card">
              <h3>Praktik selesai</h3>
              <p>Pilih setelan lain pada percobaan berikutnya untuk membandingkan hasil.</p>
              <details><summary>Rekap pembacaan</summary><ReadingList facts={run.facts} /></details>
              <Comparison current={run} previous={draft?.previous} />
            </section>}
            {run && run.observations.length > 0 && <button type="button" disabled={disabled} onClick={() => downloadPractice(run, draft?.notes)}>Unduh catatan latihan</button>}
            {(!run || run.phase === 'complete') && <section className="w6-activity-card w6-new-run">
              <label>Variasi kasus
                <select aria-label="Variasi kasus" value={variant} onChange={event => setVariant(event.target.value === 'deviation' ? 'deviation' : 'normal')} disabled={disabled}>
                  <option value="normal">Operasi normal</option>
                  <option value="deviation">Penyimpangan</option>
                </select>
              </label>
              <button type="button" className="w6-primary" disabled={disabled} onClick={() => beginPractice(variant)}>
                {run ? 'Mulai percobaan baru' : 'Mulai praktik'}
              </button>
            </section>}
          </div>
        </section>
      </div>
    </Html>}
  </>;
}

export default function ActivityHost({ station, area, close, onPause, paused = false, muted = false }: ActivityHostProps) {
  const [drafts, setDrafts] = useState<Partial<Record<ActivityId, CaseRuns>>>({});
  const [directDraft, setDirectDraft] = useState<CaseRuns>();
  const [showDirect, setShowDirect] = useState(false);
  const candidate = lookupActivity(station);
  const id = candidate && activityCatalog[candidate].area === area ? candidate : null;
  const active = Boolean(id && !paused);
  const canOperate = useCallback(() => !paused && rdCanInput(), [paused]);
  const inputMode=useLobbyInputMode();
  useLobbyDialogFocus(active&&(inputMode==='desktop'||inputMode==='mobile'), '[data-testid="wave6-activity-panel"]');

  useEffect(() => {
    if (!active) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      stopVira();
    };
  }, [active, close]);

  useEffect(() => {
    if (muted || paused) stopVira();
  }, [muted, paused]);

  if (!id) return null;
  const canSwitch = id === directParentCase;
  const direct = canSwitch && showDirect;
  const switchWorkflow = canSwitch ? () => { if(canOperate())setShowDirect(value=>!value); } : undefined;
  return <ActivityPanel key={direct?directWorkflow:id} id={id} draft={direct?directDraft:drafts[id]}
    direct={direct} switchWorkflow={switchWorkflow}
    paused={paused} muted={muted} close={close} onPause={onPause} canOperate={canOperate}
    saveNote={(runId, note) => {
      if (!canOperate()) return;
      if (direct) {
        setDirectDraft(existing => savePracticeNote(existing, runId, note));
      } else {
        setDrafts(existing => {
          const saved = savePracticeNote(existing[id], runId, note);
          return saved === existing[id] ? existing : { ...existing, [id]: saved };
        });
      }
    }}
    begin={variant => {
      if (!canOperate()) return;
      const current = startPractice(id, variant, crypto.randomUUID(), direct?directWorkflow:undefined);
      if(direct){
        setDirectDraft(existing=>({current,
          previous:existing?.current.phase==='complete'?existing.current:existing?.previous}));
        return;
      }
      setDrafts(existing => ({
        ...existing,
        [id]: {
          current,
          previous: existing[id]?.current.phase === 'complete' ? existing[id]?.current : existing[id]?.previous,
        },
      }));
    }}
    update={transform => {
      if(direct){
        setDirectDraft(existing=>canOperate()&&existing?{...existing,current:transform(existing.current)}:existing);
        return;
      }
      setDrafts(existing => {
        const draft = existing[id];
        if (!canOperate() || !draft) return existing;
        return { ...existing, [id]: { ...draft, current: transform(draft.current) } };
      });
    }}
  />;
}

