import {useState,useEffect,useRef} from 'react';
import {Html} from '@react-three/drei';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {useAppStore} from '../../stores/useAppStore';
import {usePilotMode} from '../particle-b02/pilotStations';
import {foundationActivities} from '../rd-wave6-activities/foundationActivities';
import {rdCanInput,useRd} from './store';
import './precision.css';

const operations=foundationActivities['S01-FORM'].operations;
const tareObservation=operations.find(op=>op.id==='tare')?.observe;
const holder=typeof tareObservation==='object'?Number(tareObservation['Massa tara (g)']):NaN;
const quantity=operations.find(op=>op.id==='weigh')?.input;
const range=quantity?.kind==='quantity'?quantity:null;
const rounded=(n:number)=>Math.round(n*10)/10;
const pretty=(n:number)=>n.toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1})+' g';

export function PrecisionWorkbench(){
  const [bowl,setBowl]=useState(false),[filled,setFilled]=useState(false),[offset,setOffset]=useState(0);
  const [gross,setGross]=useState(range?rounded((range.min+range.max)/2):0);
  const open=useRd(s=>s.panel==='precision-balance'),paused=useRd(s=>s.paused||s.hudOpen);
  const mode=usePilotMode(),spatial=useAppStore(s=>s.platform==='cardboard'||s.isVRActive);
  const weighing=Number.isFinite(holder)&&range!==null;
  const reading=rounded((filled?gross:bowl?holder:0)-offset);
  const press=()=>{const s=useRd.getState();if(weighing&&mode!=='Assessment'&&rdCanInput()&&s.releaseLearning&&s.area==='pilot'&&!s.panel&&!s.paused&&!s.hudOpen)s.open('precision-balance');};
  const close=()=>useRd.getState().open(null);
  const ref=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!open||spatial)return;
    const prior=document.activeElement instanceof HTMLElement?document.activeElement:null;
    ref.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus();
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'&&ref.current){
      const nodes=Array.from(ref.current.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled)'));
      if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1)?.focus();}
      else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0]?.focus();}
    }};
    window.addEventListener('keydown',key);return()=>{window.removeEventListener('keydown',key);if(prior?.isConnected)prior.focus();};
  },[open,spatial]);
  const add=(delta:number)=>{if(range&&!filled)setGross(g=>Math.min(range.max,Math.max(range.min,rounded(g+delta))));};
  const items:SpatialAction[]=[
    {id:'vessel',label:'Pasang wadah',disabled:paused||bowl,run:()=>setBowl(true)},
    {id:'tare',label:'Tara wadah',disabled:paused||!bowl||filled,run:()=>setOffset(holder)},
    {id:'fill',label:'Tuang bagian sampel',disabled:paused||!bowl||filled,run:()=>setFilled(true)},
    {id:'lift',label:'Angkat wadah',disabled:paused||!bowl,run:()=>{setFilled(false);setBowl(false);}},
    {id:'zero',label:'Nolkan pan kosong',disabled:paused||bowl,run:()=>setOffset(0)},
  ];
  return <>
    <group name="E.precision"><Target id="r02-precision-pan" label="Neraca presisi preparasi" canActivate={()=>rdCanInput()&&weighing&&mode!=='Assessment'&&!useRd.getState().panel&&!useRd.getState().hudOpen} onSelect={press}>
      <mesh name="Part.pan" position={[-7.13,1.066,-20.15]}><cylinderGeometry args={[.139,.129,.026,28]}/><meshStandardMaterial color="#a7b3b1" metalness={.70} roughness={.26}/></mesh>
      <group name="Part.display"><CanvasSign text={weighing?pretty(reading):'—'} sub="NERACA PRESISI" width={.142} height={.054} position={[-7.13,.992,-19.940]} bg="#263f3f" fg="#e4efda"/></group>
    </Target></group>
    {bowl&&<group name="R02.precision.vessel" position={[-7.13,1.101,-20.15]}>
      <mesh><cylinderGeometry args={[.109,.076,.055,20,1,true]}/><meshStandardMaterial color="#e9e1cd" side={2}/></mesh>
      <mesh position={[0,-.026,0]}><cylinderGeometry args={[.078,.075,.004,20]}/><meshStandardMaterial color="#d7ccb0"/></mesh>
      {filled&&<mesh name="R02.precision.sample" position={[0,.002,0]} scale={[.080,.021+(.024*(gross-holder)/(range!.max-holder)),.078]}><sphereGeometry args={[1,15,8]}/><meshStandardMaterial color="#c9b99f" roughness={.85}/></mesh>}
    </group>}
    {open&&weighing&&mode!=='Assessment'&&(spatial?<SceneSpatialPanel id="r02-precision" title="Neraca presisi" text={pretty(reading)+' · Porsi dengan massa kotor '+pretty(gross)} actions={[...items,{id:'less',label:'Kurangi porsi',disabled:paused||filled||gross<=range!.min,run:()=>add(-range!.step)},{id:'more',label:'Tambah porsi',disabled:paused||filled||gross>=range!.max,run:()=>add(range!.step)}]} modal beside onClose={close}/>:
      <Html onOcclude={()=>{}} wrapperClass="r02-balance-layer" zIndexRange={[122,121]} style={{pointerEvents:'none'}}>
        <section ref={ref} className="r02-balance" aria-label="Neraca presisi preparasi" role="dialog" aria-modal="true">
          <header><strong>Neraca presisi</strong><button onClick={close}>Kembali</button></header>
          <output aria-live="polite">{pretty(reading)}</output>
          <p>{filled?'Wadah dan sampel berada di pan.':bowl?'Wadah kosong berada di pan.':'Pan kosong.'} Tara {pretty(offset)}.</p>
          <label>Massa kotor wadah dan porsi latihan (g)<input type="range" value={gross} min={range!.min} max={range!.max} step={range!.step} disabled={paused||filled} onChange={e=>setGross(Number(e.target.value))}/>{pretty(gross)}</label>
          <div>{items.map(a=><button key={a.id} disabled={a.disabled} onClick={()=>a.run?.()}>{a.label}</button>)}</div>
        </section></Html>)}
  </>;
}
