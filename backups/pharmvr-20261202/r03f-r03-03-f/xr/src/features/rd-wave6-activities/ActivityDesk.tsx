import { Html } from '@react-three/drei';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {useLobbyInputMode} from '../../components/navigation/useLobbyInputMode';
import { wave6ActivitiesForRoom } from './catalog';

const desks: Record<string, [number, number, number]> = {
  design: [-6.9, 1.33, 1.01],
  pre: [6.8, 1.33, -.24],
  formulation: [-6.3, 1.33, -9.78],
  pilot: [-6.48, 1.33, -20.34],
  testing: [6.9, 1.33, -9.78],
};

export function ActivityDesk({ area, paused, onSelect }: {
  area: string;
  paused?: boolean;
  onSelect?: (id: string) => void;
}) {
  const placement = desks[area];
  const activity = wave6ActivitiesForRoom(area)[0];
  const mode=useLobbyInputMode();
  if (!placement || !activity || paused || !onSelect) return null;
  if(mode!=='desktop'&&mode!=='mobile')return <group position={[placement[0],placement[1]+.17,placement[2]+.34]}>
    <UnifiedInteractable id={'rd-practice-desk-'+area} label={activity.label} onSelect={()=>onSelect(activity.id)}>
      <CanvasSign text="Praktik R&D" width={.79} height={.18} bg="#164b58"/>
    </UnifiedInteractable>
  </group>;
  return <Html position={placement} center distanceFactor={3} zIndexRange={[4, 0]}>
    <button className="wave3-marker" type="button" aria-label={activity.label} onClick={() => onSelect(activity.id)}>Praktik R&amp;D</button>
  </Html>;
}
