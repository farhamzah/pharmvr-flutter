import { useEffect, useRef, useState } from 'react';
import { ROOMS } from './layout';
import { inInstrumentReach, instrumentById, roomInstruments, type Instrument } from './instrumentCatalog';
import { DocumentationPanel, LabPanel, ReceptionPanel } from './Workstations';
import { qcInteractionAllowed } from './hostBoundary';
import { useQCComplexStore } from './store';
import './inspection.css';

export function InspectNearby({all=false}:{all?:boolean}){
  const {room,position,inspect}=useQCComplexStore();
  const items=roomInstruments(room).filter(item=>inInstrumentReach(item,room,position));
  if(!items.length)return null;
  if(!all)return <button className="qc-inspect-entry" data-inspect-entry onClick={()=>inspect(items.reduce((a,b)=>
    Math.hypot(a.position[0]-position.x,a.position[2]-position.z)<Math.hypot(b.position[0]-position.x,b.position[2]-position.z)?a:b).id)}>Periksa alat</button>;
  return <div className="qc-instrument-list" aria-label="Alat di ruang ini">{items.map(item=><button key={item.id} data-inspect-entry onClick={()=>inspect(item.id)}>{item.name}</button>)}</div>;
}

function AuxiliaryTask({item}:{item:Instrument}){
  const {benchSteps,useAccessory,record}=useQCComplexStore(), step=benchSteps[item.id]??0;
  const exercise=item.exercise!;
  return <section className="qc-bench-task">
    {!record.registered&&<p>Daftarkan sampel di Penerimaan Sampel untuk memulai praktik.</p>}
    {step===exercise.steps.length?<p role="status" className="qc-bench-reading">{exercise.observation}</p>:
      <button className="qc-primary" disabled={!record.registered||!!record.report} onClick={()=>useAccessory(item.id,step)}>{exercise.steps[step]}</button>}
    <ol aria-label="Urutan praktik">{exercise.steps.map((label,i)=><li key={label} aria-current={i===step?'step':undefined} data-done={i<step}>{label}</li>)}</ol>
  </section>;
}

export default function InstrumentDesk(){
  const {focus,position,room,inspect,adjustView,openPanel,record}=useQCComplexStore();
  const dialog=useRef<HTMLElement>(null), close=useRef<HTMLButtonElement>(null);
  const scroll=useRef<HTMLDivElement>(null);
  const [section,setSection]=useState<'practice'|'view'>('practice');
  useEffect(()=>{
    const previous=document.activeElement;
    close.current?.focus({preventScroll:true});
    function key(event:KeyboardEvent){
      if(!qcInteractionAllowed()||!dialog.current)return;
      if(event.key==='Escape'){
        event.preventDefault();event.stopImmediatePropagation();openPanel(null);return;
      }
      if(event.key!=='Tab')return;
      const nodes=Array.from(dialog.current.querySelectorAll<HTMLElement>('button:not(:disabled),select:not(:disabled),input:not(:disabled),textarea:not(:disabled),summary'))
        .filter(el=>el.getClientRects().length>0);
      if(!nodes.length)return;
      if(event.shiftKey&&document.activeElement===nodes[0]){event.preventDefault();nodes[nodes.length-1].focus();}
      else if(!event.shiftKey&&document.activeElement===nodes[nodes.length-1]){event.preventDefault();nodes[0].focus();}
    }
    window.addEventListener('keydown',key,true);
    return ()=>{window.removeEventListener('keydown',key,true);
      if(previous instanceof HTMLElement && previous!==document.body && previous.isConnected)previous.focus({preventScroll:true});
      else document.querySelector<HTMLButtonElement>('[data-inspect-entry]')?.focus({preventScroll:true});
    };
  },[openPanel]);
  if(!focus)return null;
  const item=instrumentById[focus.id], available=roomInstruments(room).filter(i=>inInstrumentReach(i,room,position));
  function show(next:'practice'|'view'){
    setSection(next);
    scroll.current?.scrollTo(0,0);
  }
  return <section ref={dialog} role="dialog" aria-modal="true" aria-labelledby="qc-instrument-name" className="qc-inspection" data-instrument={item.id}>
    <div className="qc-inspection-caption" aria-hidden="true"><b>{item.tag}</b><span>{focus.part===null?'Tampak alat':item.parts[focus.part][0]}</span></div>
    <div className="qc-inspection-sheet">
      <header><div><small>{ROOMS.find(r=>r.id===room)?.title} · {item.tag}</small><h2 id="qc-instrument-name">{item.name}</h2></div>
        <button ref={close} className="qc-inspection-close" onClick={()=>openPanel(null)} aria-label="Tutup fokus alat">Tutup</button></header>
      <div className="qc-inspection-switch" role="group" aria-label="Panel alat">
        <button aria-pressed={section==='practice'} aria-controls="qc-instrument-practice" onClick={()=>show('practice')}>Praktik</button>
        <button aria-pressed={section==='view'} aria-controls="qc-instrument-view" onClick={()=>show('view')}>Fokus bagian</button>
      </div>
      <div ref={scroll} className="qc-inspection-scroll" key={item.id}>
        <div id="qc-instrument-practice" hidden={section!=='practice'} className="qc-operating">
          {item.exercise?<AuxiliaryTask item={item}/>:item.lab?<LabPanel lab={item.lab} focused/>:
            item.id==='receiving'?<ReceptionPanel/>:<DocumentationPanel/>}
        </div>
        <div id="qc-instrument-view" hidden={section!=='view'}>
          {available.length>1&&<label className="qc-device-picker">Alat di meja ini<select value={item.id} onChange={e=>{const chosen=available.find(i=>i.id===e.target.value);if(chosen)inspect(chosen.id);}}>{available.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label>}
          <div className="qc-focus-controls" aria-label="Sudut pandang alat">
            <button aria-pressed={focus.part===null} onClick={()=>adjustView('whole')}>Seluruh alat</button>
            <button onClick={()=>adjustView('turn')}>Putar 45°</button>
          </div>
          <div className="qc-feature-controls" aria-label="Fokus bagian alat">{item.parts.map(([label],i)=><button key={label} aria-pressed={focus.part===i} onClick={()=>adjustView(i)}>{label}</button>)}</div>
          {focus.part!==null&&<p className="qc-part-note" role="status">{item.parts[focus.part][1]}</p>}
          <p className="qc-bench-mission">{item.task}</p>
        </div>
      </div>
      <p role="status" className="qc-desk-notice">{record.notice}</p>
    </div>
  </section>;
}

