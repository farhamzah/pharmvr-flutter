import { create } from 'zustand';
import {qcInteractionAllowed} from './hostBoundary';
import { inInstrumentReach, instrumentById, type InstrumentId } from './instrumentCatalog';
import { newRecord, transition, type LearningMode, type Point, type QCAction, type QCRecord, type Scope, type RoomId } from './domain';
import { CLOSED_DOORS, DOORS, doorObstacle, roomAt, type DoorState } from './layout';

type QCComplexState = {
 focus: { id: InstrumentId; part: number | null; angle: number } | null;
 benchSteps: Partial<Record<InstrumentId, number>>;
 inspect: (id: InstrumentId) => void;
 adjustView: (command: number | 'turn' | 'whole') => void;
 useAccessory: (id: InstrumentId, expectedStep: number) => void;
 record: QCRecord; doors: DoorState; doorReady: DoorState; position: Point; room: RoomId;
 panel: RoomId | null; paused: boolean; audioEnabled: boolean; muted: boolean; gaze: boolean; cardboard: boolean; visualReady: boolean;
 travelRequest: Point | null; lookRequest: number | null; joystick: Point;
 dispatch: (action: QCAction) => void;
 begin: (mode: LearningMode, fixture: 'normal' | 'oos', scope: Scope) => void;
 setPose: (p: Point) => void; toggleDoor: (id: string) => void; setDoorReady: (id: string, ready: boolean) => void;
 openPanel: (room: RoomId | null) => void;
};
export const useQCComplexStore = create<QCComplexState>((set, get) => ({
 record: newRecord(), doors: { ...CLOSED_DOORS }, doorReady: { ...CLOSED_DOORS }, position: { x: -9, z: 11.5 }, room: 'factory', panel: null, paused: true,
 audioEnabled: false, muted: false, gaze: false, cardboard: false, visualReady: false, travelRequest: null, lookRequest: null, joystick: { x: 0, z: 0 },
 focus: null, benchSteps: {},
 begin: (mode, fixture, scope) => { if (!qcInteractionAllowed()) return; set({ record: newRecord(mode, fixture, scope), focus: null, benchSteps: {}, panel: null, paused: false }); },
 setPose: position => {
   const state = get();
   if (position.x === state.position.x && position.z === state.position.z) return;
   const room = roomAt(position);
   set(room !== state.room ? { position, room, panel: null, focus: null } : { position });
 },
 openPanel: panel => { const state = get(); if (panel && (!qcInteractionAllowed() || state.paused || panel !== state.room)) return; set({ panel, focus: null, joystick: { x: 0, z: 0 } }); },
 inspect: id => {
   const s = get(), item = instrumentById[id];
   if (!item || !qcInteractionAllowed() || s.paused || !inInstrumentReach(item, s.room, s.position)) return;
   set({ panel: s.room, focus: { id, part: null, angle: 0 }, joystick: { x: 0, z: 0 }, travelRequest: null });
 },
 adjustView: command => {
   const { focus, paused } = get();
   if (!focus || paused || !qcInteractionAllowed()) return;
   if (command === 'turn') set({ focus: { ...focus, angle: (focus.angle + 1) % 8 } });
   else if (command === 'whole') set({ focus: { ...focus, angle: 0, part: null } });
   else if (Number.isInteger(command) && command >= 0 && command < 3) set({ focus: { ...focus, angle: 0, part: command } });
 },
 useAccessory: (id, expectedStep) => {
   const s = get(), item = instrumentById[id], step = s.benchSteps[id] ?? 0;
   if (!qcInteractionAllowed() || s.paused || !s.record.registered || s.record.report || s.focus?.id !== id
       || item.room !== s.room || !item.exercise || step !== expectedStep || step >= item.exercise.steps.length) return;
   set({ benchSteps: { ...s.benchSteps, [id]: step + 1 } });
 },
 setDoorReady: (id, ready) => set(state => ({ doorReady: { ...state.doorReady, [id]: ready } })),
 toggleDoor: id => {
   const state = get(), door = DOORS.find(d => d.id === id); if (!door || !qcInteractionAllowed() || state.panel || state.paused) return;
   if (Math.hypot(state.position.x - door.x, state.position.z - door.z) > 3.5) { set({ record: { ...state.record, notice: 'Dekati pintu untuk membuka atau menutupnya.' } }); return; }
   if (!state.doors[id] && (id === 'microbiology' || id === 'stability') && !state.record.registered) { set({ record: { ...state.record, notice: 'Akses latihan terkendali: registrasi sampel diperlukan sebelum memasuki area mikrobiologi atau stabilitas.' } }); return; }
   const o = doorObstacle(id);
   if (state.doors[id] && state.position.x > o.x1 - .45 && state.position.x < o.x2 + .45 && state.position.z > o.z1 - .45 && state.position.z < o.z2 + .45) { set({ record: { ...state.record, notice: 'Menjauhlah dari ambang sebelum menutup pintu.' } }); return; }
   set({ doors: { ...state.doors, [id]: !state.doors[id] }, doorReady: { ...state.doorReady, [id]: false } });
 },
 dispatch: action => {
   const state = get();
   if (!qcInteractionAllowed() || state.paused) return;
   // LIMS fixtures remain isolated: never set global COMPLETED, scores, official steps or finish.
   set({record: transition(state.record, action, state.room)});
 },
}));
export function beginQCPreview(mode:'scenario'|'free') {
  if (!qcInteractionAllowed()) return;
  if (mode === 'scenario') {
    useQCComplexStore.getState().begin('training', 'oos', 'physical');
    return;
  }
  // The observation fixture starts after sample reception. It has no action history.
  const record = newRecord('practice', 'normal', 'complete');
  useQCComplexStore.setState({
    record: {...record, sealChecked: true, labelChecked: true, quantityChecked: true, custodyChecked: true,
      sampleReceived: true, registered: true, notice: 'Sampel demo sudah siap. Pilih ruang atau instrumen yang ingin Anda coba.'},
    panel: null, focus: null, benchSteps: {}, paused: false,
  });
}
/** Frontend-only draft port for Agent F. Production adapter must derive identity and rights server-side. */
export interface QCLimsPort {
 saveSyntheticDraft: (record: QCRecord) => Promise<{ id: string; persisted: boolean; requiresAuthorizedReview: true }>;
}
export const localLimsPort: QCLimsPort = { async saveSyntheticDraft(record) { return { id: record.sessionId, persisted: false, requiresAuthorizedReview: true }; } };
