import {useEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import Target from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useAppStore} from '../../stores/useAppStore';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {b07Hardware,b07Zones,type B07ZoneId,type B07Zone} from '../rd-complex-r01/B07Zones';
import {getPilotMode,setPilotMode,requestPilotStation} from '../particle-b02/pilotStations';
import {addNote,byId,lotSummary,projects,readNotes,type Note,type ProjectId,type TrialSnapshot} from './projects';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import type {Mode} from '../tablet-b03/trial';
import {enterNote} from '../particle-b02/spatialNotes';
import {navigationPolicy} from '../rd-complex-r01/layout';
import {pressPlace,zoneNames} from '../rd-tablet-entry/places';
import {startGuide} from '../rd-tablet-entry/GuideMap';
import {learningChoices,pressName} from '../rd-tablet-entry/press';
import './desk.css';

const equipment={
 prep:[],wet:[['hsg','High-shear granulator'],['cw','Conical mill'],['fbd','Fluid-bed dryer']],
 dry:[['bt','Roller compactor'],['hw','Hammer mill'],['as','Analytical sieve shaker']],
 tablet:[['lm','Laboratory blender'],['xl',pressName]],capsule:[['sa','Capsule filler semiotomatis'],['aft','Capsule filler otomatis']],
 coating:[['film','Film coater'],['sugar','Sugar coating pan']],particle:[['wurster','Fluid bed Wurster'],['spray','Spray dryer']],sampling:[['as','Analytical sieve shaker']]
} as const;
const cases={wet:'particle',dry:'particle',tablet:'tablet',capsule:'capsule',coating:'coating',particle:'engineering',sampling:'particle'} as const;
const zoneName=(id:B07ZoneId)=>zoneNames[id];
type Tab='project'|'zones'|'eln'|'press';
export default function ProjectDesk({travel}:{travel:(id:B07ZoneId|'reception',view?:Pick<B07Zone,'position'|'yaw'|'pitch'>)=>boolean}){
 const q=useRd(s=>({panel:s.panel,area:s.area,ready:s.ready,paused:s.paused,hud:s.hudOpen})),vr=useXR().isPresenting,cardboard=useAppStore(s=>s.platform==='cardboard');
 const spatial=vr||cardboard,shown=q.panel==='pilot-project';
 const [tab,setTab]=useState<Tab>('project'),[project,setProject]=useState<ProjectId>('wet'),[zone,setZone]=useState<B07ZoneId|null>(null);
 const [objective,writeObjective]=useState(''),[source,writeSource]=useState(''),[attach,setAttach]=useState(false),[live,setLive]=useState<TrialSnapshot|null>(null);
 const [notes,setNotes]=useState<Note[]>([]),[message,status]=useState(''),[busy,setBusy]=useState(false);
 const saving=useRef(false);
 const [mode,showMode]=useState<Mode>(getPilotMode);
 const [spatialPage,turn]=useState<'project'|'selection'|'all'|'mode'>('project');
 useEffect(()=>{const changed=()=>showMode(getPilotMode());window.addEventListener('pharmvr:pilot-mode',changed);return()=>window.removeEventListener('pharmvr:pilot-mode',changed);},[]);
 const selected=byId(project)!;
 useLobbyDialogFocus(shown&&!spatial,'[data-b07-dialog]');
 function load(){try{setNotes(readNotes());setLive(lotSummary());}catch(e){status((e as Error).message);setLive(null);}}
 function open(next:Tab){if(!rdCanInput()||useRd.getState().hudOpen)return;status('');setTab(next);turn(next==='project'?'project':'all');if(next==='eln')load();useRd.getState().open('pilot-project');}
 useEffect(()=>{const f=()=>open('eln');window.addEventListener('pharmvr:b07-eln',f);return()=>window.removeEventListener('pharmvr:b07-eln',f);},[]);
 const [approaching,setApproaching]=useState(false);
 const transition=useRef<number>();
 useEffect(()=>()=>window.clearTimeout(transition.current),[]);
 function canApproach(){
   const s=useRd.getState();
   return s.area==='pilot'&&navigationPolicy(()=>false).canRelocate!(s.pose,pressPlace.stop);
 }
 function findPress(){startGuide(pressPlace);}
 function approachPress(){
   if(approaching||spatial||!rdCanInput())return;
   if(!canApproach()){findPress();return;}
   setApproaching(true);
   transition.current=window.setTimeout(()=>{
     const current=useRd.getState();
     if(current.panel==='pilot-project'&&!current.hudOpen&&rdCanInput()&&canApproach()){ 
       const station=b07Zones.find(z=>z.id==='tablet')!;
       const [x,y,z]=station.position, [mx,mz]=b07Hardware.find(unit=>unit.id==='xl')!.anchor;
       // Reuse the accepted operator stop. Only its explicitly selected flat-view framing differs.
       const view={position:station.position,yaw:Math.atan2(x-mx,z-mz),pitch:Math.atan2(.86-y,Math.hypot(x-mx,z-mz))};
       if(travel('tablet',view)){setZone('tablet');useRd.getState().open(null);}
       else status('Posisi operator sedang tidak tersedia.');
     }
     transition.current=window.setTimeout(()=>setApproaching(false),170);
   },180);
 }
 const close=()=>useRd.getState().open(null);
 function toLaboratory(){close();window.dispatchEvent(new CustomEvent('pharmvr:c-zone',{detail:'intake'}));}
 function visit(id:B07ZoneId|'reception'){
  if(id==='tablet'&&!canApproach()){findPress();return false;}
  if(!travel(id)){status('Lokasi sedang tidak tersedia.');return false;}
  setZone(id==='reception'?null:id);close();return true;
 }
 function instrument(id:Exclude<B07ZoneId,'prep'>,station:string){
  // The analytical screen is mounted in the dry zone; sampling points to its actual location.
  const physical=id==='sampling'?'dry':id;
  if(station==='xl'){setTab('press');return;}
  if(visit(physical))requestPilotStation({zone:cases[id],station} as Parameters<typeof requestPilotStation>[0]);
 }
 async function save(){
  if(saving.current)return;saving.current=true;setBusy(true);
  try{
   const current=attach?lotSummary():null;
   if(attach&&(!live||!current||live.lot!==current.lot||live.events.join()!==current.events.join()))throw Error('Lot atau checkpoint berubah. Buka kembali ELN untuk memeriksa sumber.');
   const newNote:Note={id:crypto.randomUUID(),at:new Date().toISOString(),project,objective:objective.trim(),source:source.trim(),checkpoint:current};
   setNotes(await addNote(newNote));writeObjective('');writeSource('');setAttach(false);status('Catatan trial tersimpan di perangkat ini.');
  }catch(e){status((e as Error).message);}finally{saving.current=false;setBusy(false);}
 }
 function download(){
  const blob=new Blob([JSON.stringify({schema:'PHVR_B07_ELN_LOCAL_1',officialScore:false,source:'local-device',notes},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='PharmVR-ELN-Pilot-Plant.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function spatialButton(id:string,title:string,pos:[number,number,number],action:()=>void){
  return <Target key={id} id={'b07-'+id} label={title} ui={shown} canActivate={()=>rdCanInput()&&!useRd.getState().hudOpen} onSelect={action}>
   <group position={pos}><mesh><boxGeometry args={[.74,.145,.026]}/><meshStandardMaterial color="#253e50"/></mesh>
   <CanvasSign text={title} width={.725} height={.131} position={[0,0,.015]} bg="#253e50"/></group></Target>;
 }
 const [orientation,orient]=useState(0);
 const [spatialAnchor,setAnchor]=useState<[number,number,number]>([-.55,1.55,8.45]);
 useEffect(()=>{if(!shown||!spatial)return;const {x,z,yaw}=useRd.getState().pose;
  orient(yaw);setAnchor([x-1.2*Math.sin(yaw),1.57,z-1.2*Math.cos(yaw)]);},[shown,spatial]);
 if(!q.ready||q.paused||q.hud||q.panel&&!shown)return null;
 return <>
 {q.area==='reception'&&!shown&&<group position={[-2.15,1.32,7.64]}>{spatialButton('reception','Proyek Pilot Plant',[0,0,0],()=>open('project'))}</group>}
 {spatial&&shown&&<group position={spatialAnchor} rotation={[0,orientation,0]}>
  {tab==='press'?<CanvasSign text={pressName} sub="PharmVR · Ruang 04 · Pencetakan tablet" position={[0,.22,0]} width={1.5} height={.36}/>:tab==='eln'?<>
    <CanvasSign text="Catatan perangkat" sub={selected.title} position={[0,.36,.02]} width={1.47} height={.18} bg="#253e50"/>
    {q.area==='pilot'?<>
      {spatialButton('eln-question',objective?'Edit tujuan trial':'Tulis tujuan trial',[-.39,.14,0],()=>enterNote('Tujuan trial',objective,writeObjective))}
      {spatialButton('eln-source',source?'Edit sumber bahan':'Tulis sumber bahan',[.39,.14,0],()=>enterNote('Sumber atau lot',source,writeSource))}
      {live&&spatialButton('eln-checkpoint',attach?'Lepas checkpoint':'Lampirkan checkpoint',[0,-.04,0],()=>setAttach(!attach))}
      {spatialButton('eln-save',busy?'Menyimpan…':'Simpan catatan lokal',[0,-.23,0],()=>{if(objective.trim()&&source.trim())void save();else status('Isi tujuan dan sumber bahan.');})}
      <CanvasSign text={message||('Catatan lokal: '+notes.length)} position={[0,-.37,.02]} width={1.47} height={.115} bg="#253e50"/>
     </>:spatialButton('eln-go-prep','Ke meja preparasi',[0,.04,0],()=>visit('prep'))}
  </>:spatialPage==='mode'?(['Explorer','Training','Practice','Assessment'] as const).map((m,i)=>spatialButton('mode-'+m,learningChoices[m].label,[(i%2-.5)*.78,.22-Math.floor(i/2)*.17,0],()=>{setPilotMode(m);turn('project');})):spatialPage==='project'?projects.map((p,i)=>spatialButton('project-'+p.id,p.title,[(i%2-.5)*.78,.22-Math.floor(i/2)*.17,0],()=>{setProject(p.id);turn('selection');})):
  (spatialPage==='selection'?selected.zones:b07Zones.map(z=>z.id)).map((id,i)=>spatialButton(id,zoneName(id),[(i%2-.5)*.78,.22-Math.floor(i/2)*.17,0],()=>visit(id)))}
  {spatialButton('all-zones','Zona Ruang 04',[-.39,-.49,0],()=>{setTab('zones');turn('all');})}
  {spatialButton('testing','Ruang 05',[-.39,-.84,0],toLaboratory)}
  {tab!=='eln'&&spatialButton('press-location',pressName,[.39,-.84,0],findPress)}
  {tab!=='eln'&&message&&<CanvasSign text={message} position={[0,-1.04,0]} width={1.48} height={.16}/>}
  {spatialButton('mode','Mode: '+learningChoices[mode].label,[-.39,-.67,0],()=>{setTab('project');turn('mode');})}
  {spatialButton('eln-tab','Catatan perangkat',[.39,-.67,0],()=>open('eln'))}
  {spatialButton('close','Tutup',[.39,-.49,0],close)}
 </group>}
 {!spatial&&<Html wrapperClass="rd-host-overlay b07-layer" onOcclude={()=>{}} style={{position:'absolute',inset:0,pointerEvents:'none'}}>
 <div className="b07-ui" onClick={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()}>
 {approaching&&<div className="press-transition" aria-hidden="true"/>}
 {!shown?<button className="b07-open" onClick={()=>open('project')}>Proyek dan zona</button>:
 <section role="dialog" aria-label="Proyek Pilot Plant" aria-modal="true" data-b07-dialog>
  <header><div><small>PharmVR · Ruang Pengembangan Proses 04</small><h2>{tab==='project'?'Pilih proyek':tab==='press'?pressName:tab==='zones'?'Zona Ruang 04':'Catatan perangkat'}</h2></div><button aria-label="Tutup proyek" onClick={close}>×</button></header>
  <nav aria-label="Navigasi Pilot Plant">{([['project','Proyek'],['zones','Zona Ruang 04'],['eln','Catatan perangkat']] as const).map(([key,text])=><button key={key} aria-pressed={tab===key} onClick={()=>open(key)}>{text}</button>)}</nav>
  {(tab==='project'||tab==='zones')&&<button className="press-finder" onClick={()=>setTab('press')}>Temukan {pressName}</button>}
  {tab==='press'&&<><p><b>PharmVR · Ruang 04</b> · Zona pencampuran akhir dan pencetakan tablet.</p><p>Petunjuk jalan mengikuti posisi Anda hingga ke mesin.</p>
   <button className="press-finder" onClick={findPress}>Ikuti petunjuk jalan</button>{canApproach()&&<button className="press-finder" disabled={approaching} onClick={approachPress}>Pindah ke posisi operator</button>}<button onClick={close}>Kembali ke ruangan</button></>}
  {tab==='project'&&<><label>Proyek atau Sub-CPMK<select value={project} onChange={e=>{setProject(e.target.value as ProjectId);setZone(null);}}>{projects.map(p=><option key={p.id} value={p.id}>{p.title} · {p.modules}</option>)}</select></label>
   <label>Mode pembelajaran<select value={mode} onChange={e=>setPilotMode(e.target.value as Mode)}>{(Object.keys(learningChoices) as Mode[]).map(m=><option key={m} value={m}>{learningChoices[m].label}</option>)}</select></label>
   <h3>Zona untuk proyek ini</h3><div className="b07-zone-list">{selected.zones.map(id=><button key={id} onClick={()=>visit(id)}>{zoneName(id)} <span aria-hidden="true">↗</span></button>)}</div>
   <button className="b07-primary" onClick={()=>open('eln')}>Catat tujuan percobaan</button><button onClick={toLaboratory}>Ruang 05 · Penerimaan sampel</button></>}
  {tab==='zones'&&<><div className="b07-zone-list">{b07Zones.map(z=><div key={z.id} className="b07-zone"><button onClick={()=>visit(z.id)}>{zoneName(z.id)} <span aria-hidden="true">↗</span></button>
    {z.id!=='prep'&&equipment[z.id].length>0&&<details><summary>Alat</summary>{equipment[z.id].map(([station,label])=><button key={station} onClick={()=>instrument(z.id as Exclude<B07ZoneId,'prep'>,station)}>{label}</button>)}</details>}</div>)}</div><button onClick={()=>visit('reception')}>Kembali ke Reception</button></>}
  {tab==='eln'&&<><label>Proyek<select value={project} onChange={e=>setProject(e.target.value as ProjectId)}>{projects.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
   <label>Tujuan atau pertanyaan trial<textarea value={objective} maxLength={1200} onChange={e=>writeObjective(e.target.value)}/></label>
   <label>Sumber bahan atau identitas lot<input value={source} maxLength={240} onChange={e=>writeSource(e.target.value)}/></label>
   {live&&<label className="b07-check"><input type="checkbox" checked={attach} onChange={e=>setAttach(e.target.checked)}/>Lampirkan checkpoint lot {live.lot} ({live.events.length} transaksi)</label>}
   <button className="b07-primary" disabled={busy||!objective.trim()||!source.trim()} onClick={save}>Simpan catatan lokal</button>
   {notes.length>0&&<><h3>Riwayat catatan perangkat</h3><ol>{notes.slice().reverse().map(n=><li key={n.id}><strong>{n.objective}</strong><small>{n.source} · {byId(n.project)?.title}</small>{n.checkpoint&&<small>Checkpoint {n.checkpoint.lot} · {n.checkpoint.events.length} transaksi</small>}</li>)}</ol><button onClick={download}>Unduh ELN</button></>}
   <small>Catatan pada perangkat ini. Nilai akademik resmi nonaktif.</small></>}
  {message&&<p role="status">{message}</p>}
 </section>}
 </div></Html>}
 {spatial&&!shown&&q.area==='pilot'&&zone&&<group position={[b07Zones.find(z=>z.id===zone)!.position[0],1.26,b07Zones.find(z=>z.id===zone)!.position[2]-.90]}>{spatialButton('pilot-map','Zona Pilot Plant',[0,0,0],()=>open('zones'))}</group>}
 </>;
}
