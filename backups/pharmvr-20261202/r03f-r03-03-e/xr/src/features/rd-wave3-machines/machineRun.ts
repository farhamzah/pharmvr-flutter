import { equipment, type EquipmentId, type LearningMode } from '../rnd-equipment-next/catalog';
import { applyAction, newRun, type EquipmentAction, type EquipmentRun } from '../rnd-equipment-next/process';

type Prep = 'formula' | 'calculation' | 'weighing' | 'melting' | 'mixing' | 'ready';
type PrepEvent = { action: string; accepted: boolean; value?: number };
export type MoldPreparation = { step: Prep; log: PrepEvent[] };
export type MoldAction = 'formula' | 'calculation' | 'weighing' | 'melting' | 'mixing';

export function trainingQuantity(id: EquipmentId) {
  const blank = id === 'S13-OVU' ? 24 : 20;
  const ingredient = 4;
  const displacedPerUnit = id === 'S13-OVU' ? .75 : .5;
  return { blank, ingredient, displacedPerUnit, base: blank - ingredient * displacedPerUnit };
}

export function applyMoldPreparation(prep: MoldPreparation, id: EquipmentId, action: MoldAction, value?: number): MoldPreparation {
  const expected = trainingQuantity(id).base;
  const accepted = prep.step === action && (
    (action !== 'calculation' && action !== 'weighing') || (Number.isFinite(value) && value === expected)
  );
  const next: Record<MoldAction, Prep> = {
    formula: 'calculation', calculation: 'weighing', weighing: 'melting', melting: 'mixing', mixing: 'ready',
  };
  return {
    step: accepted ? next[action] : prep.step,
    log: [...prep.log, { action, accepted, ...(Number.isFinite(value) ? { value } : {}) }],
  };
}

export type MachineSession = {
  run: EquipmentRun;
  preparation: MoldPreparation;
  inspection: number[];
  inspectionNote: string;
  submitted: boolean;
  rejectedPart: string | null;
};

export const newMachineSession = (id: EquipmentId, mode: LearningMode, deviation: boolean): MachineSession => ({
  run: newRun(id, mode, deviation ? 'deviation' : 'normal'),
  preparation: { step: 'formula', log: [] },
  inspection: [],
  inspectionNote: '',
  submitted: false,
  rejectedPart: null,
});

export function machineAction(session: MachineSession, action: EquipmentAction): MachineSession {
  const { run } = session;
  const mold = equipment[run.equipmentId].kind === 'mold';
  if (session.submitted) return session;
  if (action.type === 'prepare' && mold && session.preparation.step !== 'ready') return session;
  if (action.type === 'correct' && !mold && run.hold && session.rejectedPart !== run.hold.part) return session;
  if (action.type === 'collect' && !airStopped(run)) return session;
  return { ...session, run: applyAction(run, action) };
}

export function airStopped(run: EquipmentRun) {
  const observed = run.events.find(event => event.action === 'observe' && event.status === 'accepted');
  return run.phase === 'observed' && run.events.some(event => event.action === 'stop' && event.status === 'accepted' &&
    observed !== undefined && event.sequence > observed.sequence);
}
