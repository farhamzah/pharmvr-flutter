import { Html } from '@react-three/drei';
import { useState } from 'react';
import { create } from 'zustand';
import type { LearningMode } from '../rnd-equipment-next/catalog';
import { practicalCases } from './practicalCases';
import '../rd-wave3-machines/stations.css';

const areas: Record<string, {
  p: [number, number, number]; cases: readonly [id: string, label: string][];
}> = {
  design: { p: [-6.7, 1.03, .69], cases: [['S01-FORM', 'Telaah formula tiga bentuk'], ['S14-QBD', 'Rancangan QbD dan DoE']] },
  pre: { p: [6.15, 1.05, .22], cases: [['S02-COMPAT', 'Studi kompatibilitas'], ['S04-PSD', 'Penggilingan dan fraksi'], ['S06-FOUR-METHODS', 'Empat metode evaluasi']] },
  formulation: { p: [-5.34, 1, -9.67], cases: [['S03-POWDER', 'Pulvis dan pulveres']] },
  pilot: { p: [-6.02, 1, -20.25], cases: [['S05-DRY-DIRECT', 'Granulasi kering dan kempa langsung'], ['S07-PRESS', 'Kompresi dan IPC'], ['S08-CAPSULE', 'Pengisian kapsul'], ['S10-FILM', 'Salut film'], ['S10-SUGAR', 'Salut gula']] },
  testing: { p: [6.62, 1, -9.63], cases: [['S09-QC-PAIR', 'Panel QC tablet dan kapsul'], ['S12-PROFILE', 'Profil disolusi pembanding']] },
};

export function wave3ActivitiesForRoom(area: string) {
  return (areas[area]?.cases ?? []).map(([id, label]) => ({ id, label }));
}

type Step = {
  id: string;
  prompt: string;
  control: string;
  choices: readonly { id: string; label: string }[];
  evidence_key: string;
  evidence_source: string;
  variant: string;
  demonstration?: string;
  hint?: string;
};
type Activity = {
  case_id: string;
  title: string;
  module_ids: readonly string[];
  revision: string;
  deviation_observation: string;
  steps: readonly Step[];
  vira: { role: string; opening: string };
};
const loadProjection = {
  training: () => import('./station-training.v1.json'),
  practice: () => import('./station-practice.v1.json'),
  assessment: () => import('./station-assessment.v1.json'),
};

type Response = { step: string; key: string; supplied_as: 'ACTOR_RESPONSE' | 'LOCAL_OBSERVATION'; value: string };
type Run = {
  mode: LearningMode;
  faulty: boolean;
  activity: Activity;
  responses: Response[];
  operationCount: number;
  hintSteps: string[];
  finished: boolean;
};
const useActivities = create<{
  runs: Partial<Record<string, Run>>;
  update: (key: string, next: Run) => void;
}>(set => ({
  runs: {},
  update: (key, next) => set(state => ({ runs: { ...state.runs, [key]: next } })),
}));

export function Wave3Stations({ area, paused = false, onSelect }: {
  area: string; paused?: boolean; onSelect?: (id: string) => void;
}) {
  const model = areas[area];
  const runs = useActivities(state => state.runs);
  if (!model) return null;
  const active = model.cases.map(([id]) => runs[id]).find(run => run && !run.finished);
  const progress = active ? active.operationCount : 0;
  return <group name={'RD-Wave3-Activity-Terminal-' + area} position={model.p}>
    <mesh position={[0, .065, 0]}><boxGeometry args={[.45, .13, .295]} /><meshStandardMaterial color="#96aeb6" metalness={.7} roughness={.33} /></mesh>
    <mesh position={[0, .21, 0]} rotation={[-.23, 0, 0]}>
      <boxGeometry args={[.49, .295, .032]} /><meshStandardMaterial color="#1b3b4a" metalness={.57} roughness={.26} />
    </mesh>
    {[0, 1, 2, 3].map(i => <mesh key={i} position={[(i - 1.5) * .082, .215, .03]}>
      <boxGeometry args={[.045, .085 + (progress > i ? i * .012 : 0), .013]} />
      <meshStandardMaterial color={progress > i ? '#67d5bc' : '#3b6176'} emissive={progress > i ? '#217965' : '#102331'} />
    </mesh>)}
    {!paused && onSelect && model.cases.length === 1 && <Html position={[0, .53, .04]} center distanceFactor={6} zIndexRange={[3, 0]}>
      <button type="button" className="wave3-marker" onClick={() => onSelect(model.cases[0][0])}>{model.cases[0][1]}</button>
    </Html>}
  </group>;
}

function download(run: Run, observations: string[]) {
  const evidence = {
    schema: 'PHVR_RND_STATION_LOCAL_1',
    scenario_id: run.activity.case_id,
    revision: run.activity.revision,
    module_ids: run.activity.module_ids,
    mode: run.mode,
    dataset_kind: 'SYNTHETIC',
    evidence_authority: 'local_preview',
    grade_status: 'not_graded',
    official_grade_available: false,
    practice_hints: run.hintSteps,
    performed_operations: observations,
    responses: run.responses,
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(evidence, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = run.activity.case_id + '-bukti-lokal.json';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Wave3ActivityPanel({ station, close, paused = false }: { station: string; close: () => void; paused?: boolean }) {
  return <ActivityControls key={station} id={station} close={close} paused={paused} />;
}

function ActivityControls({ id, close, paused }: { id: string; close: () => void; paused: boolean }) {
  const { runs, update } = useActivities();
  const run = runs[id];
  const [mode, setMode] = useState<LearningMode>('training');
  const [faulty, setFaulty] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [choice, setChoice] = useState('');
  const steps = run?.activity.steps.filter(step => run.faulty || step.variant !== 'deviation') ?? [];
  const step = run && steps[run.responses.length];
  const practical = practicalCases[id];
  const operations = practical?.operations ?? [];
  const made = run?.operationCount ?? 0;
  const observations = operations.slice(0, made).map(([, reading]) => reading);
  const operationPending = Boolean(run && step?.evidence_key === practical?.evidence && made < operations.length);
  const title = run?.activity.title ?? Object.values(areas).flatMap(area => area.cases).find(([item]) => item === id)?.[1] ?? id;

  async function start() {
    if (loading || paused) return;
    setLoading(true);
    setError(false);
    try {
      const { default: projection } = await loadProjection[mode]();
      const activity = (projection.casesById as Record<string, Activity>)[id];
      if (!activity || projection.mode !== mode) {
        setError(true);
        return;
      }
      update(id, { mode, faulty, activity, responses: [], operationCount: 0, hintSteps: [], finished: false });
      setChoice('');
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  function save() {
    if (!run || !step || paused || operationPending || !choice.trim()) return;
    if (step.control === 'choice' && !step.choices.some(option => option.id === choice)) return;
    const response: Response = {
      step: step.id,
      key: step.evidence_key,
      supplied_as: step.evidence_source === 'ACTOR_RESPONSE' ? 'ACTOR_RESPONSE' : 'LOCAL_OBSERVATION',
      value: choice.trim(),
    };
    update(id, { ...run, responses: [...run.responses, response], finished: run.responses.length + 1 === steps.length });
    setChoice('');
  }
  return <section className="wave3-panel" data-wave3-activity={id} aria-label={title}>
    <header><div><small>Stasiun R&D · {id}</small><h2>{title}</h2></div><button type="button" onClick={close}>Tutup</button></header>
    <div className="wave3-body">
      {!run && <>
        <label>Mode<select aria-label="Mode" value={mode} onChange={event => setMode(event.target.value as LearningMode)}>
          <option value="training">Training</option><option value="practice">Practice</option><option value="assessment">Assessment</option>
        </select></label>
        <label>Kondisi latihan<select aria-label="Kondisi latihan" value={faulty ? 'deviation' : 'normal'} onChange={event => setFaulty(event.target.value === 'deviation')}>
          <option value="normal">Normal</option><option value="deviation">Penyimpangan</option>
        </select></label>
        <button className="wave3-primary" type="button" disabled={paused || loading} onClick={() => { void start(); }}>Mulai aktivitas</button>
        {error && <p role="alert">Materi belum dapat dimuat. Coba buka lagi.</p>}
      </>}
      {run && <div className="wave3-status" role="status">
        <strong>{run.finished ? 'Bukti tercatat' : 'Langkah ' + (run.responses.length + 1) + ' dari ' + steps.length}</strong>
        <span>{run.mode} · data sintetis</span>
      </div>}
      {step && run && <>
        {run.responses.length === 0 && <p><strong>Vira</strong> · {run.activity.vira.opening}</p>}
        {run.faulty && step.variant === 'deviation' && <p><strong>Pengamatan</strong> · {run.activity.deviation_observation}</p>}
        <p>{step.prompt}</p>
        {run.mode === 'training' && step.demonstration && <p><strong>Peragaan</strong> · {step.demonstration}</p>}
        {run.mode === 'practice' && step.hint && (run.hintSteps.includes(step.id)
          ? <p><strong>Bantuan</strong> · {step.hint}</p>
          : <button type="button" disabled={paused} onClick={() => update(id, { ...run, hintSteps: [...run.hintSteps, step.id] })}>Minta bantuan</button>)}
        {operationPending && <button className="wave3-primary" type="button" disabled={paused} onClick={() => update(id, { ...run, operationCount: made + 1 })}>{operations[made][0]}</button>}
        {observations.length > 0 && <div className="wave3-sample-strip" aria-label="Sampel dan kejadian">
          {observations.map(result => <span key={result}>{result}</span>)}
        </div>}
        <fieldset disabled={paused || operationPending}>
          <legend>{step.control === 'choice' ? 'Keputusan' : 'Catatan bukti'}</legend>
          {step.control === 'choice' ? step.choices.map(option =>
            <button key={option.id} type="button" aria-pressed={option.id === choice} onClick={() => setChoice(option.id)}>{option.label}</button>)
            : <textarea aria-label="Catatan bukti" value={choice} maxLength={600} onChange={event => setChoice(event.target.value)} />}
          <button className="wave3-primary" type="button" disabled={!choice.trim()} onClick={save}>Simpan langkah</button>
        </fieldset>
      </>}
      {run?.finished && <>
        <p>{run.responses.length} catatan tersimpan pada preview ini. Belum dinilai.</p>
        <button type="button" onClick={() => download(run, observations)}>Unduh bukti lokal</button>
        <button type="button" disabled={paused || loading} onClick={() => { void start(); }}>Ulang aktivitas</button>
      </>}
    </div>
  </section>;
}
