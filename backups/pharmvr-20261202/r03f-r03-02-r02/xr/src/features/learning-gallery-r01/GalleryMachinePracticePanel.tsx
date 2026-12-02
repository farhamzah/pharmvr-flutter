import {useLayoutEffect,useRef,useState} from 'react';
import {PremiumActionButton} from '../../components/navigation/PremiumTouchControls';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import type {SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {packingNeedsDecision,packingProfiles} from './packingPractice';
import {isPackingSampleView} from './equipmentPart';
import {EquipmentPartActions,equipmentPartSpatial} from './EquipmentPartActions';
import {allowsGalleryCommand,type GalleryRun,type MachineCommand} from './galleryEquipment';
import {
 isMachinePractice,machineLessonProgress,machinePartAction,machinePracticePages,machinePracticeProfiles,
 machinePracticeReadings,machinePracticeStatus,machineSettingActions,nextMachinePractice,practiceNumber,
} from './machinePractice';

type PracticeControls={
 run:GalleryRun;ready:boolean;controls:SpatialAction[];
 select:(id:MachineCommand)=>void;close:()=>void;
};

export function useMachinePracticeSpatial({run,ready,controls,select,close,pause}:Omit<PracticeControls,'run'>&{
 run?:GalleryRun;pause?:()=>void;
}){
 const [setting,setSetting]=useState(0),[options,setOptions]=useState(false);
 const key=run?.id;
 const device=run?.device;
 useLayoutEffect(()=>{setSetting(0);setOptions(false);},[key,device]);
 const state=run?.practice;
 if(!run||!state||!isMachinePractice(run.id))return;
 const profile=machinePracticeProfiles[state.kind];
 const control=(id:MachineCommand,label:string):SpatialAction=>({
  id,label,disabled:!ready||!allowsGalleryCommand(run,id),run:()=>{setOptions(false);select(id);},
 });
 const practice=control('practice-run','Praktik');
 const find=(id:MachineCommand|undefined)=>controls.find(item=>item.id===id&&!item.disabled);
 const current=profile.settings[setting],part=profile.parts[state.part];
 const next=find(nextMachinePractice(run)),stop=find('stop'),power=find('power');
 const chooseInput=state.kind==='cartoning'&&state.phase==='setup'&&!run.sample?find(state.input==='strip'?'packing-use-blister':'packing-use-strip'):undefined;
 const chooseCase=find('packing-case');
 const sampleView=isPackingSampleView(run);
 const sampleActions=sampleView?equipmentPartSpatial(run,select):[];
 const exit:SpatialAction={id:'practice-exit',label:'Tutup praktik',run:close};
 const actions:SpatialAction[]=options?
  [stop??power??practice,exit,practice,...(chooseInput?[{...chooseInput,run:()=>{setOptions(false);chooseInput.run();}}]:pause?[{id:'practice-pause',label:'Jeda',run:pause}]:[]),
   ...(chooseCase?[{...chooseCase,run:()=>{setOptions(false);chooseCase.run();}}]:[])]:
  state.view==='settings'?[
   control(machineSettingActions[setting].less,'Kurangi'),
   control(machineSettingActions[setting].more,'Tambah'),
   {id:'practice-next-setting',label:'Parameter berikutnya',run:()=>setSetting((setting+1)%profile.settings.length)},
   practice,
  ]:state.view==='parts'?run.partFocused?equipmentPartSpatial(run,select):[
   {id:'practice-part-back',label:'Bagian sebelumnya',disabled:state.part===0,
    run:()=>select(machinePartAction(state.part-1))},
   {id:'practice-part-forward',label:'Bagian berikutnya',disabled:state.part>=profile.parts.length-1,
    run:()=>select(machinePartAction(state.part+1))},
   ...equipmentPartSpatial(run,select),practice,
  ]:sampleView&&run.partFocused?sampleActions:packingNeedsDecision(run,profile)?[
   ...controls.filter(item=>!item.disabled&&(item.id==='practice-good'||item.id==='practice-hold')),
   ...sampleActions,{id:'practice-options',label:'Opsi mesin',run:()=>setOptions(true)},
  ]:[
   ...(next?[next]:[]),...(sampleView?sampleActions:[control('practice-settings','Parameter')]),control('practice-parts','Bagian'),
   {id:'practice-options',label:'Opsi mesin',run:()=>setOptions(true)},
  ];
 const text=options?'Kelola daya, hentikan mesin, atau tutup latihan.':
  state.view==='parts'?part.name+'. '+part.use:
  state.view==='settings'?current.name+' · '+practiceNumber(state.settings[setting],current.unit)+'. '+current.effect:
  ready?machinePracticeStatus(run)+' '+(state.kind!=='coating'&&state.exercise&&state.phase==='setup'?
  packingProfiles[state.kind].exercise[state.exercise==='case'?'task':'verify']:
  machinePracticeReadings(run).map(item=>item.name+' '+item.value).join(' · ')):'Menyiapkan model…';
 const pageResetKey=profile.line?[state.view,state.phase,run.partFocused,options,state.disposition].join(':'):undefined;
 return {actions,text,title:profile.title,pageResetKey};
}

export function GalleryMachinePracticePanel({run,ready,controls,select,close,pause,canPause}:PracticeControls&{
 pause:()=>void;canPause:boolean;
}){
 const scroll=useRef<HTMLElement>(null),state=run.practice;
 useLobbyDialogFocus(true,'.lgtc-machine-practice-panel');
 useLayoutEffect(()=>{if(scroll.current)scroll.current.scrollTop=0;},[state?.view,run.device]);
 if(!state||!isMachinePractice(run.id))return null;
 const profile=machinePracticeProfiles[state.kind],part=profile.parts[state.part];
 const packing=state.kind==='coating'?undefined:packingProfiles[state.kind];
 const stepIndex=packing?.steps.findIndex(step=>step.phase===state.phase)??-1;
 const inspect=isPackingSampleView(run);
 const next=nextMachinePractice(run);
 const ordered=[...controls].sort((a,b)=>Number(b.id===next)-Number(a.id===next));
 return <div className="lgtc-mixing-dock">
  <section ref={scroll} className="lgtc-mixing-panel lgtc-granulation-panel lgtc-machine-practice-panel"
   role="dialog" aria-modal="true" aria-label={'Praktik '+profile.title} data-lobby-dialog data-presentation-menu
   onClick={event=>event.stopPropagation()} onPointerDown={event=>event.stopPropagation()} onPointerUp={event=>event.stopPropagation()}>
   <header className="lgtc-mixing-header">
    <div><p>Latihan mesin</p><h2>{profile.title}</h2></div>
    <div className="lgtc-mixing-header-actions">
     {canPause&&<PremiumActionButton onAction={pause}>Jeda</PremiumActionButton>}
     <PremiumActionButton aria-label="Tutup praktik" onAction={close}>×</PremiumActionButton>
    </div>
   </header>
   <nav className="lgtc-mixing-tabs lgtc-formulation-tabs" aria-label="Panel latihan mesin">
    {machinePracticePages.map(item=><PremiumActionButton key={item.id} aria-pressed={state.view===item.view}
     onAction={()=>select(item.id)}>{item.label}</PremiumActionButton>)}
   </nav>
   {state.view==='run'&&<>
    <div className="lgtc-mixing-status" role="status" data-running={run.running}>
     <strong>{ready?machinePracticeStatus(run):'Menyiapkan model…'}</strong>
     <span>{profile.input} → {profile.output}</span>
    </div>
    <progress className="lgtc-mixing-progress" max={1} value={machineLessonProgress(state)} aria-label="Kemajuan siklus"/>
    {packing&&<ol className="lgtc-packing-flow" aria-label="Urutan proses">
     {packing.steps.map((step,i)=><li key={step.phase} aria-current={i===stepIndex?'step':undefined}
      data-finished={inspect||i<stepIndex}>{step.label}</li>)}
    </ol>}
    {packing&&state.exercise&&state.phase==='setup'&&<p className="lgtc-packing-task">
     <strong>{state.exercise==='case'?'Kasus latihan':'Uji ulang setelah koreksi'}</strong>
     {packing.exercise[state.exercise==='case'?'task':'verify']}
    </p>}
    <div className="lgtc-mixing-samples lgtc-granulation-readouts" aria-label="Pembacaan simulasi">
     {machinePracticeReadings(run).map(item=><div key={item.name}><span>{item.name}</span><strong>{item.value}</strong></div>)}
    </div>
    {inspect&&<div className="lgtc-packing-inspect"><EquipmentPartActions run={run} select={select}/></div>}
    <div className="lgtc-mixing-actions lgtc-granulation-actions" aria-label="Kontrol mesin">
     {ordered.filter(item=>!item.disabled||state.phase==='setup'&&item.id==='start').map(item=><PremiumActionButton
      key={item.id} data-practice-control={item.id} data-next={next===item.id&&!item.disabled}
      disabled={item.disabled} onAction={item.run}>{item.label}</PremiumActionButton>)}
    </div>
    <section className="lgtc-mixing-details lgtc-granulation-guide">
     <h3>Fungsi mesin</h3><p>{profile.purpose}</p><h3>Yang perlu diamati</h3><p>{profile.observe}</p>
    </section>
   </>}
   {state.view==='settings'&&<section className="lgtc-mixing-details" aria-label="Setelan latihan">
    <p>{run.running?'Hentikan mesin untuk mengubah setelan.':profile.line&&state.phase!=='setup'?'Ulangi latihan untuk mengubah setelan sebelum siklus berikutnya.':'Ubah satu parameter, lalu amati pengaruhnya pada proses.'}</p>
    {profile.settings.map(({name,unit,effect},i)=><div className="lgtc-granulation-setting" key={name}>
     <div className="lgtc-mixing-stepper">
      <span>{name}<strong data-practice-value={i}>{practiceNumber(state.settings[i],unit)}</strong></span>
      {(['less','more'] as const).map(direction=>{
       const action=machineSettingActions[i][direction];
       return <PremiumActionButton key={direction} aria-label={(direction==='less'?'Kurangi ':'Tambah ')+name.toLowerCase()}
        disabled={!ready||!allowsGalleryCommand(run,action)} onAction={()=>select(action)}>{direction==='less'?'−':'+'}</PremiumActionButton>;
      })}
     </div><small>{effect}</small>
    </div>)}
    <small>Setelan dan pembacaan merupakan angka latihan.</small>
   </section>}
   {state.view==='parts'&&<section className="lgtc-mixing-details" aria-label="Fungsi bagian mesin">
    <div className="lgtc-granulation-part" aria-live="polite"><h3>{part.name}</h3><p>{part.use}</p></div>
    <EquipmentPartActions run={run} select={select}/>
    <div className="lgtc-mixing-choose lgtc-granulation-parts">
     {profile.parts.map((item,i)=><PremiumActionButton key={item.name} aria-pressed={state.part===i}
      onAction={()=>select(machinePartAction(i))}>{item.name}</PremiumActionButton>)}
    </div>
   </section>}
   {run.running&&state.view!=='run'&&<div className="lgtc-mixing-footer">
    <PremiumActionButton data-practice-control="stop" onAction={()=>select('stop')}>Hentikan mesin</PremiumActionButton>
   </div>}
  </section>
 </div>;
}
