import {useLayoutEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import {Html} from '@react-three/drei';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {lessonFor,partTitle,pressLessons} from './pressLessons';
import {type InspectionView} from './PressInspection';

type Props={view:InspectionView;setView:Dispatch<SetStateAction<InspectionView>>;pick:(key:string)=>void;spatial:boolean;back:()=>void;room:()=>void};
export default function ExplorerPanel({view,setView,pick,spatial,back,room}:Props){
  const [list,setList]=useState(false),[learn,setLearn]=useState(false);
  const devices=useRequiredSceneDevices(),heading=useRef<HTMLHeadingElement>(null),select=useRef<HTMLSelectElement>(null);
  const part=lessonFor(view.part),index=pressLessons.findIndex(p=>p.id===view.part);
  const canAct=()=>rdCanInput()&&useRd.getState().panel==='tablet-dev'&&!useRd.getState().hudOpen;
  const act=(fn:()=>void)=>()=>{if(canAct())fn();};
  useLayoutEffect(()=>{setLearn(false);setList(false);},[view.part]);
  useLayoutEffect(()=>{if(list)select.current?.focus({preventScroll:true});},[list]);
  useLayoutEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
  const choose=(key:string)=>{if(canAct()){pick(key);setLearn(false);setList(false);}};
  const previous=()=>choose(pressLessons[Math.max(0,index-1)].id);
  const next=()=>choose(pressLessons[Math.min(pressLessons.length-1,index+1)].id);
  const closeUp=()=>setView(v=>({...v,close:!v.close,motion:0}));
  const cutaway=()=>setView(v=>({...v,cut:!v.cut}));
  const demo=()=>setView(v=>({...v,close:true,motion:v.motion+1}));
  const punch=part?.id==='upper'||part?.id==='lower';
  const intro='Pilih corong di atas mesin, atau buka daftar bagian.';
  const cutText='Potongan virtual memperlihatkan isi mesin. Posisi pelindung dan status pengunci fisik tetap.';
  const whole=()=>choose('');
  const action=(id:string,label:string,run:()=>void,disabled=false):SpatialAction=>({id,label,run:act(run),disabled});
  const spatialActions=list
    ? [action('cancel-list','Tutup daftar',()=>setList(false)),...pressLessons.map(p=>action(p.id,p.name,()=>choose(p.id)))]
    : [
      ...(!part?[action('hopper','Corong bahan',()=>choose('hopper'))]:[]),
      action('previous','Bagian sebelumnya',previous,index<=0),action('next-part','Bagian berikutnya',next,index===pressLessons.length-1),
      action('list','Daftar Bagian',()=>setList(true)),action('close-up',view.close?'Tutup tampilan dekat':'Tampilan dekat',closeUp,!part),
      action('cut',view.cut?'Tutup potongan virtual':'Potongan virtual',cutaway),...(part?[action('why',learn?'Lokasi dan fungsi':'Hubungan dan mutu',()=>setLearn(v=>!v))]:[]),
      ...(punch?[action('demo','Peragakan gerak',demo)]:[]),action('whole','Lihat Seluruh Mesin',whole),
      action('back','Kembali ke mesin',back),action('room','Kembali ke ruangan',room)
    ];
  if(spatial)return <SceneSpatialPanel id="press-entry-explore" modal beside holdAnchor pageResetKey={list?'list':part?.id??'whole'}
    title={list?'Daftar Bagian':part?part.name:'Kenali Mesin'}
    text={list?'Pilih satu komponen.':part?(learn?part.link:'('+part.term+') '+part.where+' '+part.use)+(view.cut?' Potongan virtual; pengunci tetap.':''):view.cut?cutText:intro}
    actions={spatialActions} launcher={{label:'Kenali Mesin',open:back,controls:[
      {id:'pause',label:'Jeda',run:()=>devices.controls?.pause()},
      {id:'exit',label:devices.stereo.enabled?'Keluar Cardboard':'Keluar VR',run:()=>{if(devices.stereo.enabled)devices.stereo.exit();else void devices.session.exit();}},
    ]}}/>;
  return <Html wrapperClass="rd-host-overlay press-entry-layer" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
    <section className="press-entry part-reader" data-press-entry="explore" data-part={view.part} data-cut={view.cut} data-close={view.close}
      role="dialog" aria-modal="true" aria-labelledby="part-heading" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}
      onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();if(list)setList(false);else if(view.close)closeUp();else room();}}}>
      <header><small>PharmVR · Mesin Cetak Tablet</small><h2 ref={heading} id="part-heading" tabIndex={-1}>Kenali Mesin</h2></header>
      <div className="part-reading" aria-live="polite" aria-atomic="true">
        {part?<><div className="part-name"><h3>{part.name}</h3><small>{index+1} / {pressLessons.length}</small></div>
          <span className="part-term">({part.term})</span><p>{part.where} {part.use}</p></>:<p>{intro}</p>}
      </div>
      {part&&<><button className="part-more" type="button" aria-expanded={learn} data-press-action="why" onClick={act(()=>setLearn(!learn))}>Vira · Hubungan dan mutu <span aria-hidden="true">{learn?'−':'+'}</span></button>
        {learn&&<p className="part-explanation">{part.link}</p>}</>}
      {view.cut&&<p className="part-cut-note">{cutText}</p>}
      {!part&&<button className="part-primary" data-press-action="hopper" onClick={()=>choose('hopper')}>Corong bahan (hopper)</button>}
      <div className="part-actions">
        <button data-press-action="previous" disabled={index<=0} onClick={act(previous)}>Sebelumnya</button>
        <button data-press-action="next-part" disabled={index===pressLessons.length-1} onClick={act(next)}>Berikutnya</button>
        <button data-press-action="list" aria-expanded={list} onClick={act(()=>setList(!list))}>Daftar Bagian</button>
        <button data-press-action="close-up" aria-pressed={view.close} disabled={!part} onClick={act(closeUp)}>Tampilan dekat</button>
      </div>
      {list&&<label className="press-parts">Pilih komponen<select ref={select} value={view.part} onChange={e=>choose(e.target.value)}>
        <option value="">Seluruh mesin</option>{pressLessons.map(p=><option key={p.id} value={p.id}>{partTitle(p)}</option>)}
      </select></label>}
      <div className="part-tools"><button data-press-action="cut" aria-pressed={view.cut} onClick={act(cutaway)}>Potongan virtual</button>
        <button data-press-action="whole" onClick={act(whole)}>Lihat Seluruh Mesin</button>
        {punch&&<button className="part-demo" data-press-action="demo" onClick={act(demo)}>Peragakan gerak penekan</button>}</div>
      <footer><button data-press-action="back" onClick={act(back)}>Kembali ke mesin</button><button data-press-action="room" onClick={act(room)}>Kembali ke ruangan</button></footer>
    </section>
  </Html>;
}
