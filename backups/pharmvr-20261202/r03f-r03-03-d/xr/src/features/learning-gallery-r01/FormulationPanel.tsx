import {useLayoutEffect,useRef} from 'react';
import {PremiumActionButton} from '../../components/navigation/PremiumTouchControls';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import type {SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {allowsGalleryCommand,type GalleryRun,type MachineCommand} from './galleryEquipment';
import {
 FORMULATION,capsuleTarget,formulationAdjust,formulationCases,formulationNumber,formulationPages,formulationStatus,isFormulationId,syrupTransferTarget,
} from './formulation';

export function FormulationPanel({run,ready,controls,select,close,pause,canPause}:{
 run:GalleryRun;ready:boolean;controls:SpatialAction[];select:(command:MachineCommand)=>void;close:()=>void;pause:()=>void;canPause:boolean;
}){
 const panel=useRef<HTMLElement>(null),f=run.formulation;
 useLobbyDialogFocus(true,'.lgtc-formulation-panel');
 useLayoutEffect(()=>{if(panel.current)panel.current.scrollTop=0;},[f?.view]);
 if(!isFormulationId(run.id)||!f)return null;
 const profile=FORMULATION[run.id],complete=f.step===profile.steps,liquid=f.liquid,vacuum=f.vacuum;
 const vent=Boolean(vacuum&&allowsGalleryCommand(run,'form-vent'));
 const next=run.running?'stop':vent?'form-vent':complete?(allowsGalleryCommand(run,'form-transfer')?'form-transfer':'form-reset'):
  !run.powered?'power':!run.sample?run.guardClosed?'guard':liquid&&!liquid.water?'form-water':'load':run.guardClosed?'start':'guard';
 const sampleTarget=capsuleTarget(f);
 return <div className="lgtc-mixing-dock">
  <section className="lgtc-mixing-panel lgtc-formulation-panel" ref={panel} role="dialog" aria-modal="true" aria-label={'Praktik '+profile.title}
   data-lobby-dialog data-presentation-menu onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
   <header className="lgtc-mixing-header">
    <div><p>Galeri Formulasi</p><h2>{profile.title}</h2></div>
    <div className="lgtc-mixing-header-actions">
     {canPause&&<PremiumActionButton onAction={pause}>Jeda</PremiumActionButton>}
     <PremiumActionButton aria-label="Kembali ke Galeri Formulasi" onAction={close}>×</PremiumActionButton>
    </div>
   </header>
   <nav className="lgtc-mixing-tabs lgtc-formulation-tabs" aria-label="Panel mesin">
    {formulationPages.map(item=><PremiumActionButton key={item.id} aria-pressed={f.view===item.value} disabled={!ready}
     onAction={()=>select(item.id)}>{item.label}</PremiumActionButton>)}
   </nav>
   {f.view==='controls'&&<>
    <div className="lgtc-mixing-status" role="status" data-running={run.running}>
     <strong>{ready?formulationStatus(run):'Menyiapkan mesin…'}</strong>
     {ready&&<span>{vent?'Seimbangkan tekanan sebelum membuka manway.':complete?liquid&&allowsGalleryCommand(run,'form-transfer')?'Buka jalur ke penampung dengan tombol pindahkan.':'Bandingkan hasil, lalu ulangi dengan satu perubahan setelan.':run.sample?profile.preparedLabel:profile.observe}</span>}
    </div>
    <progress className="lgtc-mixing-progress" max={profile.steps} value={f.step} aria-label="Kemajuan siklus"/>
    {vacuum?<section className="lgtc-mixing-distribution" aria-label="Hasil latihan">
     <h3>Kondisi di dalam tangki</h3>
     <div className="lgtc-mixing-samples">
      <div><span>Tekanan abs.</span><strong data-form-pressure>{Math.round(vacuum.pressure)} kPa</strong><small>Target {f.values[2]} kPa</small></div>
      <div><span>Sisa gelembung</span><strong data-form-air>{run.sample?Math.round(vacuum.air)+'%':'—'}</strong><small>Relatif terhadap awal</small></div>
      <div><span>Dispersi visual</span><strong data-form-dispersion>{Math.round(vacuum.dispersion)}%</strong><small>Simulasi</small></div>
     </div>
     <p>{vacuum.enabled?'Pompa vakum aktif. Tekanan turun saat siklus berjalan.':'Pompa vakum mati.'}</p>
    </section>:liquid?<section className="lgtc-mixing-distribution" aria-label="Hasil latihan">
     <h3>Kondisi sirup</h3>
     <div className="lgtc-mixing-samples">
      <div><span>Suhu</span><strong data-form-temperature>{Math.round(liquid.temperature)} °C</strong><small>Target {f.values[1]} °C</small></div>
      <div><span>Pelarutan</span><strong data-form-dissolved>{Math.round(liquid.dissolved)}%</strong><small>{run.sample?'Pembacaan latihan':'Menunggu bahan'}</small></div>
      <div><span>Sirkulasi</span><strong data-form-loop>{liquid.loop&&run.running?'Aktif':'Siaga'}</strong></div>
     </div>
     <p>{liquid.transferred?'Isi sudah berada di penampung.':'Sasaran transfer latihan '+syrupTransferTarget+'% pelarutan.'}</p>
    </section>:<section className="lgtc-mixing-distribution" aria-label="Hasil latihan">
     <h3>Pemeriksaan kapsul</h3>
     <div className="lgtc-mixing-samples">
      <div><span>Terakhir</span><strong data-form-mass>{f.lastMass===undefined?'—':f.lastMass+' mg'}</strong><small>{f.lastMass===undefined?'Menunggu sensor':f.lastRejected?'Dialihkan':'Dalam rentang'}</small></div>
      <div><span>Lolos simulasi</span><strong data-form-accepted>{f.accepted}</strong></div>
      <div><span>Dialihkan</span><strong data-form-rejected>{f.rejected}</strong></div>
     </div>
     <p>Massa isi sasaran latihan {sampleTarget} mg. Rentang simulasi {sampleTarget-18}–{sampleTarget+18} mg.</p>
    </section>}
    <div className="lgtc-mixing-actions lgtc-mixing-footer" aria-label="Kontrol mesin">
     {controls.map(control=><PremiumActionButton key={control.id} data-form-control={control.id} data-mixing-control={control.id}
      data-next={control.id===next&&!control.disabled} disabled={control.disabled} onAction={control.run}
      aria-pressed={control.id==='form-cutaway'?f.cutaway:undefined}>{control.label}</PremiumActionButton>)}
    </div>
   </>}
   {f.view==='parameters'&&<section className="lgtc-mixing-details" aria-label="Parameter mesin">
    <p>{f.step?'Ulangi latihan untuk mengubah setelan siklus berikutnya.':vacuum?'Atur scraper, homogenizer, dan tekanan absolut.':liquid?'Atur kecepatan agitator, suhu target, dan waktu aduk.':'Pilih ukuran cangkang, takaran isi, dan kecepatan turret untuk latihan.'}</p>
    {profile.params.map(({label,unit,...setting},i)=><div className="lgtc-mixing-stepper" key={label}>
     <span>{label}<strong data-form-value={i}>{formulationNumber({label,unit,...setting},f.values[i])}</strong></span>
     {(['less','more'] as const).map(direction=>{
      const action=formulationAdjust[i][direction];
      return <PremiumActionButton key={direction} data-form-setting={action} aria-label={(direction==='less'?'Kurangi ':'Tambah ')+label.toLowerCase()}
       disabled={!ready||!allowsGalleryCommand(run,action)} onAction={()=>select(action)}>{direction==='less'?'−':'+'}</PremiumActionButton>;
     })}
    </div>)}
    <fieldset className="lgtc-mixing-material"><legend>Kasus latihan</legend>
     {profile.cases.map((label,i)=><PremiumActionButton key={label} data-form-setting={formulationCases[i]} aria-pressed={f.variant===i}
      disabled={!ready||!allowsGalleryCommand(run,formulationCases[i])} onAction={()=>select(formulationCases[i])}>{label}</PremiumActionButton>)}
    </fieldset>
    <small>Gerak model diperlambat agar tiap tahap terlihat. Angka pada panel digunakan untuk latihan.</small>
   </section>}
   {f.view==='guide'&&<section className="lgtc-mixing-details" aria-label="Panduan mesin">
    {profile.guide.map(({title,text})=><div className="lgtc-formulation-lesson" key={title}><h3>{title}</h3><p>{text}</p></div>)}
   </section>}
   <div className="lgtc-mixing-footer">
    {run.running&&f.view!=='controls'&&<PremiumActionButton data-form-control="stop" data-mixing-control="stop" onAction={()=>select('stop')}>Hentikan mesin</PremiumActionButton>}
    <PremiumActionButton onAction={close}>Keluar dari fokus</PremiumActionButton>
   </div>
  </section>
 </div>;
}
