import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useFrame} from '@react-three/fiber';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {useSceneInputScope} from '../../components/scene-ui/sceneInputScope';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {placeBesideEquipment} from '../rd-universal-entry/panelPlacement';
import {getPilotMode} from '../particle-b02/pilotStations';
import {speakVira,stopVira} from '../vira/ViraSpeechService';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {processLessons} from './lessons';
import {ProcessStudio} from './ProcessStudio';
import type {Example,RecordedMaterial,StationId} from './types';
import '../tablet-b03/pressProcess.css';
import './process.css';

type Props={station:StationId;spatial:boolean;allowed?:()=>boolean;back:()=>void;room:()=>void;recorded?:RecordedMaterial};
function DialogFocus({folded}:{folded:boolean}){
  useLobbyDialogFocus(true,'[data-process-05c]');
  useLayoutEffect(()=>{
    document.querySelector<HTMLElement>(folded?'[data-05c-action="fold"]':'#process-05c-title')?.focus({preventScroll:true});
  },[folded]);
  return null;
}
export function ProcessDemo({station,spatial,allowed,back,room,recorded}:Props){
  const lesson=processLessons[station];
  const [index,setIndex]=useState(0),[playing,play]=useState(true),[slow,setSlow]=useState(false);
  const [cutaway,cut]=useState(true),[close,zoom]=useState(false),[example,compare]=useState<Example>('normal');
  const [compact,fold]=useState(false),[why,explain]=useState(false),[recordPage,paginate]=useState(0);
  const phase=useRef(0),stage=recorded?lesson.stages[lesson.stages.length-1]:lesson.stages[index];
  const result=stage.id==='result',moving=playing&&!recorded&&!result;
  const node='process-05c-'+station,mode=recorded?'recorded':'demo';
  const available=()=>rdCanInput()&&!useRd.getState().paused&&!useRd.getState().hudOpen&&getPilotMode()!=='Assessment'&&(!allowed||allowed());
  useSceneInputScope(!spatial,node,true,node,1200);
  useEffect(()=>()=>stopVira(),[]);
  useFrame((_,dt)=>{if(moving&&available())phase.current=(phase.current+Math.min(dt,.10)*(slow?.35:1)/(stage.id==='overview'?13:5.5))%1;});
  function navigate(next:number){
    if(next<0||next>=lesson.stages.length)return;
    stopVira();phase.current=0;setIndex(next);explain(false);
  }
  const title=recorded?recorded.label:stage.title;
  const text=recorded?[recorded.id+' · '+recorded.source]:[stage.observe,...(result?[lesson[example]]:[]),...(why?[stage.why]:[])];
  const recordRows=recorded?.rows??[],pages=Math.max(1,Math.ceil(recordRows.length/3));
  const note=recorded?'Pembacaan dari catatan yang dipilih. Bentuk dan jumlah ikon merupakan ilustrasi.':lesson.modelNote;
  const actions:SpatialAction[]=[];
  const add=(id:string,label:string,fn:()=>void,disabled=false)=>actions.push({id,label,disabled,run:()=>{if(!disabled&&available())fn();}});
  if(!recorded){
    add('previous','Tahap sebelumnya',()=>navigate(index-1),index===0);
    add('next','Tahap berikutnya',()=>navigate(index+1),index===lesson.stages.length-1);
    if(index>0)add('overview','Lihat keseluruhan proses',()=>navigate(0));
    if(!result)add('result','Bandingkan hasil',()=>navigate(lesson.stages.length-1));
    if(result){add('example-normal','Contoh kondisi normal',()=>compare('normal'));add('example-deviation','Contoh penyimpangan',()=>compare('deviation'));}
    else{
      add('play',playing?'Jeda gerak':'Lanjutkan gerak',()=>play(!playing));
      add('slow',slow?'Kecepatan biasa':'Gerak lambat',()=>setSlow(!slow));
      add('cutaway',cutaway?'Lihat alat utuh':'Potongan virtual',()=>cut(!cutaway));
    }
    add('why',why?'Tutup penjelasan Vira':'Penjelasan Vira',()=>{if(why)stopVira();else speakVira(stage.why);explain(!why);});
  }else if(spatial&&pages>1){
    add('read-prev','Pembacaan sebelumnya',()=>paginate(recordPage-1),recordPage===0);
    add('read-next','Pembacaan berikutnya',()=>paginate(recordPage+1),recordPage===pages-1);
  }
  if(!recorded||recorded.groups.some(g=>g.quantity>0))add('close',close?'Lihat keseluruhan':'Tampilan dekat',()=>zoom(!close));
  const bodyActions=actions.length;
  add('fold',compact?'Buka panel':'Ringkas panel',()=>fold(!compact));
  add('back',recorded?'Kembali ke hasil':'Kembali ke alat',back);
  add('room','Kembali ke ruangan',room);
  const pressed=(id:string)=>id==='slow'?slow:id==='play'?!playing:id==='cutaway'?cutaway:id==='close'?close:id==='why'?why:id.startsWith('example-')?id==='example-'+example:undefined;
  const button=(a:SpatialAction)=><button type="button" key={a.id} disabled={a.disabled} data-05c-action={a.id} aria-pressed={pressed(a.id)} onClick={a.run}>{a.label}</button>;
  const spatialRows=recordRows.slice(recordPage*3,(recordPage+1)*3).map(r=>r.label+' '+r.value);
  return <><ProcessStudio station={station} stage={stage.id} phase={phase} example={example} cutaway={cutaway} close={close} spatial={spatial} recorded={recorded}/>
    {spatial?<SceneSpatialPanel id={node} title={title} text={[...text,...spatialRows,note].join(' ')}
      actions={actions.map(a=>a.id==='next'||a.id==='previous'?{...a,id:'stage-'+a.id}:a)}
      modal={!compact} beside={!compact} holdAnchor pageResetKey={stage.id+'-'+example+'-'+recordPage}
      placeBeside={(panel,eye,scene,fit,initial)=>placeBesideEquipment('Process05C.Spatial',panel,eye,scene,fit,initial)}
      launcher={{label:'Buka panel',open:()=>fold(false),controls:actions.slice(-2)}}/>:
    <Html wrapperClass="rd-host-overlay press-entry-layer" onOcclude={()=>{}} style={{inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
      <section className="press-process-panel" data-process-05c={station} data-stage={stage.id} data-mode={mode}
        data-playing={moving} data-slow={slow} data-cutaway={cutaway} data-close={close} data-compact={compact} data-example={example} data-record-id={recorded?.id}
        role="dialog" aria-modal="true" aria-label={lesson.name+' · '+title}
        onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}
        onKeyDown={e=>{if(e.key==='Escape'&&available()){e.preventDefault();e.stopPropagation();back();}}}>
        <div className="press-process-scroll" hidden={compact}><small>{lesson.name} · {recorded?'Hasil tercatat':(index+1)+' / '+lesson.stages.length}</small>
          <h2 tabIndex={-1} id="process-05c-title">{title}</h2><div aria-live="polite">{text.map(line=><p key={line}>{line}</p>)}</div>
          {recorded&&<dl className="process-05c-readings">{recordRows.map((r,i)=><div key={i}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>}
          <p className="press-process-note">{note}</p><div className="press-process-tools">{actions.slice(0,bodyActions).map(button)}</div>
        </div><footer>{actions.slice(bodyActions).map(button)}</footer><DialogFocus folded={compact}/>
      </section></Html>}
  </>;
}
