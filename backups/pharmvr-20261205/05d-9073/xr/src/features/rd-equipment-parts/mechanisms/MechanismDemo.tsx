import {useLayoutEffect,useState} from 'react';
import {Html} from '@react-three/drei';
import {SceneSpatialPanel,type SpatialAction} from '../../../components/scene-ui/SceneSpatialPanel';
import {useSceneInputScope} from '../../../components/scene-ui/sceneInputScope';
import {useLobbyDialogFocus} from '../../../components/lobby/prototype/LobbyControlHelp';
import {placeBesideEquipment} from '../../rd-universal-entry/panelPlacement';
import type {EquipmentLesson} from '../types';
import {boardName,MechanismBoard} from './MechanismBoard';
import {isWorkflow,type DemoLesson} from './lessons';
import '../../tablet-b03/pressProcess.css';
import './mechanism.css';

type Props={
  entry:EquipmentLesson;lesson:DemoLesson;spatial:boolean;allowed:()=>boolean;
  back:()=>void;room:()=>void;showPart:(id:string)=>void;
};
function ModalFocus({compact}:{compact:boolean}){
  useLobbyDialogFocus(true,'[data-equipment-mechanism]');
  useLayoutEffect(()=>{document.querySelector<HTMLElement>(compact?'[data-demo-action="compact"]':'#eq-demo-title')?.focus({preventScroll:true});},[compact]);
  return null;
}
export function MechanismDemo({entry,lesson,spatial,allowed,back,room,showPart}:Props){
  const [step,setStep]=useState(0),[playing,setPlaying]=useState(true),[compact,setCompact]=useState(false);
  const id='rd-mechanism-'+entry.area+'-'+entry.key;
  useSceneInputScope(!spatial,id,true,id,1200);
  const [partId,title,explanation]=lesson.stages[step],part=entry.parts.find(p=>p.id===partId)!;
  const workflow=isWorkflow(lesson.visual),note=workflow?'Contoh alur kerja':'Ilustrasi prinsip kerja';
  const button=(id:string,label:string,handle:()=>void,disabled=false):SpatialAction=>({id,label,disabled,run:()=>{if(allowed()&&!disabled)handle();}});
  const controls=[
    button('prev','Tahap sebelumnya',()=>setStep(step-1),step===0),button('next','Tahap berikutnya',()=>setStep(step+1),step===2),
    button('play',playing?'Jeda gerak':'Lanjutkan gerak',()=>setPlaying(!playing)),
    button('part','Lihat bagian pada alat',()=>showPart(partId)),
  ];
  const footer=[button('compact',compact?'Buka panel':'Ringkas panel',()=>setCompact(!compact)),button('back','Kembali ke alat',back),button('room','Kembali ke ruangan',room)];
  const renderButton=(a:SpatialAction)=><button key={a.id} type="button" data-demo-action={a.id} onClick={a.run} disabled={a.disabled}>{a.label}</button>;
  return <><MechanismBoard id={entry.key} visual={lesson.visual} stage={step} spatial={spatial} playing={playing} allowed={allowed}/>
    {spatial?<SceneSpatialPanel id={id} modal={!compact} beside={!compact} holdAnchor title={title} text={['Tahap '+(step+1)+' dari 3. '+note+'.',explanation,part.name+' · '+part.alias].join(' ')}
      actions={[...controls,...footer].map(a=>a.id==='next'||a.id==='prev'?{...a,id:'stage-'+a.id}:a)} pageResetKey={String(step)}
      placeBeside={(panel,eye,scene,fit,initial)=>placeBesideEquipment(boardName,panel,eye,scene,fit,initial)} launcher={{label:'Buka panel',open:()=>setCompact(false),controls:footer.slice(1)}}/>:
      <Html wrapperClass="rd-host-overlay press-entry-layer" onOcclude={()=>{}} style={{inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
        <section className="press-process-panel eq-demo" data-equipment-mechanism="" data-area={entry.area} data-key={entry.key} data-step={step+1} data-playing={playing} data-compact={compact}
          role="dialog" aria-modal="true" aria-label={entry.name+' · '+note} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}
          onKeyDown={e=>{if(e.key==='Escape'&&allowed()){e.preventDefault();e.stopPropagation();back();}}}>
          <div className="press-process-scroll" hidden={compact}>
            <small>{entry.name} · Tahap {step+1} dari 3</small>
            <div aria-live="polite"><h2 tabIndex={-1} id="eq-demo-title" data-demo-step-title="">{title}</h2><p>{explanation}</p></div>
            <p className="press-process-note">{note} · {part.name} ({part.alias})</p>
            <div className="press-process-tools">{controls.map(renderButton)}</div>
          </div><footer>{footer.map(renderButton)}</footer><ModalFocus compact={compact}/>
        </section>
      </Html>}
  </>;
}
