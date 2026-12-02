import {useState,useSyncExternalStore} from 'react';
import {PremiumActionButton,PremiumMoveStick} from '../../components/navigation/PremiumTouchControls';
import {useAppStore} from '../../stores/useAppStore';
import {isPresentationPaused,subscribePresentationPause} from '../player-resume-r01/presentationPause';
import type {QualityRoomPreview} from '../factory-room-review-r01/reviewAccess';
import {useQa,type Mode} from './state';
import {Panel} from './Panels';
import {doors,rooms,type Area} from './layout';
import {evidenceReady,reviewOrder,reviewRequirements,roomScenarios} from './roomScenarios';
import './qa.css';
import './host.css';
import './review.css';

const studyModes: {mode: Mode; name: string; detail: string}[] = [
  {mode:'Training',name:'Belajar',detail:'Panduan dan umpan balik'},
  {mode:'Practice',name:'Latihan',detail:'Petunjuk atas permintaan'},
  {mode:'Assessment',name:'Asesmen draf',detail:'Respons mandiri'},
];

function ReviewMap({area,target,onTarget,onClose}:{
  area:Area; target:Area|null; onTarget:(room:Area)=>void; onClose:()=>void;
}){
 const room=rooms.find(v=>v.id===target);
 return <div className="qa-panel-shade qa-directory-wrap">
  <section className="qa-map qa-directory" role="dialog" aria-modal="true" aria-label="Peta ruang QA">
   <header><div><span className="qa-kicker">Direktori ruang</span><h2>Denah QA</h2></div><button onClick={onClose}>Tutup peta</button></header>
   <div className="qa-directory-body">
    <div className="qa-map-figure">
     <svg viewBox="-14 -13 28 27" role="img" aria-label="Denah dan posisi ruang Quality Assurance">
      <rect x="-13.5" y="-12.5" width="27" height="26" rx=".3" fill="#d5e4e6"/>
      {rooms.map(v=><g key={v.id}>
       <rect x={v.bounds.x0} y={v.bounds.z0} width={v.bounds.x1-v.bounds.x0} height={v.bounds.z1-v.bounds.z0} rx=".12" fill={area===v.id?'#197886':target===v.id?'#f2d6a6':'#f3f7f5'} stroke="#6f9297" strokeWidth=".12"/>
       <text x={(v.bounds.x0+v.bounds.x1)/2} y={(v.bounds.z0+v.bounds.z1)/2} textAnchor="middle" fill={area===v.id?'#fff':'#153642'} fontSize=".72" fontWeight="650">{reviewOrder.indexOf(v.id as typeof reviewOrder[number])+1}</text>
      </g>)}
      {doors.map(v=><line key={v.id} x1={v.x-(v.vertical?0:v.width/2)} x2={v.x+(v.vertical?0:v.width/2)} y1={v.z-(v.vertical?v.width/2:0)} y2={v.z+(v.vertical?v.width/2:0)} stroke="#3495a2" strokeWidth=".28"/>)}
     </svg>
     <p><i/> Posisi Anda <i/> Tujuan</p>
    </div>
    <nav className="qa-map-rooms" aria-label="Pilih ruang tujuan">
     {reviewOrder.map((id,index)=><button key={id} aria-pressed={target===id} onClick={()=>onTarget(id)}>
      <span>{index+1}</span><b>{rooms.find(v=>v.id===id)?.name}</b>{area===id&&<small>Di sini</small>}
     </button>)}
    </nav>
   </div>
   <p className="qa-map-note">{room?'Tujuan berikutnya '+room.name+'. Ikuti koridor dan buka pintu ruang saat dekat.':'Pilih ruang untuk menandainya sebagai tujuan.'}</p>
  </section>
 </div>;
}

export default function HostedOverlay({cue,action,onReturn,map,setMap,onStart,onAudio,audioMuted,previewMode}:{
 previewMode?:QualityRoomPreview['mode'];cue:string;action:()=>void;onReturn:()=>void;map:boolean;
 setMap:(open:boolean)=>void;onStart:(mode:Mode)=>void;onAudio:()=>void;audioMuted:boolean;
}){
 const q=useQa(),[mode,setMode]=useState<Mode>('Training'),[target,setTarget]=useState<Area|null>(null);
 const free=previewMode==='free';
 const paused=useSyncExternalStore(subscribePresentationPause,isPresentationPaused);
 const room=rooms.find(room=>room.id===q.area);
 const destination=rooms.find(room=>room.id===target);
 const count=q.case?reviewRequirements.filter(item=>evidenceReady(q.case!,item.step)).length:0;
 const size=reviewRequirements.length;
 return <main className="qa-app qa-hosted qa-r02" data-lobby-ui data-qa-host="canonical" data-preview-mode={previewMode} data-paused={paused}
  onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
  <header className="qa-header">
   <img src="/assets/logo.png" alt="PharmVR"/><div><b>Quality Assurance</b><span>QA-001 · SIM-TAB-001</span></div><nav>
    <button disabled={Boolean(q.activePanel)} onClick={()=>setMap(!map)} aria-expanded={map}>Peta</button>
    <button onClick={onAudio} aria-pressed={!audioMuted} aria-label={audioMuted?'Aktifkan audio':'Matikan audio'}>Audio</button>
    <button aria-label="Kembali ke Factory" onClick={onReturn}>Kembali ke Factory</button>
   </nav>
  </header>
  {!q.started&&!map&&<div className="qa-welcome"><section>
   <span className="qa-kicker">{free?'Jelajah bebas':previewMode?'Dengan skenario':'Latihan QA-001'}</span>
   <h1>Telusuri bukti.<br/>Kaji keputusan bets.</h1>
   <p>{free?'Masuk, dekati meja kerja, lalu coba alat dan pilih kasus yang ingin dipelajari.':'Masuki tujuh ruang kerja QA. Telaah kasus tablet SIM-TAB-001, jalankan peralatan demonstrasi, dan tentukan rekomendasi berdasarkan bukti.'}</p>
   {!previewMode&&<div className="qa-modes">{studyModes.map(item=><button key={item.mode} aria-pressed={mode===item.mode} onClick={()=>setMode(item.mode)}><b>{item.name}</b><small>{item.detail}</small></button>)}</div>}
   <div className="qa-start-row">
    <button className="qa-primary qa-enter" disabled={!q.ready||q.busy} onClick={()=>onStart(mode)}>{q.ready?(free?'Masuk ke ruang QA':previewMode?'Mulai skenario QA':'Mulai latihan QA'):'Menyiapkan ruangan…'}</button>
    <small>Simulasi lokal · Bets latihan</small>
   </div>
   {q.error&&<p className="qa-error" role="alert">{q.error}</p>}
  </section></div>}
  {q.started&&!q.activePanel&&!map&&<>
   <aside className="qa-location">
    <span className="qa-kicker">{free?'Jelajah bebas':q.case?.status==='HOLD'?'Bets tertahan':'Penelaahan bets'}</span>
    <h2>{room?.name??'Koridor QA'}</h2>
    {destination&&destination.id!==q.area?<small>Tujuan • {destination.short}</small>:!free&&<small>{count}/{size} kelompok bukti ditelaah</small>}
   </aside>
   <div className="qa-cue"><PremiumActionButton onAction={action} disabled={q.paused}><kbd>E</kbd>{cue}</PremiumActionButton></div>
   <PremiumMoveStick className="qa-stick" locked={q.paused||paused} onMove={value=>useAppStore.setState({joystickMove:{x:value.x,y:-value.y}})}/>
   <footer className="qa-footer"><span>Berjalan dengan WASD atau joystick · Geser untuk melihat</span><span>QA-001 · Simulasi</span></footer>
  </>}
  <Panel/>
  {map&&<ReviewMap area={q.area} target={target} onTarget={setTarget} onClose={()=>setMap(false)}/>}
 </main>;
}
