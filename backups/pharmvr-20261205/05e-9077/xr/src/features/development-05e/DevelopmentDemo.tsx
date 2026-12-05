import {useCallback,useMemo,useState} from 'react';
import {ProcessPresentation} from '../mechanism-05c/ProcessDemo';
import {developmentUnit} from './lessons';
import type {DevelopmentRecord} from './types';
import {placeBesideSpecimen} from '../rd-universal-entry/placeBesideSpecimen';
import './development.css';

const placeDevelopmentPanel=placeBesideSpecimen('Development05E.Spatial');
type Props={area:string;entry:string;spatial:boolean;allowed?:()=>boolean;back:()=>void;room:()=>void;recorded?:DevelopmentRecord};
export function DevelopmentDemo(props:Props){
  const unit=developmentUnit(props.area,props.entry);
  if(!unit)return null;
  return <DevelopmentPresentation key={props.area+'/'+props.entry} {...props} unit={unit}/>;
}
function DevelopmentPresentation({unit,entry,area,recorded,...props}:Props & {unit:NonNullable<ReturnType<typeof developmentUnit>>}){
  const [index,setIndex]=useState(entry==='ovula'?1:0);
  const variants=unit.variants;
  const makeMotion=useCallback(()=>unit.motion(index,entry),[unit,index,entry]);
  const teaching=useMemo(()=>{
    if(recorded)return undefined;
    const d=unit.data(index,entry);
    return {rows:[{label:'Asal contoh',value:d.source},...d.rows],content:
      <section className="measurement-example" data-development-example={entry}>
        <h3>Contoh pembelajaran{variants?.[index]?' · '+variants[index]:''}</h3>
        <p>{d.source}</p>{d.figure}
        <dl className="process-05c-readings">{d.rows.map((r,i)=><div key={i}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>
      </section>};
  },[entry,index,unit,recorded,variants]);
  const form=!recorded&&variants&&variants.length>1?{label:variants[index]+' · ganti contoh',next:()=>setIndex(i=>(i+1)%variants.length)}:undefined;
  return <ProcessPresentation {...props} development station={entry} lesson={unit.lesson} createMotion={makeMotion} recorded={recorded}
    measurement={{workflow:unit.workflow,form,dataset:teaching,recordChart:recorded?.figure,placePanel:placeDevelopmentPanel}}/>;
}
