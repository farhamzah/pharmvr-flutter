import {useEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {hygieneRelocationAllowed, hygieneWalkable, moveInHygiene, type PointXZ} from '../../components/hygiene/architecture/facilityLayout';
import {CardboardModeButton, CardboardPresentation, LocalControllerRays, XRTravelStop, useXRSnapTurn} from '../../components/xr/XRComfort';
import {QuestEnterVRButton} from '../../components/xr/XRSessionEntry';
import GazeReticle from '../../components/ui/GazeReticle';
import PremiumTouchTarget from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useAppStore} from '../../stores/useAppStore';
import {ENTRY_ANCHORS as A, ENTRY_ROOM as R, ORDER, seated, type EntryState} from './entryModel';

export const HYGIENE_TRAVEL_STOPS: readonly (readonly [number, number])[] = [
  [.68, 4.6], [-1.8, 3.4], [-1.85, 1.64],
  [A.cleanFeet.x, A.cleanFeet.z], [.6, -.4], [-1.78, -1.45], [-1.7, -3.57], [.35, -4.65],
];
const stoodUp = ORDER.indexOf('stand') + 1;

/** The one bench crossing is an explicit travel selection after the existing footwear/stand steps. */
export function mayRelocateHygieneEntry(from: PointXZ, to: PointXZ, state: EntryState, blocked: boolean) {
  if (blocked || seated(state) || !Number.isFinite(from.x) || !Number.isFinite(from.z) || !hygieneWalkable(to.x, to.z)) return false;
  const benchTransfer = state.index === stoodUp && from.z > R.benchZ
    && Math.hypot(from.x - A.dirtyFeet.x, from.z - A.dirtyFeet.z) <= .77
    && Math.hypot(to.x - A.cleanFeet.x, to.z - A.cleanFeet.z) < .001;
  if (benchTransfer) return true;
  if ((from.z > R.benchZ) !== (to.z > R.benchZ) || (to.z < R.benchZ && state.index < stoodUp)) return false;
  const safe = moveInHygiene(from, to);
  return Math.hypot(safe.x - to.x, safe.z - to.z) < .001;
}

export function HygieneEntryXRButtons() {
  return <div className="he-r02-xr" data-lobby-ui><QuestEnterVRButton premium/><CardboardModeButton/></div>;
}

/** Reuse Premium's session entry, rays, dwell and validated floor stops with the Hygiene policy. */
export function HygieneEntryXR({isBlocked,shared=false}: {isBlocked: () => boolean;shared?:boolean}) {
  const {camera} = useThree(), {isPresenting} = useXR();
  const platform = useAppStore(state => state.platform), head = useMemo(() => new THREE.Vector3(), []);
  useXRSnapTurn(isBlocked());
  useEffect(() => {
    useAppStore.setState({isVRActive: isPresenting});
    return () => {useAppStore.setState({isVRActive: false});};
  }, [isPresenting]);
  const permitted = (x: number, z: number) => {
    if ((!isPresenting && platform !== 'cardboard') || isBlocked()) return false;
    camera.getWorldPosition(head);
    return hygieneRelocationAllowed(head, {x, z});
  };
  const travel = (x: number, z: number) => {
    if (permitted(x, z)) useAppStore.setState({teleportTarget: [x, R.eye, z], teleportFacingDirection: null});
  };
  const benchReady = () => {
    camera.getWorldPosition(head);
    return head.z > R.benchZ && permitted(A.cleanFeet.x, A.cleanFeet.z);
  };
  return <>{!shared&&<><LocalControllerRays/><GazeReticle/><CardboardPresentation/></>}
    {(isPresenting || platform === 'cardboard') && <PremiumTouchTarget id={'hygiene-travel-' + A.cleanFeet.x + ':' + A.cleanFeet.z}
      label="Berdiri di sisi bersih" canActivate={benchReady} onSelect={() => {if (benchReady()) travel(A.cleanFeet.x, A.cleanFeet.z);}}>
      <group position={[A.cleanFeet.x, 1.12, R.benchZ + .26]}>
        <CanvasSign text="BERDIRI DI SISI BERSIH" sub="Setelah pergantian alas kaki" width={.92} height={.28} bg="#164b60"/>
      </group>
    </PremiumTouchTarget>}
    {HYGIENE_TRAVEL_STOPS.filter(([x, z]) => x !== A.cleanFeet.x || z !== A.cleanFeet.z).map(([x, z]) => <XRTravelStop key={x + ':' + z} id={'hygiene-travel-' + x + ':' + z}
      at={[x, z]} label={x === A.cleanFeet.x && z === A.cleanFeet.z ? 'Berdiri di sisi bersih' : 'Teleport'}
      canActivate={() => permitted(x, z)} activate={() => travel(x, z)}/>)}</>;
}
