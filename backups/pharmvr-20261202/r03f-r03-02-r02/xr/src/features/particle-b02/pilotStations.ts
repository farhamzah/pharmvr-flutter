import {useEffect,useRef,useSyncExternalStore} from 'react';
import type {Mode} from '../tablet-b03/trial';

let selectedMode:Mode='Explorer';
const modeEvent='pharmvr:pilot-mode';
export const getPilotMode=()=>selectedMode;
export function setPilotMode(mode:Mode){
 if(!['Explorer','Training','Practice','Assessment'].includes(mode)||selectedMode===mode)return;
 selectedMode=mode;window.dispatchEvent(new Event(modeEvent));
}
function subscribeMode(notify:()=>void){window.addEventListener(modeEvent,notify);return ()=>window.removeEventListener(modeEvent,notify);}
export function usePilotMode(assessmentOnly=false):Mode{
 const current=useSyncExternalStore(subscribeMode,getPilotMode,getPilotMode);
 return assessmentOnly?'Assessment':current;
}

export const pilotStations = {
  particle: ['hsg','cw','fbd','bt','hw','as'], tablet: ['lm','xl'], capsule: ['sa','aft'],
  coating: ['film','sugar'], engineering: ['wurster','spray'],
} as const;
export type PilotZone = keyof typeof pilotStations;
export type PilotDestination = { [Z in PilotZone]: { zone: Z; station: (typeof pilotStations)[Z][number] } }[PilotZone];
const eventName = 'pharmvr:pilot-station';
let pending: PilotDestination | null = null;
export function requestPilotStation(destination: PilotDestination) {
  const allowed: readonly string[] | undefined = pilotStations[destination.zone];
  if (!allowed?.includes(destination.station)) return false;
  pending = destination;
  window.dispatchEvent(new CustomEvent(eventName, { detail: destination }));
  return true;
}

export function usePilotStation<Z extends PilotZone>(zone: Z, enabled: boolean, open: (station: (typeof pilotStations)[Z][number]) => void) {
  const current = useRef(open);
  current.current = open;
  useEffect(() => {
    if (!enabled) return;
    const consume = (destination: PilotDestination | null) => {
      if (destination?.zone !== zone || !(pilotStations[zone] as readonly string[]).includes(destination.station)) return;
      if (pending === destination) pending = null;
      current.current(destination.station as (typeof pilotStations)[Z][number]);
    };
    const listener = (event: Event) => consume((event as CustomEvent<PilotDestination>).detail);
    window.addEventListener(eventName, listener);
    consume(pending);
    return () => window.removeEventListener(eventName, listener);
  }, [zone, enabled]);
}
