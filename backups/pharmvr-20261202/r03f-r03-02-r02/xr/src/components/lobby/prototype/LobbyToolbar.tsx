import {useEffect,useRef,useState} from 'react';
import {PremiumActionButton} from '../../navigation/PremiumTouchControls';
import {LobbyControlHelp} from './LobbyControlHelp';
import {LobbyFullscreenButton} from './LobbyFullscreenButton';
export type LobbyDestination='learning'|'progress'|'factory';
export type NeutralStep='idle'|'select'|'move'|'return'|'pause'|'resume'|'complete';
export const neutralInstruction:Record<NeutralStep,string>={
  idle:'Kenali kontrol, lalu pilih tujuan Anda. Anda dapat menjeda kapan saja.',
  select:'Pilih bentuk yang menyala. Anda dapat menyentuh tombol Pilih bentuk atau memilih bentuk di ruang.',
  move:'Pindah ke tanda netral yang dekat. Ini hanya latihan penggunaan kontrol.',
  return:'Pilih Kembali untuk kembali ke tempat Anda memulai latihan.',
  pause:'Buka Jeda. Anda dapat beristirahat dan membaca bantuan kontrol di sana.',
  resume:'Pilih Lanjutkan di menu Jeda untuk kembali ke latihan kontrol.',
  complete:'Latihan kontrol selesai. Tidak ada nilai materi yang ditambahkan. Silakan pilih tujuan Anda.',
};
type Props={busy:boolean;reason:string;step:NeutralStep;audioEnabled:boolean;subtitles:boolean;canPause:boolean;caption:string;onUiFocus:()=>void;onEnd:()=>void;
 onDestination:(target:LobbyDestination)=>void;onStart:()=>void;onNeutralAction:()=>void;onPause:()=>void;
 onAudio:()=>void;onSubtitles:()=>void;onSpeak:()=>void;motionPlaying?:boolean;onMotion?:()=>void};
const destinations:[LobbyDestination,string,string,string][]=[
 ['learning','01','Mulai Belajar','Learning Gallery dan Training Center'],
 ['factory','02','Jelajah Pabrik','Factory Lobby dan peta fasilitas'],
 ['progress','03','Progres Saya','Monitor hasil dan aktivitas dari server'],
];
export function LobbyToolbar(p:Props){
 const [open,setOpen]=useState(()=>!window.matchMedia('(max-width:650px),(max-height:560px)').matches),[section,setSection]=useState<'help'|'settings'|'modes'|null>(null);
 const panel=useRef<HTMLElement|null>(null);
 const triggers=useRef<Partial<Record<'help'|'settings'|'modes',HTMLButtonElement|null>>>({});
 useEffect(()=>{if(section){if(panel.current)panel.current.scrollTop=0;panel.current?.querySelector<HTMLElement>('[data-lobby-section-title]')?.focus();}},[section]);
 const closeSection=()=>{const previous=section;setSection(null);requestAnimationFrame(()=>{if(previous)triggers.current[previous]?.focus();});};
 const neutralActive=p.step!=='idle'&&p.step!=='complete';
 const hasPanel=Boolean(open||section||neutralActive||p.step==='complete'||p.reason);
 const panelCaption=p.subtitles&&p.caption&&(section!==null||p.caption!==neutralInstruction[p.step]);
 return <div className="lobby-interface" data-lobby-ui onFocusCapture={p.onUiFocus}>
  <div className="lobby-utility" aria-label="Kontrol lobby">
   <PremiumActionButton onAction={()=>{if(section){setSection(null);setOpen(true);}else setOpen(v=>!v);}} aria-expanded={open&&!section} aria-controls="lobby-destinations">{open&&!section?'Tutup tujuan':'Pilih tujuan'}</PremiumActionButton>
   <PremiumActionButton className="lobby-pause" onAction={p.onPause} disabled={!p.canPause}>Jeda</PremiumActionButton>
   <PremiumActionButton ref={element=>{triggers.current.help=element;}} onAction={()=>setSection(v=>v==='help'?null:'help')} aria-expanded={section==='help'}>Bantuan</PremiumActionButton>
   <PremiumActionButton ref={element=>{triggers.current.settings=element;}} onAction={()=>setSection(v=>v==='settings'?null:'settings')} aria-expanded={section==='settings'}>Audio & tampilan</PremiumActionButton>
  </div>
  {hasPanel&&<aside ref={panel} className={'lobby-panel'+(!open&&!section?' lobby-panel-compact':'')} aria-label="Pilihan Lobby Premium">
   {open&&!section&&<section id="lobby-destinations">
    <div className="lobby-panel-title"><span>LOBBY PREMIUM</span><h1>Pilih perjalanan Anda</h1><p>Langsung pilih dari layar, atau jelajahi ruang di depan Anda.</p></div>
    <nav aria-label="Tiga tujuan utama">
     {destinations.map(([id,n,title,description])=><PremiumActionButton key={id} className="lobby-destination" disabled={p.busy} onAction={()=>p.onDestination(id)}>
      <span className="lobby-destination-number" aria-hidden="true">{n}</span><span><strong>{title}</strong><small>{description}</small></span><span aria-hidden="true">›</span>
     </PremiumActionButton>)}
    </nav>
    <p className="lobby-server-note">Akses, hasil tes, dan progres resmi mengikuti data server.</p>
    <PremiumActionButton ref={element=>{triggers.current.modes=element;}} className="lobby-text-button" onAction={()=>setSection(v=>v==='modes'?null:'modes')} aria-expanded={section==='modes'}>Kenali Belajar, Latihan, dan Asesmen</PremiumActionButton>
   </section>}
   {p.reason&&!section&&<p className="lobby-status" role="status">{p.reason}</p>}
   {!section&&<section className="lobby-neutral" aria-label="Latihan kontrol netral">
    <div><span>ORIENTASI KONTROL</span><small>Tidak dinilai</small></div>
    <p aria-live={p.step==='idle'?'off':'polite'} aria-atomic="true">{neutralInstruction[p.step]}</p>
    {p.step==='idle'?<PremiumActionButton onAction={()=>{p.onStart();setOpen(false);}}>Coba kontrol singkat</PremiumActionButton>:p.step==='complete'?<PremiumActionButton onAction={p.onNeutralAction}>Selesai</PremiumActionButton>:
     <PremiumActionButton disabled={p.step==='resume'} onAction={p.step==='pause'?p.onPause:p.onNeutralAction}>{({select:'Pilih bentuk',move:'Pindah ke tanda',return:'Kembali',pause:'Buka Jeda',resume:'Lanjutkan dari menu Jeda'} as const)[p.step]}</PremiumActionButton>}
    {neutralActive&&<PremiumActionButton className="lobby-text-button lobby-end-control" onAction={p.onEnd}>Akhiri orientasi kontrol</PremiumActionButton>}
    <PremiumActionButton className="lobby-text-button" onAction={p.onSpeak} disabled={!p.audioEnabled}>Ulangi petunjuk Vira</PremiumActionButton>
   </section>}
   {section==='help'&&<section className="lobby-extra" aria-label="Bantuan kontrol"><h2 data-lobby-section-title tabIndex={-1}>Bantuan kontrol</h2><LobbyControlHelp/><PremiumActionButton onAction={closeSection}>Tutup bantuan</PremiumActionButton></section>}
   {section==='modes'&&<section className="lobby-extra" aria-label="Mode kegiatan"><h2 data-lobby-section-title tabIndex={-1}>Tiga cara berkegiatan</h2>
    <dl><dt>Belajar</dt><dd>Demonstrasi dan petunjuk bertahap.</dd><dt>Latihan</dt><dd>Mencoba dengan bantuan sesuai aturan kegiatan.</dd><dt>Asesmen</dt><dd>Instruksi teknis tanpa petunjuk jawaban materi.</dd></dl>
    <p>Mode kegiatan dan hak masuk ditentukan pada modul. Latihan kontrol di lobby bukan asesmen materi.</p><PremiumActionButton onAction={closeSection}>Tutup penjelasan</PremiumActionButton>
   </section>}
   {section==='settings'&&<section className="lobby-extra" aria-label="Audio dan tampilan"><h2 data-lobby-section-title tabIndex={-1}>Audio dan tampilan</h2>
    <PremiumActionButton onAction={p.onAudio} aria-pressed={p.audioEnabled}>Audio {p.audioEnabled?'aktif':'nonaktif'}</PremiumActionButton>
    <PremiumActionButton onAction={p.onSubtitles} aria-pressed={p.subtitles}>Subtitel {p.subtitles?'aktif':'nonaktif'}</PremiumActionButton>
    {p.onMotion&&<PremiumActionButton onAction={p.onMotion} aria-pressed={p.motionPlaying}>Animasi pameran {p.motionPlaying?'aktif':'dijeda'}</PremiumActionButton>}
    <LobbyFullscreenButton/>
    <p>Preferensi tampilan tidak mengubah hak akses, status tes, atau nilai.</p><PremiumActionButton onAction={closeSection}>Selesai</PremiumActionButton>
   </section>}
   {panelCaption&&<p className="lobby-audio-caption" aria-live="off">{p.caption}</p>}
  </aside>}
  {!hasPanel&&p.subtitles&&p.caption&&<span className="arrival-caption" aria-live="off">{p.caption}</span>}
 </div>;
}
