import {useLayoutEffect} from 'react';
import {WetBayHsgIdle} from '../machine-explorer-r01/HsgMachine';
import {DevelopmentDryer} from '../rd-wave7-machines/DevelopmentDryer';
import {useWetBayOptional} from '../rd-wet-bay/WetBayContext';
import {bowlPosition,pilotEquipment} from './wetBayPlan';
import {useRd} from './store';

export default function WetBayFloorModels({showHsg,showFbd}:{showHsg:boolean;showFbd:boolean}){
  const run=useWetBayOptional()?.batch?.run;
  const paused=useRd(state=>state.paused||state.hudOpen);
  useLayoutEffect(()=>{
    bowlPosition.withdrawn=run?.guardClosed===false;
    return ()=>{bowlPosition.withdrawn=false;};
  },[run?.guardClosed]);
  return <>
    {showHsg&&<WetBayHsgIdle position={[pilotEquipment.hsg.x,0,pilotEquipment.hsg.z]}/>}
    {showFbd&&<group position={[pilotEquipment.fbd.x,0,pilotEquipment.fbd.z]}><DevelopmentDryer run={run} paused={paused}/></group>}
  </>;
}
