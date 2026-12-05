import {useState,type ReactNode} from 'react';
import type {SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {getPilotMode} from '../particle-b02/pilotStations';
import {DevelopmentDemo} from './DevelopmentDemo';

type Props={area:string;entry:string;owner:string;spatial:boolean;training:boolean;room:()=>void;children:(actions:SpatialAction[])=>ReactNode};
export function DevelopmentGuide({area,entry,owner,spatial,training,room,children}:Props){
  const [opened,show]=useState(false);
  const allowed=()=>{const s=useRd.getState();return training&&rdCanInput()&&s.panel===owner&&!s.paused&&!s.hudOpen&&getPilotMode()!=='Assessment';};
  if(opened&&allowed())return <DevelopmentDemo area={area} entry={entry} spatial={spatial} allowed={allowed} back={()=>show(false)} room={room}/>;
  const action:SpatialAction={id:'mechanism',label:'Demonstrasi kegiatan',run:()=>{if(allowed())show(true);}};
  return <>{children(training&&getPilotMode()!=='Assessment'?[action]:[])}</>;
}
