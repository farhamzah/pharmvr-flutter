import {useLayoutEffect,useRef} from 'react';
import {PremiumActionButton} from '../../components/navigation/PremiumTouchControls';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import type {SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {allowsGalleryCommand,type GalleryRun,type MachineCommand} from './galleryEquipment';
import {
 isMixingKind,mixingDuration,mixingKinds,mixingInstruction,mixingMaterials,mixingPages,mixingParameters,mixingSpread,mixingStations,mixingStatus,mixingSteppers,
 type MixingReadings,
} from './galleryMixing';

function Distribution({reading}:{reading:MixingReadings}){
 const spread=mixingSpread(reading.blue);
 return <section className="lgtc-mixing-distribution" aria-label="Sebaran warna simulasi">
  <h3>Sebaran granul</h3>
  <p>Persentase granul biru di tiga bagian hamparan.</p>
  <div className="lgtc-mixing-samples">
   {reading.blue.map((blue,index)=><div key={index} aria-label={`Bagian ${index+1}, awal ${reading.initialBlue[index]} persen, sekarang ${blue} persen biru`}>
    <span>Bagian {index+1}</span>
    <strong>{blue}%</strong>
    <div className="lgtc-mixing-colors" aria-hidden="true"><i style={{width:blue+'%'}}/></div>
    <small>Awal {reading.initialBlue[index]}%</small>
   </div>)}
  </div>
  <p><strong>Selisih antarbagian {mixingSpread(reading.initialBlue)} → {spread} poin.</strong> Selisih lebih kecil berarti warna lebih merata dalam simulasi.</p>
 </section>;
}

export function GalleryMixingPanel({state,actions,select,close,pause,canPause,ready,reading}:{
 state:GalleryRun;actions:SpatialAction[];select:(action:MachineCommand)=>void;close:()=>void;pause:()=>void;canPause:boolean;ready:boolean;reading?:MixingReadings;
}){
 useLobbyDialogFocus(true,'.lgtc-mixing-panel');
 const kind=isMixingKind(state.device)?state.device:undefined;
 const station=kind?mixingStations[kind]:undefined;
 const view=state.mixingPage??'controls',settings=mixingParameters(state);
 const panel=useRef<HTMLElement>(null);
 useLayoutEffect(()=>{if(panel.current)panel.current.scrollTop=0;},[kind,view]);
 const rounds=reading?.turns??0,target=rounds>0?reading?.targetTurns??settings.turns:settings.turns;
 const next=state.running?'stop':!state.powered?'power':state.sampleUsed?
  state.guardClosed?'guard':state.clamped?'clamp':'mixing-unload':
  !state.sample?state.guardClosed?'guard':'load':!state.clamped?state.guardClosed?'guard':'clamp':state.guardClosed?'start':'guard';
 return <div className="lgtc-mixing-dock">
  <section ref={panel} className="lgtc-mixing-panel" role="dialog" aria-modal="true" aria-label="Praktik Final Mixing" data-lobby-dialog data-presentation-menu
   onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
   <header className="lgtc-mixing-header">
    <div><p>Final Mixing</p><h2>{station?.name??'Pilih mesin'}</h2></div>
    <div className="lgtc-mixing-header-actions">
     {canPause&&<PremiumActionButton onAction={pause}>Jeda</PremiumActionButton>}
     <PremiumActionButton aria-label="Kembali ke Galeri" onAction={close}>×</PremiumActionButton>
    </div>
   </header>
   {!station?<div className="lgtc-mixing-choose">
    {mixingKinds.map(device=><PremiumActionButton key={device} onAction={()=>select(mixingStations[device].select)}>
     <strong>{mixingStations[device].name}</strong>
     <span>{device==='ibc'?'Bin lepas-pasang':device==='drum'?'Drum dengan penjepit':'Wadah dengan dua lengan'}</span>
    </PremiumActionButton>)}
   </div>:<>
    <nav className="lgtc-mixing-tabs" aria-label="Panel mesin">
     {mixingPages.map(item=><PremiumActionButton key={item.id} aria-pressed={view===item.page} disabled={!ready} onAction={()=>select(item.id)}>{item.label}</PremiumActionButton>)}
    </nav>
    {view==='controls'&&<>
     <div className="lgtc-mixing-status" data-running={state.running} role="status">
      <strong>{ready?mixingStatus(state):'Menyiapkan mesin…'}</strong>
      {ready&&<span>{mixingInstruction(state)}</span>}
     </div>
     <div className="lgtc-mixing-readout">
      <span><b>{settings.fill}%</b> isi</span><span><b>{settings.rpm}</b> rpm</span>
      <span><b data-mixing-turns>{rounds.toLocaleString('id-ID',{maximumFractionDigits:1})}</b> / {target} putaran</span>
     </div>
     {(state.sample||state.mixingDischarged)&&<progress className="lgtc-mixing-progress" max={target} value={rounds} aria-label="Putaran yang sudah dilakukan"/>}
     <dl className="lgtc-mixing-checks">
      <div><dt>Pelindung</dt><dd>{state.guardClosed?'Tertutup':'Terbuka'}</dd></div>
      <div><dt>Bahan</dt><dd>{state.sample?settings.material==='uniform'?'Seukuran':'Halus + kasar':state.mixingDischarged?'Dikeluarkan':'Kosong'}</dd></div>
      <div><dt>Pengunci</dt><dd>{state.clamped?'Terkunci':'Terlepas'}</dd></div>
     </dl>
     <div className="lgtc-mixing-actions" aria-label="Kontrol mesin">
      {actions.map(a=><PremiumActionButton key={a.id} onAction={a.run} disabled={a.disabled}
       data-mixing-control={a.id} data-next={a.id===next&&!a.disabled}
       aria-pressed={a.id==='mixing-cutaway'?Boolean(state.mixingCutaway):a.id==='mixing-sound'?Boolean(state.soundEnabled):undefined}>{a.label}</PremiumActionButton>)}
     </div>
     {state.sample&&state.mixingCutaway&&<p className="lgtc-mixing-note">Panah mengikuti arah gerak granul. Biru dan emas membantu Anda melihat pertukaran posisi.</p>}
    </>}
    {view==='parameters'&&<section className="lgtc-mixing-details" aria-label="Parameter pencampuran">
     <p>{state.running||state.mixingParking?'Hentikan mesin dan tunggu posisi bongkar untuk mengubah setelan.':state.sample?'Keluarkan isi wadah untuk mengubah volume dan jenis granul.':'Atur volume dan jenis granul sebelum mengisi wadah.'}</p>
     {mixingSteppers.map(({field,label,unit,less,more})=><div className="lgtc-mixing-stepper" key={field}>
      <span>{label}<strong data-mixing-value={field}>{settings[field]}{unit==='%'?'%':` ${unit}`}</strong></span>
      <PremiumActionButton data-mixing-setting={less} aria-label={`Kurangi ${label.toLowerCase()}`} disabled={!ready||!allowsGalleryCommand(state,less)} onAction={()=>select(less)}>−</PremiumActionButton>
      <PremiumActionButton data-mixing-setting={more} aria-label={`Tambah ${label.toLowerCase()}`} disabled={!ready||!allowsGalleryCommand(state,more)} onAction={()=>select(more)}>+</PremiumActionButton>
     </div>)}
     <p>Perkiraan durasi pada kecepatan target <strong>{mixingDuration(settings)} detik</strong>. Mesin berhenti otomatis saat target putaran tercapai.</p>
     <fieldset className="lgtc-mixing-material">
      <legend>Granul latihan</legend>
      {mixingMaterials.map(({id,value,label})=><PremiumActionButton key={id} data-mixing-setting={id} aria-pressed={settings.material===value}
       disabled={!ready||!allowsGalleryCommand(state,id)} onAction={()=>select(id)}>{label}</PremiumActionButton>)}
     </fieldset>
     <p>{settings.material==='uniform'?'Dua warna, dengan ukuran granul yang serupa. Mulai dari dua kelompok terpisah.':'Granul biru lebih halus dan granul emas lebih kasar. Amati apakah kelompok ukuran tetap tersebar.'}</p>
     <small>Isi menentukan ruang untuk granul jatuh. Kecepatan mengubah cara hamparan terangkat. Target putaran menentukan berapa kali pola aliran berulang. Setelan berlaku untuk latihan.</small>
    </section>}
    {view==='distribution'&&<>
     <div className="lgtc-mixing-readout"><span><b>{rounds.toLocaleString('id-ID',{maximumFractionDigits:1})}</b> / {target} putaran</span></div>
     {reading&&(state.sample||state.mixingDischarged)?<Distribution reading={reading}/>:<p className="lgtc-mixing-note">Isi wadah untuk melihat sebaran awal, lalu jalankan mixer untuk mengamati perubahannya.</p>}
     {state.sample&&<p className="lgtc-mixing-note">{state.mixingCutaway?'Panah mengikuti arah gerak granul di bagian dalam wadah.':'Pilih Lihat bagian dalam di Kontrol untuk mengamati gerakan granul.'}</p>}
     {state.running&&<div className="lgtc-mixing-actions lgtc-mixing-footer"><PremiumActionButton data-mixing-control="stop" onAction={()=>select('stop')}>Hentikan mesin</PremiumActionButton></div>}
    </>}
    {view==='guide'&&<section className="lgtc-mixing-details" aria-label="Panduan pencampuran">
     <h3>Prinsip pencampuran</h3><p>{station.principle}</p>
     <h3>Pilihan bahan</h3><p>{station.material}</p>
     <h3>Coba bandingkan</h3><p>{station.exercise}</p>
     <small>Butiran diperbesar agar alirannya terlihat. Pada produksi, homogenitas campuran dinilai melalui pengujian yang divalidasi.</small>
    </section>}
    <div className="lgtc-mixing-footer">
     <PremiumActionButton onAction={()=>select('mixing-overview')}>Pilih mesin lain</PremiumActionButton>
     <PremiumActionButton onAction={close}>Keluar dari fokus</PremiumActionButton>
    </div>
   </>}
  </section>
 </div>;
}
