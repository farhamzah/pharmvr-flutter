import { runtimeConfig } from '../../core/config/runtime';
import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Html} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import {useAppStore} from '../../stores/useAppStore';
import {LOBBY_CANONICAL_SCENES,LOBBY_ORIENTATION_SCENES,LOBBY_SUPPORT_SCENES,MAP_LABELS} from './lobbyCatalog';
import {LobbyStatus,LobbyReadiness} from './lobbyAccess';
import {CanvasSign} from './AtriumPrimitives';
import UnifiedInteractable from '../navigation/UnifiedInteractable';
import {useLobbyComfort} from './lobbyComfort';
import {useLobbyAmbient} from './LobbyAudioToggle';
import {LOBBY_PRESENTATION_STATUS as LOBBY_STATUS_LABEL,MAP_TITLE,MAP_DISCLAIMER} from './lobbyPresentation';
import './LobbyOrientation.css';
export type LobbyTab='welcome'|'map'|'guide'|'help'|'resources'|null;
export const LOBBY_GUIDE=[
 ['Selamat datang di atrium','Kenali lingkungan belajar farmasi industri. Anda menentukan kapan mulai dan ke mana menjelajah.'],
 ['Lihat pabrik secara utuh','Maket di tengah atrium memuat 13 ruang pembelajaran, dari area personel hingga bahan baku dan produk jadi. Pilih bangunan untuk melihat detail.'],
 ['Kenali aktivitas belajar','Materi, pre-test, simulasi VR, serta post-test dan tinjauan tersedia melalui alur aplikasi utama. Aktivitas berikutnya mengikuti kesiapan akun.'],
 ['Temui VIRA','Panduan orientasi ini adalah skrip tetap. Percakapan VIRA memakai basis pengetahuan yang sudah tersedia; bukan pengesahan SOP atau keputusan QA.'],
 ['Bergerak dengan nyaman','W A S D atau joystick sentuh untuk bergerak. Geser area kosong untuk melihat. Pilih penanda lantai untuk berpindah. Bantuan dan keluar selalu tersedia.'],
];
const mainApp=String(runtimeConfig.mainAppBaseUrl).replace(/\/$/,'');
function BodyPortal({children}:{children:React.ReactNode}){return createPortal(children,document.body);}
export type OrientationProps={tab:LobbyTab;setTab:(v:LobbyTab)=>void;selected:string;onSelect:(s:string)=>void;statuses:Record<string,LobbyStatus>;readiness?:LobbyReadiness;action?:'start'|'resume'|null;onCheck:()=>void;onEnter:()=>void;message:string;busy:boolean;onReport:()=>void;onResource:(s:'cpob'|'framework'|null)=>void};
export function LobbyOrientation(p:OrientationProps){
 const{isPresenting}=useXR();const platform=useAppStore(s=>s.platform);const[step,setStep]=useState(0),[menu,setMenu]=useState(false),[directory,setDirectory]=useState(true),[seated,setSeated]=useState(false);const[stick,setStick]=useState({x:0,y:0});const joy=useRef<HTMLDivElement>(null),close=useRef<HTMLButtonElement>(null);const [orienting,setOrienting]=useState(false);const returnFocus=useRef<HTMLElement|null>(null),wasOpen=useRef(false);const pref=useLobbyComfort();const audio=useLobbyAmbient();
 const route=LOBBY_CANONICAL_SCENES.find(r=>r.sceneId===p.selected)??[...LOBBY_ORIENTATION_SCENES,...LOBBY_SUPPORT_SCENES].find(r=>r.sceneId===p.selected);const status=p.statuses[p.selected]??'unknown';
 useEffect(()=>{document.body.dataset.phvrLobby=isPresenting?'xr':'screen';return()=>{delete document.body.dataset.phvrLobby;};},[isPresenting]);
 useEffect(()=>{const open=()=>{p.setTab('guide');setStep(0);};window.addEventListener('phvr-lobby-guide',open);return()=>window.removeEventListener('phvr-lobby-guide',open);},[p.setTab]);
 const stop=()=>{setStick({x:0,y:0});useAppStore.setState({joystickMove:{x:0,y:0}});};
 const open=(tab:LobbyTab)=>{
   if(tab&&!p.tab&&!menu)returnFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
   if(tab==='welcome'){setOrienting(false);setStep(0);}if(tab==='map')setDirectory(true);
   setMenu(false);p.setTab(tab);
 };
 useEffect(()=>{
   const active=!!p.tab||menu;if(isPresenting)return;
   if(active){
     if(!wasOpen.current&&!returnFocus.current&&document.activeElement instanceof HTMLElement)returnFocus.current=document.activeElement;
     // Release existing input, then shield only the Lobby UI; no locomotion engine changes.
     for(const key of ['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Shift'])document.dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true}));
     window.dispatchEvent(new Event('blur'));stop();
     requestAnimationFrame(()=>{if(p.tab)close.current?.focus();else document.querySelector<HTMLButtonElement>('.atrium-menu button')?.focus();});
   }else if(wasOpen.current){
     const target=returnFocus.current;
     (target?.isConnected&&target.matches('button,a,input')?target:document.querySelector<HTMLElement>('[data-lobby-map-trigger]'))?.focus();returnFocus.current=null;
   }
   wasOpen.current=active;
   const shield=(e:KeyboardEvent)=>{if(!active)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();open(null);}else if(/^(w|a|s|d|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Shift)$/i.test(e.key))e.stopPropagation();};
   document.addEventListener('keydown',shield,true);window.addEventListener('blur',stop);
   return()=>{document.removeEventListener('keydown',shield,true);window.removeEventListener('blur',stop);stop();};
 },[p.tab,menu,isPresenting]);
 useEffect(()=>{
   if(isPresenting)return;
   const ui=document.querySelector<HTMLElement>('[data-lobby-ui]'),header=document.querySelector('.atrium-header'),nav=document.querySelector('.atrium-quick');
   if(!ui||!header||!nav)return;
   const measure=()=>{ui.style.setProperty('--panel-top',`${header.getBoundingClientRect().bottom+12}px`);ui.style.setProperty('--nav-height',`${nav.getBoundingClientRect().height+28}px`);};
   const observer=new ResizeObserver(measure);observer.observe(header);observer.observe(nav);measure();window.addEventListener('resize',measure);
   return()=>{observer.disconnect();window.removeEventListener('resize',measure);};
 },[isPresenting]);
 const choose=(id:string)=>{p.onSelect(id);setDirectory(false);requestAnimationFrame(()=>document.querySelector<HTMLElement>('[data-room-heading]')?.focus());};
 const approach=(position:[number,number,number],facing=0)=>{useAppStore.getState().setTeleportDestination(position,facing);p.setTab(null);};
 const selectNext=(delta:number)=>{const i=Math.max(0,LOBBY_CANONICAL_SCENES.findIndex(r=>r.sceneId===p.selected));p.onSelect(LOBBY_CANONICAL_SCENES[(i+delta+13)%13].sceneId);};
 const progressGuide=()=>{if(step===LOBBY_GUIDE.length-1){p.setTab(null);setStep(0);}else setStep(v=>v+1);};
 const move=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect();let x=(e.clientX-r.x-r.width/2)/32,y=-(e.clientY-r.y-r.height/2)/32;const length=Math.hypot(x,y);if(length>1){x/=length;y/=length;}setStick({x,y});useAppStore.setState({joystickMove:{x,y}});};
 const entryLabel=p.action==='resume'?'Lanjutkan VR':'Mulai VR';
 const canEnter=p.action==='start'||p.action==='resume';
 if(isPresenting){const y=seated?1.15:1.55;const position:[number,number,number]=p.tab==='guide'?[4.5,y,-1.2]:p.tab==='map'?[0,y,1.8]:[-3.9,y,3.2];const button=(id:string,text:string,action:()=>void,x:number,z:number)=><group key={id} position={[x,z,.04]}><UnifiedInteractable id={id} label={text} onSelect={action} dwellMs={2200}><CanvasSign text={text} width={.86} height={.22}/></UnifiedInteractable></group>;
  return <group position={position}><CanvasSign text={p.tab==='map'?MAP_LABELS[p.selected]||route?.title||'Peta':p.tab==='guide'||p.tab==='welcome'?LOBBY_GUIDE[step][0]:'PharmVR • Bantuan'} sub={p.tab==='map'?LOBBY_STATUS_LABEL[status]:p.tab?'Panduan skrip • pilih sendiri untuk lanjut':'Buka panduan, peta, atau kembali'} width={2.3} height={.64}/>
   {(p.tab==='welcome'||p.tab==='guide')&&<CanvasSign text={LOBBY_GUIDE[step][1]} width={2.3} height={.55} wrap position={[0,-.61,0]}/>}
   <group position={[0,p.tab==='welcome'||p.tab==='guide'?-1.05:-.55,0]}>{p.tab==='map'?<>{button('lobby-map-prev','Sebelumnya',()=>selectNext(-1),-.5,0)}{button('lobby-map-next','Berikutnya',()=>selectNext(1),.5,0)}{button('lobby-map-entry',canEnter?entryLabel:'Periksa akses',canEnter?p.onEnter:p.onCheck,0,-.28)}</>:p.tab==='guide'||p.tab==='welcome'?<>{button('lobby-orientation-next',step===4?'Selesai':'Lanjut',progressGuide,.5,0)}{button('lobby-guide-cancel','Lewati / tutup',()=>open(null),-.5,0)}</>:<>{button('lobby-xr-guide','Panduan',()=>open('guide'),-.5,0)}{button('lobby-xr-map','Peta',()=>open('map'),.5,0)}{button('lobby-xr-comfort',pref.teleportOnly?'Mode: teleport':'Mode: berjalan',()=>pref.setTeleportOnly(!pref.teleportOnly),-.5,-.28)}{button('lobby-xr-height',seated?'Panel: duduk':'Panel: berdiri',()=>setSeated(v=>!v),.5,-.28)}{button('lobby-xr-audio',audio.on?'Audio mati':'Audio aktif',audio.toggle,-.5,-.56)}{button('lobby-xr-exit','Keluar',()=>window.location.assign(mainApp),.5,-.56)}</>}
   {p.tab&&button('lobby-xr-menu','Kembali ke menu',()=>open(null),0,-.86)}</group>
   {p.message&&<CanvasSign text={p.message} width={2.3} height={.3} position={[0,-1.6,0]}/>}
  </group>;
 }
 return <Html><BodyPortal><div className="phvr-lobby-ui" data-lobby-ui data-panel-open={!!p.tab||menu} onTouchStart={e=>e.stopPropagation()} onTouchMove={e=>e.stopPropagation()} style={{pointerEvents:p.tab||menu?'auto':undefined}} onPointerDown={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape')open(null);e.stopPropagation();}}>
  <header className="atrium-header"><img src="/assets/logo.png" alt="PharmVR"/><div>PharmVR<small>EXPERIENCE ATRIUM</small></div><button aria-expanded={menu} aria-controls="atrium-menu" onClick={()=>{returnFocus.current=document.activeElement as HTMLElement;setMenu(v=>!v);p.setTab(null);}}>Menu</button><a href={mainApp}>Keluar ↗</a></header>
  <nav className="atrium-quick" aria-label="Navigasi atrium">
   <button data-lobby-map-trigger aria-pressed={p.tab==='map'} onClick={()=>open('map')}>{MAP_TITLE}</button>
   <button aria-pressed={p.tab==='guide'} onClick={()=>open('guide')}>Panduan VIRA</button>
   <button aria-pressed={p.tab==='help'} onClick={()=>open('help')}>Bantuan</button>
   <button aria-pressed={p.tab==='welcome'} onClick={()=>open('welcome')}>Orientasi</button>
  </nav>
  {menu&&<nav id="atrium-menu" className="atrium-menu" aria-label="Menu atrium">{([['welcome','Mulai orientasi'],['map','Peta 13 ruang'],['guide','Panduan VIRA'],['resources','Sumber belajar'],['help','Bantuan']] as const).map(([id,label])=><button key={id} onClick={()=>open(id)}>{label}</button>)}<button onClick={()=>setMenu(false)}>Tutup menu</button></nav>}
  {p.tab&&<section className={'atrium-panel atrium-'+p.tab+(p.tab==='welcome'&&!orienting?' atrium-arrival':'')} role="region" aria-label="Panel tugas atrium"><header><span>{p.tab==='map'?MAP_TITLE:p.tab==='resources'?'Sumber belajar':p.tab==='help'?'Bantuan':'Orientasi atrium'}</span><button ref={close} aria-label="Tutup panel" onClick={()=>open(null)}>×</button></header><div className="atrium-panel-scroll">
   {p.tab==='welcome'&&!orienting?<><small className="atrium-eyebrow">SELAMAT DATANG DI PHARMVR</small><h1>Kenali 13 ruang dan cara menjelajah.</h1><p>Pilih panduan singkat atau langsung jelajahi maket skematis.</p><div className="atrium-actions"><button className="primary" onClick={()=>{setStep(0);setOrienting(true);}}>Mulai orientasi</button><button onClick={()=>open(null)}>Langsung jelajah</button></div></>:
   (p.tab==='welcome'||p.tab==='guide')&&<><small className="atrium-eyebrow">Langkah panduan {step+1} dari 5 · skrip orientasi</small><h1>{LOBBY_GUIDE[step][0]}</h1><p>{LOBBY_GUIDE[step][1]}</p><div className="atrium-actions"><button className="primary" onClick={progressGuide}>{step===4?'Selesai panduan':'Lanjut'}</button><button onClick={()=>open(null)}>Lewati</button>{step>0&&<button onClick={()=>setStep(v=>v-1)}>Kembali</button>}</div>{p.tab==='guide'&&<div className="atrium-chat-choice"><h2>Percakapan VIRA</h2><p>Panduan di atas adalah skrip tetap. Percakapan memakai basis pengetahuan yang tersedia; bukan pengesahan SOP, izin akses atau skor.</p><button onClick={()=>{open(null);useAppStore.getState().setViraChatOpen(true);}}>Buka percakapan</button><small>Opsional. Tidak ada pesan atau mikrofon yang diaktifkan otomatis.</small></div>}</>}
   {p.tab==='map'&&<><small>{MAP_DISCLAIMER}</small><div className="atrium-scene-heading"><span data-room-number>{String(Math.max(0,LOBBY_CANONICAL_SCENES.findIndex(r=>r.sceneId===p.selected))+1).padStart(2,'0')}</span><div><small>Ruang dipilih · bukan progres belajar</small><h1 data-room-heading tabIndex={-1}>{route?.title??p.selected}</h1></div></div><p className={'atrium-status status-'+status} data-status={status} aria-live="polite">{LOBBY_STATUS_LABEL[status]}</p><p>{p.selected==='raw_material_warehouse'?'Gudang bahan baku sebelum weighing / dispensing.':p.selected==='warehouse'?'Finished Goods Warehouse: staging / transfer produk jadi setelah pengemasan. Bukan gudang bahan baku.':'Nomor pada maket mengikuti urutan orientasi. Akses setiap ruang diperiksa secara terpisah.'}</p>
    <div className="atrium-actions"><button aria-label="Ruang sebelumnya" onClick={()=>selectNext(-1)}>←</button><button aria-label="Ruang berikutnya" onClick={()=>selectNext(1)}>→</button><button aria-expanded={directory} onClick={()=>setDirectory(v=>!v)}>{directory?'Tutup direktori':'Buka direktori 13 ruang'}</button></div>
    {directory&&<ol className="atrium-directory" aria-label="Direktori 13 ruang">{LOBBY_CANONICAL_SCENES.map((r,i)=><li key={r.sceneId}><button data-scene-choice={r.sceneId} aria-pressed={r.sceneId===p.selected} onClick={()=>choose(r.sceneId)}><b>{String(i+1).padStart(2,'0')} · {r.title}</b><small>{LOBBY_STATUS_LABEL[p.statuses[r.sceneId]??'unknown']}</small></button></li>)}</ol>}
    <div className="atrium-actions"><button disabled={p.busy} className="primary" onClick={canEnter?p.onEnter:p.onCheck}>{p.busy?'Memeriksa…':canEnter?entryLabel:'Periksa akses'}</button><button onClick={()=>approach([0,1.65,2.8])}>Dekati maket</button></div><small>Gunakan direktori jika bangunan tertutup perspektif. Pilihan ruang tidak membuka izin atau menyelesaikan aktivitas.</small></>}
   {p.tab==='help'&&<><h1>Jelajahi dengan nyaman.</h1><p><b>Laptop:</b> W A S D untuk berjalan; seret ruang kosong atau panah untuk melihat. Tab, Enter dan Space untuk kontrol; Escape menutup panel.</p><p><b>HP:</b> joystick untuk berjalan; geser area kosong untuk melihat. Lepas atau batalkan sentuhan untuk berhenti.</p><p>Gerak dunia dihentikan selama panel layar dibuka. Direktori tersedia untuk tampilan rendah atau sempit.</p><label><input type="checkbox" checked={pref.teleportOnly} onChange={e=>pref.setTeleportOnly(e.target.checked)}/> Hanya perpindahan titik / teleport</label><label><input type="checkbox" checked={pref.slow} onChange={e=>pref.setSlow(e.target.checked)}/> Kecepatan berjalan tenang</label><button onClick={audio.toggle} disabled={!audio.available}>{!audio.available?'Audio tidak tersedia':audio.on?'Matikan audio suasana':'Aktifkan audio suasana'}</button><small>Audio opsional; tidak aktif otomatis.{audio.muted?' Master sedang mute.':''}</small><button onClick={()=>approach([0,1.65,6.2])}>Kembali ke pintu masuk</button><button onClick={()=>open('welcome')}>Ulangi orientasi</button></>}
   {p.tab==='resources'&&<><h1>Sumber belajar</h1><p>Materi, kesiapan dan hasil resmi dikelola aplikasi utama.</p><a className="atrium-link" href={`${mainApp}/#/education`} target="_blank" rel="noreferrer">Materi pembelajaran ↗</a><button onClick={p.onReport}>Laporan belajar</button><button onClick={()=>{p.onResource('cpob');open(null);}}>Panel CPOB / GMP yang tersedia</button><button onClick={()=>{p.onResource('framework');open(null);}}>Kerangka pembelajaran</button><button onClick={()=>p.onResource(null)}>Tutup panel sumber 3D</button><h2>Orientasi & pelatihan</h2>{LOBBY_ORIENTATION_SCENES.map(r=><button key={r.sceneId} onClick={()=>p.onSelect(r.sceneId)}>{r.title}</button>)}<h2>Ruang pendukung · noncanonical</h2>{LOBBY_SUPPORT_SCENES.map(r=><button key={r.sceneId} onClick={()=>p.onSelect(r.sceneId)}>{r.title}</button>)}</>}
   {p.message&&<p className="atrium-feedback" role="status">{p.message}</p>}
  </div></section>}
  {platform==='mobile'&&!p.tab&&!menu&&!pref.teleportOnly&&<div className="atrium-joystick" ref={joy} role="group" aria-label="Joystick gerak" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e);}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e);}} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}><span style={{transform:`translate(${stick.x*29}px,${-stick.y*29}px)`}}/><small>GERAK</small></div>}
  {!p.tab&&!menu&&<p className="atrium-hint">{platform==='mobile'?'Geser ruang kosong untuk melihat':'W A S D · berjalan / seret · melihat'}</p>}
 </div></BodyPortal></Html>;
}
