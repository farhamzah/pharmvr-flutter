import {PRESS_VISUAL} from '../props/goldenTurret';
import {TRAIN} from '../props/processTrainPaths';
export const AUDIO_ORIGINS = Object.freeze({
  ROOM_HVAC:[0,3.1,-1.5], PRESS_RUNNING:[-.65,.65,-1.08], PRESS_POWERED:[.457,1.16,.084],
  PRESS_ROTATION:[-.65,1.427,-1.08], PRESS_FEED:[-1.101,1.55,-1.3424],
  PRE_COMPRESSION:[-.65+Math.cos(PRESS_VISUAL.preAngle)*.68*.82,(1.74+.5)*.82,-1.08+Math.sin(PRESS_VISUAL.preAngle)*.68*.82],
  MAIN_COMPRESSION:[-.65+Math.cos(PRESS_VISUAL.mainAngle)*.68*.82,(1.74+.5)*.82,-1.08+Math.sin(PRESS_VISUAL.mainAngle)*.68*.82],
  TABLET_DISCHARGE:TRAIN.pressOutlet, VACUUM_TRANSFER:TRAIN.receiverCenter,
  DEDUSTER_RUNNING:[1.3,1.2,-1.02], DUST_EXTRACTION:[-2.02,1.15,-3.88],
  HMI_START:[.457,1.16,.084], HMI_STOP:[.457,1.16,.084], METAL_DETECTOR_REJECT:TRAIN.detectorEntry,
} satisfies Record<string,readonly number[]>);
export type AudioOrigin = keyof typeof AUDIO_ORIGINS;
export type TablettingAudioEvent='ROOM_HVAC'|'PRESS_POWERED'|'PRESS_RUNNING'|'PRESS_COMPRESSION'|'TABLET_DISCHARGE'|'VACUUM_TRANSFER'|'DEDUSTER_RUNNING'|'DUST_EXTRACTION'|'HMI_START'|'HMI_STOP'|'METAL_DETECTOR_REJECT';
/** Presentation only. No training state, official evidence or network sink. */
export const tablettingAudioBus = new EventTarget();
export function signalTablettingSound(event:TablettingAudioEvent){tablettingAudioBus.dispatchEvent(new CustomEvent('sound',{detail:event}));}
/** Playback controls only; never learner-domain actions. */
export function requestSimulationAudio(preview=false){tablettingAudioBus.dispatchEvent(new CustomEvent('request-playback',{detail:{preview}}));}
