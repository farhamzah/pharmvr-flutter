import { equipment, type EquipmentId, type LearningMode, type Level, type Parameter } from './catalog';
import caseLinks from './case-links.json';

export type Cavity = 'empty' | 'filled' | 'underfilled';
type Phase = 'setup' | 'ready' | 'running' | 'observed' | 'collected' | 'filling' | 'cooling' | 'ready_release' | 'complete';
type EventStatus = 'accepted' | 'blocked' | 'hold' | 'corrected';
type Fact = string | number | boolean;

export interface EquipmentEvent {
  sequence: number;
  action: EquipmentAction['type'];
  status: EventStatus;
  phase: Phase;
  facts: Record<string, Fact>;
  correctionFor?: number;
}

export interface EquipmentRun {
  equipmentId: EquipmentId;
  mode: LearningMode;
  variant: 'normal' | 'deviation';
  phase: Phase;
  paused: boolean;
  levels: Record<Parameter, Level>;
  parts: string[];
  selectedPart: string | null;
  cavities: Cavity[];
  hold: { part: string; event: number; cavity?: number } | null;
  anomalySeen: boolean;
  observation: string;
  events: EquipmentEvent[];
}

export type EquipmentAction =
  | { type: 'inspect'; part: string }
  | { type: 'set'; parameter: Parameter; value: Level }
  | { type: 'fill'; cavity: number }
  | { type: 'note'; value: string }
  | { type: 'pause' | 'resume' | 'prepare' | 'start' | 'observe' | 'stop' | 'collect'
      | 'correct' | 'cool' | 'check_cooling' | 'release' | 'submit' };

export function newRun(equipmentId: EquipmentId, mode: LearningMode, variant: 'normal' | 'deviation'): EquipmentRun {
  return {
    equipmentId, mode, variant, phase: 'setup',
    paused: false, levels: { airflow: 'medium', feed: 'medium', cooling: 'medium' },
    parts: [], selectedPart: null, cavities: Array<Cavity>(10).fill('empty'),
    hold: null, anomalySeen: false, observation: '', events: [],
  };
}

function record(
  state: EquipmentRun, action: EquipmentAction['type'], status: EventStatus,
  facts: Record<string, Fact> = {}, changes: Partial<EquipmentRun> = {}, correctionFor?: number,
): EquipmentRun {
  const next = { ...state, ...changes };
  const item: EquipmentEvent = {
    sequence: state.events.length + 1, action, status, phase: next.phase, facts,
    ...(correctionFor === undefined ? {} : { correctionFor }),
  };
  return { ...next, events: [...state.events, item] };
}

const block = (run: EquipmentRun, type: EquipmentAction['type'], reason: string) =>
  record(run, type, 'blocked', { reason });

export function applyAction(run: EquipmentRun, action: EquipmentAction): EquipmentRun {
  const spec = equipment[run.equipmentId];
  const mold = spec.kind === 'mold';
  if (action.type === 'pause') return run.paused ? run : record(run, 'pause', 'accepted', {}, { paused: true });
  if (action.type === 'resume') return run.paused ? record(run, 'resume', 'accepted', {}, { paused: false }) : run;
  if (run.paused || run.phase === 'complete') return run;

  switch (action.type) {
    case 'inspect':
      return record(run, 'inspect', 'accepted', { part: action.part }, {
        selectedPart: action.part,
        parts: run.parts.includes(action.part) ? run.parts : [...run.parts, action.part],
      });
    case 'set':
      if (mold !== (action.parameter === 'cooling')) return block(run, 'set', 'Parameter tidak tersedia pada alat ini.');
      return record(run, 'set', 'accepted', { parameter: action.parameter, level: action.value, unit: 'SIM_LEVEL' },
        { levels: { ...run.levels, [action.parameter]: action.value } });
    case 'prepare':
      if (run.phase !== 'setup') return block(run, 'prepare', 'Persiapan sudah tercatat.');
      if (!run.parts.length) return block(run, 'prepare', 'Catat inspeksi bagian alat sebelum mulai.');
      return record(run, 'prepare', 'accepted', { prepared: true }, { phase: mold ? 'filling' : 'ready' });
    case 'start':
      if (mold || run.phase !== 'ready' || run.hold) return block(run, 'start', 'Peralatan belum siap untuk dijalankan.');
      return record(run, 'start', 'accepted', {
        airflow: run.levels.airflow, feed: run.levels.feed, unit: 'SIM_LEVEL',
      }, { phase: 'running' });
    case 'observe': {
      if (mold || run.phase !== 'running' || run.hold) return block(run, 'observe', 'Jalankan proses sebelum mengambil pengamatan.');
      const unstable = run.levels.airflow === 'low' && run.levels.feed === 'high';
      if ((!run.anomalySeen && run.variant === 'deviation') || unstable) {
        return record(run, 'observe', 'hold', { symptom: spec.faultLabel, part: spec.faultPart }, {
          anomalySeen: true, hold: { part: spec.faultPart, event: run.events.length + 1 },
        });
      }
      return record(run, 'observe', 'accepted', {
        observation: spec.kind === 'coater' ? 'COATING_VISIBLE' : 'POWDER_COLLECTED_IN_CYCLONE',
        airflow: run.levels.airflow, feed: run.levels.feed, unit: 'SIM_LEVEL',
      }, { phase: 'observed' });
    }
    case 'stop':
      if (mold || (run.phase !== 'running' && run.phase !== 'observed')) {
        return block(run, 'stop', 'Alat sedang tidak berjalan.');
      }
      return record(run, 'stop', 'accepted', { retainedHold: Boolean(run.hold) },
        { phase: run.phase === 'observed' ? 'observed' : 'ready' });
    case 'collect':
      if (mold || run.phase !== 'observed' || run.hold) return block(run, 'collect', 'Sampel tersedia setelah pengamatan proses sah.');
      return record(run, 'collect', 'accepted', {
        result: spec.kind === 'coater' ? 'COATED_PARTICLES_SIM' : 'DRY_POWDER_SIM',
        dataSource: 'SIMULATOR',
      }, { phase: 'collected' });
    case 'fill': {
      if (!mold || run.phase !== 'filling' || run.hold) return block(run, 'fill', 'Selesaikan persiapan atau koreksi sebelum mengisi.');
      const index = action.cavity;
      if (!Number.isInteger(index) || run.cavities[index] !== 'empty') return block(run, 'fill', 'Rongga tidak tersedia untuk diisi.');
      const anomaly = run.variant === 'deviation' && index === 6 && !run.anomalySeen;
      const cavities = run.cavities.map((value, cavity) => cavity === index ? anomaly ? 'underfilled' : 'filled' : value);
      return record(run, 'fill', anomaly ? 'hold' : 'accepted', { cavity: index + 1, fill: cavities[index] }, {
        cavities,
        anomalySeen: run.anomalySeen || anomaly,
        hold: anomaly ? { part: spec.faultPart, event: run.events.length + 1, cavity: index } : null,
      });
    }
    case 'correct': {
      const hold = run.hold;
      if (!hold || run.phase !== (mold ? 'filling' : 'ready')) return block(run, 'correct', 'Hentikan proses yang ditahan sebelum mengoreksi.');
      const inspected = run.events.some(event =>
        event.sequence > hold.event && event.action === 'inspect' && event.facts.part === hold.part);
      if (!inspected) return block(run, 'correct', 'Pemeriksaan bagian setelah kejadian belum tercatat.');
      if (!mold && run.levels.airflow === 'low' && run.levels.feed === 'high') {
        return block(run, 'correct', 'Kombinasi parameter simulasi masih memicu gejala yang sama.');
      }
      const cavities = hold.cavity === undefined ? run.cavities :
        run.cavities.map((value, index) => index === hold.cavity ? 'empty' : value);
      return record(run, 'correct', 'corrected', {
        inspectedPart: hold.part, ...(hold.cavity === undefined ? {} : { rejectedCavity: hold.cavity + 1 }),
      }, { hold: null, cavities }, hold.event);
    }
    case 'cool':
      if (!mold || run.phase !== 'filling' || run.hold || run.cavities.some(value => value !== 'filled')) {
        return block(run, 'cool', 'Semua rongga harus memiliki isian yang dapat ditelusuri.');
      }
      return record(run, 'cool', 'accepted', { cavityCount: run.cavities.length, cooling: run.levels.cooling }, { phase: 'cooling' });
    case 'check_cooling':
      if (!mold || run.phase !== 'cooling') return block(run, 'check_cooling', 'Mulai siklus pendinginan terlebih dahulu.');
      if (run.levels.cooling === 'low') return block(run, 'check_cooling', 'Indikator kesiapan cetakan dalam simulasi belum tercapai.');
      return record(run, 'check_cooling', 'accepted', { simulatedCondition: 'READY_FOR_INSPECTION' }, { phase: 'ready_release' });
    case 'release':
      if (!mold || run.phase !== 'ready_release' || run.hold) return block(run, 'release', 'Tunggu indikator kesiapan sebelum melepas cetakan.');
      return record(run, 'release', 'accepted', { releasedUnits: run.cavities.length, form: run.equipmentId }, { phase: 'collected' });
    case 'note':
      return { ...run, observation: action.value.slice(0, 600) };
    case 'submit':
      if (run.phase !== 'collected' || !run.observation.trim()) {
        return block(run, 'submit', 'Catat satu pengamatan sebelum menutup percobaan.');
      }
      return record(run, 'submit', 'accepted', { statement: run.observation.trim() }, { phase: 'complete' });
  }
}

export function equipmentEvidence(run: EquipmentRun) {
  const definition = caseLinks.cases[run.equipmentId];
  return {
    schema: 'PHVR_RND_EQUIPMENT_PREVIEW_1',
    scenario_id: run.equipmentId,
    scenario_revision: definition.revision,
    module_id: definition.moduleId,
    linked_rubric_criteria: definition.criterionIds,
    registry_sha256: caseLinks.sourceSha256,
    mode: run.mode,
    dataset_kind: 'SYNTHETIC',
    evidence_authority: 'local_preview',
    scientific_validation: 'DRAFT',
    grade_status: 'not_graded',
    official_grade_available: false,
    events: run.events,
  } as const;
}
