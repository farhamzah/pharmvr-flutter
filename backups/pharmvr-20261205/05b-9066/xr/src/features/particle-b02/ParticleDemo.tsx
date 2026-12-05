import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useFrame} from '@react-three/fiber';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {useSceneInputScope} from '../../components/scene-ui/sceneInputScope';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {placeBesideEquipment} from '../rd-universal-entry/panelPlacement';
import {speakVira,stopVira} from '../vira/ViraSpeechService';
import {ParticleStudio,type ParticleStation,type ParticleStep,type ParticleSample} from './ParticleStudio';
import {lessons} from './particleDemoLessons';
import type {Material,Transfer} from './experiment';
import '../tablet-b03/pressProcess.css';
import './particleDemo.css';

const sequence:ParticleStep[]=['overview','input','mechanism','transform','discharge','result'];
const digits=new Intl.NumberFormat('id-ID',{maximumFractionDigits:2});
const grams=(value:number)=>digits.format(value)+' g';

type Props={
  station:ParticleStation;spatial:boolean;allowed:()=>boolean;back:()=>void;room:()=>void;
  recorded?:{transfer:Transfer;material:Material};
};

function DialogFocus({compact}:{compact:boolean}){
  useLobbyDialogFocus(true,'[data-particle-demo]');
  useLayoutEffect(()=>{
    document.querySelector<HTMLElement>(compact?'[data-particle-demo-action="fold"]':'#particle-demo-title')?.focus({preventScroll:true});
  },[compact]);
  return null;
}

export function ParticleDemo({station,spatial,allowed,back,room,recorded}:Props){
  const lesson=lessons[station]!;
  const [step,setStep]=useState<ParticleStep>(recorded?'result':'overview');
  const [playing,setPlaying]=useState(true),[slow,setSlow]=useState(false);
  const [cutaway,setCutaway]=useState(true),[close,setClose]=useState(false);
  const [compact,setCompact]=useState(false),[why,setWhy]=useState(false);
  const [sample,setSample]=useState<ParticleSample>(station==='fbd'?'partial':'default');
  const phase=useRef(0);
  const modelSample=recorded&&station==='fbd'?(recorded.transfer.condition==='granul endpoint lokal'?'endpoint':'partial'):sample;
  const moving=!recorded&&step!=='result'&&playing;
  const node='particle-demo-'+station;
  useSceneInputScope(!spatial,node,true,node,1200);
  useEffect(()=>()=>stopVira(),[]);
  useFrame((_,dt)=>{if(moving&&allowed())phase.current=(phase.current+Math.min(.1,dt)*(slow?.35:1)/(step==='overview'?16:6))%1;});
  const stage=(s:ParticleStep)=>{stopVira();phase.current=0;setStep(s);setWhy(false);};
  const [title,observation,explanation]=lesson.stages[step];
  const selectedSample=lesson.samples?.[modelSample];
  const t=recorded?.transfer,m=recorded?.material;
  const body:string[]=t&&m?[
    t.condition+' · '+grams(t.output)+'.',
    'Lot '+t.lot+' · transfer '+t.id+' · '+t.source+' → '+t.child+'.',
    'Neraca massa (g) '+t.input+' + '+t.added+' − '+t.loss+' − '+t.evaporation+' = '+t.output+'.',
    ...(station==='fbd'?['Air teruapkan yang dimasukkan operator '+grams(t.evaporation)+'. Air tersisa menurut neraca '+grams(m.water)+' ('+digits.format(100*m.water/m.grams)+'% basis basah).']:[]),
    ...(t.fractions?.map((mass,i)=>['Ayakan atas','Ayakan bawah','Pan'][i]+' · '+grams(mass)+' ('+digits.format(100*mass/t.input)+'% dari umpan).')??[])
  ]:[observation,...(step==='result'&&selectedSample?[selectedSample[1]]:[]),...(why?[explanation]:[])];
  const note=t?'Objek mewakili sebagian bahan pada hasil yang ditampung.':'Peraga kualitatif. Potongan virtual hanya mengubah tampilan.';
  const actions:SpatialAction[]=[];
  const add=(id:string,label:string,fn:()=>void,disabled=false)=>actions.push({id,label,disabled,run:()=>{if(allowed()&&!disabled)fn();}});
  if(!recorded){
    const index=sequence.indexOf(step);
    add('previous','Sebelumnya',()=>stage(sequence[index-1]),index===0);
    add('next','Berikutnya',()=>stage(sequence[index+1]),index===sequence.length-1);
    if(step!=='overview')add('overview','Keseluruhan proses',()=>stage('overview'));
    if(step!=='result')add('result','Bandingkan hasil',()=>stage('result'));
    if(step==='result'){
      for(const [key,example] of Object.entries(lesson.samples??{}))add('sample-'+key,example[0],()=>setSample(key as ParticleSample));
    }else{
      add('play',playing?'Jeda gerak':'Lanjutkan gerak',()=>setPlaying(!playing));
      add('slow',slow?'Kecepatan biasa':'Gerak lambat',()=>setSlow(!slow));
      add('cutaway',cutaway?'Lihat alat utuh':'Potongan virtual',()=>setCutaway(!cutaway));
    }
    add('why',why?'Tutup penjelasan Vira':'Penjelasan Vira',()=>{if(why)stopVira();else speakVira(explanation);setWhy(!why);});
  }
  add('close',close?'Lihat keseluruhan':'Tampilan dekat',()=>setClose(!close));
  const controls=actions.length;
  add('fold',compact?'Buka panel':'Ringkas panel',()=>setCompact(!compact));
  add('back',recorded?'Kembali ke hasil':'Kembali ke mesin',back);
  add('room','Kembali ke ruangan',room);
  const button=(a:SpatialAction)=><button type="button" key={a.id} disabled={a.disabled} data-particle-demo-action={a.id}
    aria-pressed={a.id==='slow'?slow:a.id==='cutaway'?cutaway:a.id==='close'?close:a.id==='why'?why:a.id.startsWith('sample-')?a.id==='sample-'+modelSample:undefined}
    onClick={a.run}>{a.label}</button>;
  const heading=t?'Hasil penampungan':title;
  return <>
    <ParticleStudio station={station} step={step} phase={phase} cutaway={cutaway} spatial={spatial} close={close} recorded={Boolean(recorded)} sample={modelSample} fractions={t?.fractions}/>
    {spatial?<SceneSpatialPanel id={node} title={heading} text={[lesson.name,...body,note].join(' ')} actions={actions.map(a=>a.id==='next'?{...a,id:'stage-next',label:'Tahap berikutnya'}:a.id==='previous'?{...a,id:'stage-previous',label:'Tahap sebelumnya'}:a)} modal={!compact} beside={!compact} holdAnchor
      pageResetKey={step+'-'+modelSample+'-'+why} placeBeside={(panel,eye,scene,fit,initial)=>placeBesideEquipment('ParticleDemo.Spatial',panel,eye,scene,fit,initial)}
      launcher={{label:'Buka panel',open:()=>setCompact(false),controls:actions.slice(-2)}}/>:
    <Html wrapperClass="rd-host-overlay press-entry-layer" onOcclude={()=>{}} style={{inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
      <section className="press-process-panel" data-particle-demo={station} data-view={step} data-mode={recorded?'result':'demo'}
        data-playing={moving} data-slow={slow} data-cutaway={cutaway} data-close={close} data-compact={compact} data-sample={modelSample} data-result-id={t?.id} data-child-id={t?.child}
        role="dialog" aria-modal="true" aria-label={compact?heading:undefined} aria-labelledby={compact?undefined:'particle-demo-title'}
        onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}
        onKeyDown={e=>{if(e.key==='Escape'&&allowed()){e.preventDefault();e.stopPropagation();back();}}}>
        <div className="press-process-scroll" hidden={compact}>
          <small>{lesson.name} · {t?'Hasil transaksi':'Demonstrasi mekanisme'}</small><h2 id="particle-demo-title" tabIndex={-1}>{heading}</h2>
          <div aria-live="polite">{body.map(text=><p key={text}>{text}</p>)}</div><p className="press-process-note">{note}</p>
          <div className="press-process-tools">{actions.slice(0,controls).map(button)}</div>
        </div><footer>{actions.slice(controls).map(button)}</footer><DialogFocus compact={compact}/>
      </section></Html>}
  </>;
}
