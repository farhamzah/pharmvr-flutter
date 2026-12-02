import {useRouteCue} from './GuideMap';
import {useRd} from '../rd-complex-r01/store';

// Ground marker uses the first walkable leg. It never requests a movement or a change of view.
export function TrailMarker(){
  const q=useRd(),cue=useRouteCue();
  if(!cue||q.panel||q.hudOpen||q.paused||cue.route.near||!cue.route.path[1])return null;
  const next=cue.route.path[1],dx=next.x-q.pose.x,dz=next.z-q.pose.z;
  const length=Math.hypot(dx,dz),ratio=Math.min(1,2.2/Math.max(length,.01));
  const x=q.pose.x+dx*ratio,z=q.pose.z+dz*ratio;
  const yaw=Math.atan2(cue.route.aim.x-q.pose.x,cue.route.aim.z-q.pose.z);
  return <group position={[x,.045,z]} rotation={[0,yaw,0]} name="RD.WalkingDirection">
    {[-1,1].map(side=><mesh key={side} position={[side*.095,0,-.12]} rotation={[0,-side*.58,0]}>
      <boxGeometry args={[.085,.015,.39]}/><meshBasicMaterial color="#20869a"/>
    </mesh>)}
  </group>;
}
