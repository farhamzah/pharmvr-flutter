import {useLayoutEffect,useRef} from 'react';
import {PremiumActionButton} from '../../components/navigation/PremiumTouchControls';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import type {SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {EquipmentPartActions} from './EquipmentPartActions';
import {allowsGalleryCommand,type GalleryRun,type MachineCommand} from './galleryEquipment';
import {granulationFocusAction,granulationKinds,granulationNumber,granulationPages,granulationPartAction,
 granulationLoadActions,granulationLoadLabel,granulationProfiles,granulationProgress,granulationReadouts,granulationSettingActions,hasAdjustableGranulationLoad,
 granulationStatus,isGranulationKind,nextGranulationAction} from './granulationPractice';

export function GalleryGranulationPanel({run,ready,controls,select,close,pause,canPause}:{
 run:GalleryRun;ready:boolean;controls:SpatialAction[];select:(command:MachineCommand)=>void;close:()=>void;pause:()=>void;canPause:boolean;
}){
 const panel=useRef<HTMLElement>(null),g=run.granulation;
 const profile=isGranulationKind(run.device)?granulationProfiles[run.device]:undefined;
 const next=nextGranulationAction(run);
 const showLockedStart=g?.phase==='empty'||g?.phase==='loaded';
 const orderedControls=[...controls].sort((a,b)=>Number(b.id===next)-Number(a.id===next));
 useLobbyDialogFocus(true,'.lgtc-granulation-panel');
 useLayoutEffect(()=>{if(panel.current)panel.current.scrollTop=0;},[g?.view,run.device]);
 return <div className="lgtc-mixing-dock">
  <section ref={panel} className="lgtc-mixing-panel lgtc-granulation-panel" role="dialog"
   aria-modal="true" aria-label={profile?'Praktik '+profile.title:'Praktik Granulasi'}
   data-lobby-dialog data-presentation-menu onClick={event=>event.stopPropagation()}
   onPointerDown={event=>event.stopPropagation()} onPointerUp={event=>event.stopPropagation()}>
   <header className="lgtc-mixing-header">
    <div><p>Granulasi</p><h2>{profile?.title??'Pilih mesin'}</h2></div>
    <div className="lgtc-mixing-header-actions">
     {canPause&&<PremiumActionButton onAction={pause}>Jeda</PremiumActionButton>}
     <PremiumActionButton aria-label="Tutup praktik granulasi" onAction={close}>×</PremiumActionButton>
    </div>
   </header>
   {!profile||!g?<div className="lgtc-granulation-picker">
    <p>Ikuti perubahan serbuk premiks hingga menjadi granul kering terayak.</p>
    <div className="lgtc-mixing-choose" aria-label="Empat mesin granulasi">
     {granulationKinds.map(kind=>{
      const item=granulationProfiles[kind];
      return <PremiumActionButton key={kind} data-gran-choose={kind} disabled={!ready}
       onAction={()=>select(granulationFocusAction(kind))}>
       <strong>{item.short}</strong><span>{item.feed} → {item.output}</span>
      </PremiumActionButton>;
     })}
    </div>
   </div>:<>
    <nav className="lgtc-mixing-tabs lgtc-formulation-tabs" aria-label="Panel granulasi">
     {granulationPages.map(item=><PremiumActionButton key={item.id} aria-pressed={g.view===item.view}
      onAction={()=>select(item.id)}>{item.label}</PremiumActionButton>)}
    </nav>
    {g.view==='operate'&&<>
     <div className="lgtc-mixing-status" role="status" data-running={run.running}>
      <strong>{ready?granulationStatus(run):'Menyiapkan model…'}</strong>
      <span>{profile.feed} → {profile.output}</span>
     </div>
     <progress className="lgtc-mixing-progress" max={1} value={granulationProgress(run)} aria-label="Kemajuan siklus"/>
     {hasAdjustableGranulationLoad(run.device)&&<div className="lgtc-granulation-setting">
      <div className="lgtc-mixing-stepper" role="group" aria-label="Jumlah bahan">
       <span>{granulationLoadLabel(run.device)}<strong aria-live="polite" data-gran-load={g.loadKg}>{granulationNumber(g.loadKg,'kg')}</strong></span>
       {(['less','more'] as const).map(direction=><PremiumActionButton key={direction}
        aria-label={(direction==='less'?'Kurangi ':'Tambah ')+granulationLoadLabel(run.device).toLowerCase()}
        disabled={!ready||!allowsGalleryCommand(run,granulationLoadActions[direction])}
        onAction={()=>select(granulationLoadActions[direction])}>{direction==='less'?'−':'+'}</PremiumActionButton>)}
      </div>
      <small>{g.phase==='empty'?'Atur jumlah bahan sebelum memuat mesin.':g.phase==='loaded'
       ?run.device==='hsg'?'Buka tutup HSG untuk mengubah isi sebelum proses dimulai.':'Tarik troli untuk mengubah jumlah granul sebelum pengeringan.'
       :'Jumlah batch terkunci sejak proses dimulai.'}</small>
     </div>}
     <div className="lgtc-mixing-samples lgtc-granulation-readouts" aria-label="Pembacaan simulasi">
      {granulationReadouts(run).map(item=><div key={item.label}><span>{item.label}</span><strong>{item.value}</strong></div>)}
     </div>
     <div className="lgtc-mixing-actions lgtc-granulation-actions" aria-label="Kontrol mesin">
      {orderedControls.filter(item=>!item.disabled||(showLockedStart&&item.id==='start')).map(item=><PremiumActionButton key={item.id} data-gran-control={item.id}
       data-mixing-control={item.id} data-next={next===item.id&&!item.disabled} disabled={item.disabled} onAction={item.run}>{item.label}</PremiumActionButton>)}
     </div>
     <section className="lgtc-mixing-details lgtc-granulation-guide">
      <h3>Fungsi mesin</h3><p>{profile.purpose}</p>
      <h3>Yang perlu diamati</h3><p>{profile.look}</p>
     </section>
    </>}
    {g.view==='settings'&&<section className="lgtc-mixing-details" aria-label="Setelan latihan">
     <p>{run.running?'Hentikan mesin untuk mengubah setelan.':'Ubah satu parameter, lalu amati pengaruhnya pada proses.'}</p>
     {profile.settings.map(({label,unit,effect},i)=><div className="lgtc-granulation-setting" key={label}>
      <div className="lgtc-mixing-stepper">
       <span>{label}<strong data-gran-value={i}>{granulationNumber(g.settings[i],unit)}</strong></span>
       {(['less','more'] as const).map(direction=>{
        const action=granulationSettingActions[i][direction];
        return <PremiumActionButton key={direction} aria-label={(direction==='less'?'Kurangi ':'Tambah ')+label.toLowerCase()}
         disabled={!allowsGalleryCommand(run,action)} onAction={()=>select(action)}>{direction==='less'?'−':'+'}</PremiumActionButton>;
       })}
      </div><small>{effect}</small>
     </div>)}
     <small>Angka digunakan untuk simulasi latihan.</small>
    </section>}
    {g.view==='parts'&&<section className="lgtc-mixing-details" aria-label="Fungsi bagian mesin">
     <div className="lgtc-granulation-part" aria-live="polite">
      <h3>{profile.parts[g.part].label}</h3><p>{profile.parts[g.part].use}</p>
     </div>
     <EquipmentPartActions run={run} select={select}/>
     <div className="lgtc-mixing-choose lgtc-granulation-parts">
      {profile.parts.map((item,i)=><PremiumActionButton key={item.label} aria-pressed={g.part===i}
       onAction={()=>select(granulationPartAction(i))}>{item.label}</PremiumActionButton>)}
     </div>
    </section>}
    <div className="lgtc-mixing-footer">
     {run.running&&g.view!=='operate'&&<PremiumActionButton data-gran-control="stop" onAction={()=>select('stop')}>Hentikan mesin</PremiumActionButton>}
     <PremiumActionButton disabled={!allowsGalleryCommand(run,'gran-overview')} onAction={()=>select('gran-overview')}>Lihat empat mesin</PremiumActionButton>
    </div>
   </>}
  </section>
 </div>;
}
