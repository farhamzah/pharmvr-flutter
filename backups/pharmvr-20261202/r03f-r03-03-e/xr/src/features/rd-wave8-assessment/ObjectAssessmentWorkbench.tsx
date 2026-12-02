import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Html } from '@react-three/drei';
import { useLobbyDialogFocus } from '../../components/lobby/prototype/LobbyControlHelp';
import { useLobbyInputMode } from '../../components/navigation/useLobbyInputMode';
import { SceneSpatialPanel, type SpatialAction } from '../../components/scene-ui/SceneSpatialPanel';
import { rdCanInput, useRd } from '../rd-complex-r01/store';
import type { OperationInput } from '../rd-wave6-activities/activityTypes';
import { activityCatalog } from '../rd-wave6-activities/catalog';
import { performOperation, resolveDeviation, startPractice } from '../rd-wave6-activities/practiceRun';
import { spatialInstrumentActions } from '../rd-wave6-activities/spatialInstrument';
import { ObjectWorkbench } from '../rd-wave7-object-activities/ObjectWorkbench';
import { emptySelection, inputContext, type DeviceInputMethod, type Selection, type WorkbenchPick } from '../rd-wave7-object-activities/gestures';
import { scenePlans, type Procedure } from '../rd-wave7-object-activities/scenePlans';
import { readReviewerTrial, saveObjectAction, type ObjectActionInput, type ObjectAssessmentTrial } from './api';
import { releaseOperatorRecords } from '../rd-wave6-release/config';
import OperatorRecordsPanel from './OperatorRecordsPanel';
import '../rd-wave6-activities/activity.css';

/** Only confirmed operations can update the shared simulated instrument display. */
function modelDisplay(trial: ObjectAssessmentTrial) {
  const hasHold = trial.events.some(event => event.outcome === 'hold' || event.outcome === 'corrected');
  let display = startPractice(trial.scenario_id, hasHold ? 'deviation' : 'normal', trial.id);
  for (const event of trial.events) {
    if (event.outcome === 'blocked') continue;
    const { operation, value, gesture } = event.input;
    const pose = { ...gesture, route: 'canvas' as const };
    display = event.outcome === 'corrected'
      ? resolveDeviation(display, String(value), pose)
      : performOperation(display, operation, value === null ? '' : String(value), pose);
  }
  return display.progress === trial.object_assessment.progress && display.phase === trial.object_assessment.phase
    ? display : undefined;
}

type Picked = { selection: Selection; gesture?: ObjectActionInput['gesture'] };
function assessmentPick(procedure: Procedure, current: Selection, tool: string, point?: number, grab = false): Picked {
  const [source, destination, , count] = procedure;
  if (source !== null && (grab || current.held === null)) {
    return { selection: point === undefined ? { held: tool, visited: [] } : current };
  }
  if (current.held === tool && point === undefined) return { selection: emptySelection };
  let contacts: readonly number[] = [];
  if (count && tool === destination && point !== undefined) {
    if (current.visited.includes(point)) return { selection: current };
    contacts = [...current.visited, point];
    if (contacts.length < count) return { selection: { held: current.held, visited: contacts } };
  }
  return { selection: emptySelection, gesture: { picked: current.held, destination: tool, contact_points: contacts } };
}

function Instrument({ field, value, disabled, change }: {
  field: OperationInput; value: string; disabled: boolean; change: (next: string) => void;
}) {
  return <label className="w6-activity-card w7-instrument-input">{field.label}
    {field.kind === 'choice'
      ? <select aria-label={field.label} value={value} disabled={disabled} onChange={e => change(e.target.value)}>
        <option value="">Pilih</option>
        {field.options.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
      : <input aria-label={field.label} type="number" inputMode="decimal" value={value} disabled={disabled}
        onChange={e => change(e.target.value)} />}
  </label>;
}

export default function ObjectAssessmentWorkbench({ trial, paused, onTrial, onPause, onExit, editable }: {
  trial: ObjectAssessmentTrial; paused: boolean; onTrial: (value: ObjectAssessmentTrial) => void;
  onPause: () => void; onExit: () => void; editable: boolean;
}) {
  const mode = useLobbyInputMode();
  const hudOpen = useRd(state => state.hudOpen);
  const spatial = mode !== 'desktop' && mode !== 'mobile';
  const definition = activityCatalog[trial.scenario_id];
  const plan = scenePlans[trial.scenario_id];
  const state = trial.object_assessment;
  const held = state.phase === 'held';
  const op = held ? state.held_operation : state.next_operation;
  const operation = definition.operations.find(item => item.id === op);
  const procedure = held ? plan.correction : operation && plan.operations[operation.id];
  const field: OperationInput | undefined = held ? {
    kind: 'choice', label: 'Keputusan penanganan',
    options: [...definition.deviation.corrections].sort((a, b) => a.label.localeCompare(b.label, 'id')),
  } : operation?.input;
  const [selected, setSelected] = useState<Selection>(emptySelection);
  const [raw, setRaw] = useState('');
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [needsReadback, setNeedsReadback] = useState(false);
  const selection = useRef(emptySelection);
  const request = useRef(false);
  const mounted = useRef(false);
  const display = useMemo(() => modelDisplay(trial), [trial]);
  const disabled = paused || hudOpen || busy || needsReadback;
  useLobbyDialogFocus(!spatial && !paused, '[data-testid="wave8-assessment-workbench"]');

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    selection.current = emptySelection;
    setSelected(emptySelection);
  }, [trial.id, state.progress, state.phase, mode, paused]);
  useEffect(() => { setRaw(''); }, [trial.id, state.progress, state.phase]);

  async function update(input?: ObjectActionInput) {
    if (request.current || !rdCanInput() || useRd.getState().hudOpen) return;
    request.current = true;
    setBusy(true);
    try {
      let next: ObjectAssessmentTrial;
      if (input) {
        next = await saveObjectAction(trial, input);
      } else {
        const response = await readReviewerTrial(trial.id);
        if (response.family !== 'objects' || response.trial.id !== trial.id) throw new Error('Sesi berbeda.');
        next = response.trial;
      }
      if (!mounted.current) return;
      onTrial(next);
      setNeedsReadback(false);
      const outcome = next.events[next.events.length - 1]?.outcome;
      setFeedback(!input ? 'Posisi percobaan diperiksa dari server.'
        : outcome === 'blocked' ? 'Tindakan tercatat. Operasi belum maju.'
          : outcome === 'hold' ? 'Operasi ditahan oleh sistem. Periksa keadaan alat.'
            : 'Tindakan tercatat pada percobaan ini.');
    } catch {
      if (!mounted.current) return;
      setNeedsReadback(true);
      setFeedback('Hasil belum terkonfirmasi. Periksa status sebelum melanjutkan.');
    } finally {
      request.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  function choose(tool: string, point: number | undefined, method: DeviceInputMethod, grab: boolean, accessible: boolean) {
    if (!procedure || !op || disabled || request.current || !rdCanInput()) return;
    const result = assessmentPick(procedure, selection.current, tool, point, grab);
    if (result.gesture && field && !raw.trim()) {
      setFeedback('Isi setelan instrumen atau keputusan operasi sebelum melanjutkan.');
      return;
    }
    const value = field?.kind === 'quantity' ? Number(raw.trim().replace(',', '.')) : field ? raw : null;
    if (typeof value === 'number' && !Number.isFinite(value)) {
      setFeedback('Masukkan angka yang dapat dibaca instrumen.');
      return;
    }
    selection.current = result.selection;
    setSelected(result.selection);
    setFeedback('');
    if (result.gesture) void update({
      operation: op, intent: held ? 'correct' : 'perform', value, gesture: result.gesture,
      context: inputContext(mode, method, accessible ? 'accessible_controls' : 'none'),
    });
  }
  const pick: WorkbenchPick = (tool, point, method, intent) => choose(tool, point, method, intent === 'hold', false);
  function accessiblePick(event: MouseEvent, tool: string, point?: number) {
    const method = event.detail === 0 ? 'keyboard' : mode === 'mobile' ? 'touch' : 'pointer';
    choose(tool, point, method, false, true);
  }

  const progress = state.progress + ' dari ' + state.total_operations + ' operasi';
  const showRecords = releaseOperatorRecords && state.phase === 'complete';
  const records = showRecords && <OperatorRecordsPanel key={trial.id} trialId={trial.id} caseId={trial.scenario_id}
    spatial={spatial} disabled={disabled} editable={editable} onPause={onPause} onExit={onExit} />;
  const label = state.phase === 'complete' ? 'Percobaan selesai'
    : held ? definition.deviation.observation : operation?.label ?? 'Menunggu status percobaan';
  const actions: SpatialAction[] = [
    ...(field && !disabled ? spatialInstrumentActions(field, raw, setRaw) : []),
    ...(needsReadback ? [{ id: 'refresh', label: 'Periksa status', disabled: paused || busy, run: () => { void update(); } }] : []),
    { id: 'pause', label: 'Jeda', disabled: paused || busy, run: onPause },
    { id: 'exit', label: 'Keluar', disabled: busy, run: onExit },
  ];
  return <>
    <ObjectWorkbench id={trial.scenario_id} run={display} procedure={procedure} selection={selected}
      paused={disabled} onPick={pick} hideGuidance />
    {spatial
      ? records || <SceneSpatialPanel id="wave8-object-assessment" title="Assessment objek"
        text={[progress, label, field && raw ? field.label + ' ' + raw : '', feedback].filter(Boolean).join(' · ')}
        actions={actions} beside holdAnchor pageResetKey={[trial.id, state.phase, state.progress].join(':')} />
      : <Html wrapperClass="w7-workbench-overlay" onOcclude={() => {}} zIndexRange={[1520, 1500]}>
        <div className="w6-activity-overlay" hidden={paused}>
          <section className="w6-activity-panel" role="dialog" aria-modal="true" aria-label={definition.title}
            data-testid="wave8-assessment-workbench" data-assessment-case={trial.scenario_id}>
            <header className="w6-activity-header">
              <div><p>Assessment R&D · Draf teknis</p><h2>{definition.title}</h2></div>
              <div className="w7-activity-header-actions">
                <button type="button" disabled={busy} onClick={onPause}>Jeda</button>
                <button type="button" disabled={busy} onClick={onExit}>Keluar</button>
              </div>
            </header>
            <div className="w6-activity-body">
              <div className="w6-run-progress">
                <progress value={state.progress} max={state.total_operations} aria-label="Kemajuan Assessment" />
                <span>{progress}</span>
              </div>
              <p>{label}</p>
              {field && <Instrument field={field} value={raw} disabled={disabled} change={setRaw} />}
              {procedure && <details className="w6-activity-card">
                <summary>Kontrol objek dengan keyboard</summary>
                <div className="w6-actions">
                  {plan.tools.map(([key, name]) => <button type="button" key={key} disabled={disabled}
                    aria-pressed={selected.held === key} onClick={event => accessiblePick(event, key)}>{name}</button>)}
                  {procedure[3] && selected.held === procedure[0] && Array.from({ length: procedure[3] }, (_, index) =>
                    <button type="button" key={index} disabled={disabled || selected.visited.includes(index + 1)}
                      onClick={event => accessiblePick(event, procedure[1], index + 1)}>Posisi {index + 1}</button>)}
                </div>
              </details>}
              {feedback && <p role="status">{feedback}</p>}
              {needsReadback && <button type="button" onClick={() => { void update(); }} disabled={busy}>Periksa status</button>}
              {display && Object.keys(display.facts).length > 0 && <details className="w6-activity-card">
                <summary>Pembacaan model simulasi</summary>
                <dl className="w6-reading-list">
                  {Object.entries(display.facts).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}
                </dl>
              </details>}
              {records}
              <p className="w6-practice-note">Catatan percobaan disimpan di server. Nilai akademik resmi nonaktif.</p>
            </div>
          </section>
        </div>
      </Html>}
  </>;
}
