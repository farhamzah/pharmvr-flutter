import ConnectionDoor from './ConnectionDoor';
import {rdEntryZ} from './rdConnection';
import {FacilityArchitecture} from './FacilityArchitecture';

export default function ConnectionShell({phase,canActivate,onActivate,door=true}:{phase:()=>number;canActivate:()=>boolean;onActivate:()=>void;door?:boolean}){
 return <group name="RD-Reception-Connection-3D">
  <FacilityArchitecture/>
  {door&&<group position={[0,0,rdEntryZ]}><ConnectionDoor id="rd-connection-door" phase={phase} canActivate={canActivate} onActivate={onActivate}/></group>}
 </group>;
}
