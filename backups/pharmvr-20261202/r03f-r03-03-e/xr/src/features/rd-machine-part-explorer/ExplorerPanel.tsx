import {useLayoutEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {Html} from '@react-three/drei';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {lessonFor,pressLessons} from './pressLessons';
import {type InspectionView} from './PressInspection';

type Props={view:InspectionView;setView:Dispatch<SetStateAction<InspectionView>>;pick:(key:string)=>void;spatial:boolean;back:()=>void;room:()=>void};
export default function ExplorerPanel({view,setView,pick,spatial,back,room}:Props){
  const [list,setList]=useState(false),[learn,setLearn]=useState(false);
  const devices=useRequiredSceneDevices(),heading=useRef<HTMLHeadingElement>(null),listRef=useRef<HTMLDivElement>(null),listButton=useRef<HTMLButtonElement>(null);
  const part=lessonFor(view.part),index=pressLessons.findIndex(p=>p.id===view.part);
  const canAct=()=>rdCanInput()&&useRd.getState().panel==='tablet-dev'&&!useRd.getState().hudOpen;
  const act=(fn:()=>void)=>()=>{if(canAct())fn();};
  useLayoutEffect(()=>{setLearn(false);setList(false);},[view.part]);
  useLayoutEffect(()=>{if(list){const row=listRef.current?.querySelector<HTMLButtonElement>('[aria-current="true"]')??listRef.current?.querySelector<HTMLButtonElement>('button');row?.focus();}},[list]);
  const dismissList=()=>{setList(false);requestAnimationFrame(()=>listButton.current?.focus({preventScroll:true}));};
  useLayoutEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
  const choose=(key:string)=>{if(canAct()){pick(key);setLearn(false);if(list)dismissList();}};
  const previous=()=>choose(pressLessons[Math.max(0,index-1)].id);
  const next=()=>choose(pressLessons[Math.min(pressLessons.length-1,index+1)].id);
  const closeUp=()=>setView(v=>({...v,close:!v.close,motion:0}));
  const cutaway=()=>setView(v=>({...v,cut:!v.cut}));
  const demo=()=>setView(v=>({...v,close:true,motion:v.motion+1}));
  const punch=part?.id==='upper'||part?.id==='lower';
  const intro='Pilih Hopper (corong bahan) di atas mesin atau buka Daftar Bagian.';
  const cutText='Potongan virtual memperlihatkan bagian dalam mesin. Pelindung fisik dan penguncinya tetap pada posisi semula.';
  const whole=()=>choose('');
  const action=(id:string,label:string,run:()=>void,disabled=false):SpatialAction=>({id,label,run:act(run),disabled});
  const spatialActions=list
    ? [action('cancel-list','Tutup daftar',()=>setList(false)),...pressLessons.map(p=>action(p.id,p.name,()=>choose(p.id)))]
    : [
      ...(!part?[action('hopper','Hopper',()=>choose('hopper'))]:[]),
      action('previous','Bagian sebelumnya',previous,index<=0),action('next-part','Bagian berikutnya',next,index===pressLessons.length-1),
      action('list','Daftar Bagian',()=>setList(true)),action('close-up',view.close?'Lihat posisi di mesin':'Tampilan dekat',closeUp,!part),
      action('cut',view.cut?'Tutup potongan virtual':'Potongan virtual',cutaway,view.close),...(part?[action('why',learn?'Lokasi dan fungsi':'Hubungan dan mutu',()=>setLearn(v=>!v))]:[]),
      ...(punch?[action('demo','Peragakan gerak',demo)]:[]),action('whole','Lihat Seluruh Mesin',whole),
      action('back','Kembali ke mesin',back),action('room','Kembali ke ruangan',room)
    ];
  if(spatial)return <SceneSpatialPanel id="press-entry-explore" modal beside holdAnchor pageResetKey={list?'list':part?.id??'whole'}
    title={list?'Daftar Bagian':part?part.name:'Kenali Mesin'}
    text={list?'Pilih satu bagian.':part?'':view.cut?cutText:intro}
    actions={spatialActions} launcher={{label:'Kenali Mesin',open:back,controls:[
      {id:'pause',label:'Jeda',run:()=>devices.controls?.pause()},
      {id:'exit',label:devices.stereo.enabled?'Keluar Cardboard':'Keluar VR',run:()=>{if(devices.stereo.enabled)devices.stereo.exit();else void devices.session.exit();}},
    ]}}>{part&&!list&&<>
      <CanvasSign text={part.term} width={1.62} height={.10} position={[0,.425,.002]} bg="#f4f8ef" fg="#335c5a"/>
      <CanvasSign text={learn?part.link:part.where+' '+part.use} wrap width={1.62} height={.26} position={[0,.233,.002]} bg="#f4f8ef" fg="#234d56"/>
      {view.cut&&!view.close&&<CanvasSign text="Potongan virtual · Pengunci fisik tetap" width={1.50} height={.09} position={[0,-.49,.002]} bg="#f4f8ef" fg="#335c5a"/>}
    </>}</SceneSpatialPanel>;
  return <Html wrapperClass="rd-host-overlay press-entry-layer" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
    <section className="press-entry part-reader" data-press-entry="explore" data-part={view.part} data-cut={view.cut} data-close={view.close}
      role="dialog" aria-modal="true" aria-labelledby="part-heading" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}
      onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();if(list)dismissList();else if(view.close)closeUp();else room();}}}>
      <header><small>PharmVR · Mesin Cetak Tablet</small><h2 ref={heading} id="part-heading" tabIndex={-1}>{list?'Daftar Bagian':'Kenali Mesin'}</h2></header>
      {list?<><div className="part-options" ref={listRef} role="group" aria-label="Pilih komponen">
        {pressLessons.map(p=><button key={p.id} type="button" data-part-option={p.id} aria-current={view.part===p.id} onClick={()=>choose(p.id)}><strong>{p.name}</strong><span>{p.term}</span></button>)}
      </div><button type="button" className="part-list-back" onClick={act(dismissList)}>Tutup daftar</button></>:<>
      <div className="part-reading" aria-live="polite" aria-atomic="true">
        {part?<><div className="part-name"><h3>{part.name}</h3><small>{index+1} / {pressLessons.length}</small></div>
          <span className="part-term">{part.term}</span><p>{part.where} {part.use}</p></>:<p>{intro}</p>}
      </div>
      {part&&<><button className="part-more" type="button" aria-expanded={learn} data-press-action="why" onClick={act(()=>setLearn(!learn))}>Vira · Hubungan dan mutu <span aria-hidden="true">{learn?'−':'+'}</span></button>
        {learn&&<p className="part-explanation">{part.link}</p>}</>}
      {view.cut&&!view.close&&<p className="part-cut-note">{cutText}</p>}
      {!part&&<button className="part-primary" data-press-action="hopper" onClick={()=>choose('hopper')}><strong>Hopper</strong><span>Corong bahan</span></button>}
      <div className="part-actions">
        <button data-press-action="previous" disabled={index<=0} onClick={act(previous)}>Sebelumnya</button>
        <button data-press-action="next-part" disabled={index===pressLessons.length-1} onClick={act(next)}>Berikutnya</button>
        <button ref={listButton} data-press-action="list" aria-expanded={list} onClick={act(()=>setList(!list))}>Daftar Bagian</button>
        <button data-press-action="close-up" aria-pressed={view.close} disabled={!part} onClick={act(closeUp)}>{view.close?'Lihat posisi di mesin':'Tampilan dekat'}</button>
      </div>
      <div className="part-tools"><button disabled={view.close} data-press-action="cut" aria-pressed={view.cut} onClick={act(cutaway)}>Potongan virtual</button>
        <button data-press-action="whole" onClick={act(whole)}>Lihat Seluruh Mesin</button>
        {punch&&<button className="part-demo" data-press-action="demo" onClick={act(demo)}>Peragakan gerak punch</button>}</div>
      <footer><button data-press-action="back" onClick={act(back)}>Kembali ke mesin</button><button data-press-action="room" onClick={act(room)}>Kembali ke ruangan</button></footer></>}
    </section>
  </Html>;
}
