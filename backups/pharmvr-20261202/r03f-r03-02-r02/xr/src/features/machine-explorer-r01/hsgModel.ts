export const HSG_PARTS = [
  'mixing_bowl', 'impeller', 'chopper', 'binder_inlet', 'discharge_valve',
  'motor', 'hmi', 'safety_interlock', 'lid_guard', 'load_sensor',
] as const;

export type HsgPartId = typeof HSG_PARTS[number];
export type HsgView = 'exterior' | 'cutaway' | 'transparent' | 'exploded' | 'flow';
export type MachinePosition = [number, number, number];

export const HSG_GROUP = 'PHVR-HSG-R01';
export const HSG_INSPECTION_LAYER = 11;
export const HSG_ORIENTATION = Math.PI / 2;

const partAnchors: Record<HsgPartId, MachinePosition> = {
  mixing_bowl: [0, 1.44, .46],
  impeller: [0, 1.24, .06],
  chopper: [.37, 1.43, -.10],
  binder_inlet: [-.38, 1.84, .13],
  discharge_valve: [-.71, 1.23, .12],
  motor: [0, .60, .13],
  hmi: [1.03, 1.54, .48],
  safety_interlock: [.61, 1.68, .41],
  lid_guard: [0, 1.81, .49],
  load_sensor: [.32, .96, .47],
};

export const HSG_EXPLODED: Record<HsgPartId, MachinePosition> = {
  mixing_bowl: [0, .06, -.29],
  impeller: [0, .22, .36],
  chopper: [.29, .08, .15],
  binder_inlet: [-.19, .56, .03],
  discharge_valve: [-.29, 0, .04],
  motor: [0, 0, .36],
  hmi: [.20, 0, .11],
  safety_interlock: [.20, .19, .19],
  lid_guard: [0, .43, 0],
  load_sensor: [.03, -.04, .34],
};

export function hsgFocusAnchor(part: HsgPartId | null, view: HsgView = 'exterior'): MachinePosition {
  if (!part) return [0, view === 'exploded' ? 1.35 : 1.14, 0];
  const anchor = partAnchors[part];
  if (view !== 'exploded') return [...anchor];
  return anchor.map((value, index) => value + HSG_EXPLODED[part][index]) as MachinePosition;
}

export function isHsgPartId(value: unknown): value is HsgPartId {
  return typeof value === 'string' && (HSG_PARTS as readonly string[]).includes(value);
}

export type HsgSetpoint = 'batch_load_kg' | 'impeller_rpm' | 'chopper_rpm' | 'binder_flow_ml_min' | 'wet_mass_time_s';
export type HsgSettings = Record<HsgSetpoint, number>;
type HsgPhase = 'idle' | 'blending' | 'dosing' | 'wet_massing' | 'ready' | 'discharged';
type HsgAlarm = 'lid_open' | 'locked' | 'out_of_range' | 'sequence' | 'no_binder_flow';

export type HsgState = {
  phase: HsgPhase;
  paused: boolean;
  guardClosed: boolean;
  settings: HsgSettings;
  alarm: HsgAlarm | null;
  blend_s: number;
  dose_s: number;
  wet_s: number;
  binder_added_ml: number;
};

export type HsgAction =
  | { type: 'configure'; channel: HsgSetpoint; value: number }
  | { type: 'guard'; closed: boolean }
  | { type: 'tick'; seconds: number }
  | { type: 'start' | 'dose' | 'pause' | 'resume' | 'stop' | 'discharge' | 'clear_alarm' | 'reset' };

// Control spans are for the synthetic model only. No OEM recipe, approved target or grade is represented.
export const HSG_SYNTHETIC_PROFILE = {
  batch_load_kg: { min: 1, max: 10, initial: 4, unit: 'kg' },
  impeller_rpm: { min: 50, max: 500, initial: 160, unit: 'rpm' },
  chopper_rpm: { min: 300, max: 3000, initial: 1200, unit: 'rpm' },
  binder_flow_ml_min: { min: 0, max: 480, initial: 160, unit: 'mL/min' },
  wet_mass_time_s: { min: 3, max: 35, initial: 8, unit: 's' },
} satisfies Record<HsgSetpoint, { min: number; max: number; initial: number; unit: string }>;

const initialSettings: HsgSettings = {
  batch_load_kg: HSG_SYNTHETIC_PROFILE.batch_load_kg.initial,
  impeller_rpm: HSG_SYNTHETIC_PROFILE.impeller_rpm.initial,
  chopper_rpm: HSG_SYNTHETIC_PROFILE.chopper_rpm.initial,
  binder_flow_ml_min: HSG_SYNTHETIC_PROFILE.binder_flow_ml_min.initial,
  wet_mass_time_s: HSG_SYNTHETIC_PROFILE.wet_mass_time_s.initial,
};

export function newHsgState(settings: HsgSettings = initialSettings): HsgState {
  return {
    phase: 'idle', paused: false, guardClosed: true, settings: { ...settings }, alarm: null,
    blend_s: 0, dose_s: 0, wet_s: 0, binder_added_ml: 0,
  };
}

const inProcess = (phase: HsgPhase) => phase === 'blending' || phase === 'dosing' || phase === 'wet_massing';
const clip = (value: number) => Math.min(1, Math.max(0, value));
const round = (value: number) => Math.round(value * 10) / 10;
const reject = (state: HsgState, alarm: HsgAlarm): HsgState => ({ ...state, alarm });

export function hsgCommand(state: HsgState, action: HsgAction): HsgState {
  switch (action.type) {
    case 'configure': {
      const limits = HSG_SYNTHETIC_PROFILE[action.channel];
      if (!limits || !Number.isFinite(action.value) || action.value < limits.min || action.value > limits.max)
        return reject(state, 'out_of_range');
      if (inProcess(state.phase) && action.channel === 'batch_load_kg') return reject(state, 'locked');
      return { ...state, alarm: null, settings: { ...state.settings, [action.channel]: action.value } };
    }
    case 'guard':
      return inProcess(state.phase)
        ? reject(state, 'locked')
        : { ...state, guardClosed: action.closed, alarm: null };
    case 'start':
      if (!state.guardClosed) return reject(state, 'lid_open');
      if (state.phase !== 'idle') return reject(state, 'sequence');
      return { ...state, phase: 'blending', paused: false, alarm: null };
    case 'dose':
      if (state.phase !== 'blending' || state.paused) return reject(state, 'sequence');
      if (!state.settings.binder_flow_ml_min) return reject(state, 'no_binder_flow');
      return { ...state, phase: 'dosing', alarm: null };
    case 'pause':
      return inProcess(state.phase) && !state.paused ? { ...state, paused: true } : state;
    case 'resume':
      return state.paused && state.guardClosed ? { ...state, paused: false } : state;
    case 'stop':
      return inProcess(state.phase)
        ? { ...newHsgState(state.settings), guardClosed: state.guardClosed }
        : state;
    case 'discharge':
      if (state.phase !== 'ready') return reject(state, inProcess(state.phase) ? 'locked' : 'sequence');
      if (!state.guardClosed) return reject(state, 'lid_open');
      return { ...state, phase: 'discharged', alarm: null };
    case 'clear_alarm':
      return { ...state, alarm: null };
    case 'reset':
      return inProcess(state.phase) ? reject(state, 'locked') : newHsgState(state.settings);
    case 'tick': {
      if (state.paused || !state.guardClosed || !inProcess(state.phase) || !Number.isFinite(action.seconds))
        return state;
      const dt = Math.min(1, Math.max(0, action.seconds));
      if (!dt) return state;
      if (state.phase === 'blending') return { ...state, blend_s: state.blend_s + dt };
      if (state.phase === 'dosing') {
        const remaining = Math.max(0, 8 - state.dose_s);
        const doseSeconds = Math.min(dt, remaining);
        return {
          ...state,
          dose_s: state.dose_s + doseSeconds,
          binder_added_ml: state.binder_added_ml + state.settings.binder_flow_ml_min * doseSeconds / 60,
          phase: dt >= remaining ? 'wet_massing' : 'dosing',
        };
      }
      const wetSeconds = Math.min(state.wet_s + dt, state.settings.wet_mass_time_s);
      return {
        ...state, wet_s: wetSeconds,
        phase: wetSeconds >= state.settings.wet_mass_time_s ? 'ready' : 'wet_massing',
      };
    }
  }
}

export function hsgResponse(state: HsgState) {
  const active = inProcess(state.phase) && !state.paused && state.guardClosed;
  const { settings } = state;
  const impeller = settings.impeller_rpm / HSG_SYNTHETIC_PROFILE.impeller_rpm.max;
  const chopper = settings.chopper_rpm / HSG_SYNTHETIC_PROFILE.chopper_rpm.max;
  const loading = settings.batch_load_kg / HSG_SYNTHETIC_PROFILE.batch_load_kg.max;
  const binderIndex = clip(state.binder_added_ml / (settings.batch_load_kg * 7));
  const work = clip(state.wet_s / HSG_SYNTHETIC_PROFILE.wet_mass_time_s.max);
  const clustering = clip(binderIndex * (.55 + work * .55) * (1.1 - .45 * chopper));
  const dosing = active && state.phase === 'dosing';
  return {
    validation: 'SYNTHETIC_UNVALIDATED' as const,
    active,
    dosing,
    guardLocked: inProcess(state.phase),
    dischargeOpen: state.phase === 'discharged',
    setpoints: settings,
    actual: {
      batch_load_kg: state.phase === 'discharged' ? 0 : settings.batch_load_kg,
      impeller_rpm: active ? settings.impeller_rpm : 0,
      chopper_rpm: active ? settings.chopper_rpm : 0,
      binder_flow_ml_min: dosing ? settings.binder_flow_ml_min : 0,
      binder_added_ml: round(state.binder_added_ml),
      wet_mass_time_s: round(state.wet_s),
      drive_load_nm: active ? round((.15 + .55 * loading + .3 * binderIndex) * (.5 + impeller) * 12) : 0,
    },
    visual: {
      loading,
      impeller,
      chopper,
      binderFlow: dosing ? settings.binder_flow_ml_min / HSG_SYNTHETIC_PROFILE.binder_flow_ml_min.max : 0,
      clustering,
      wetness: binderIndex,
      progress: clip(state.wet_s / Math.max(1, settings.wet_mass_time_s)),
    },
  };
}
