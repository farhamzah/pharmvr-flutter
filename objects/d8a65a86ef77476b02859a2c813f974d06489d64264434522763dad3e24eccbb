import {brandedMachine, coatingMachines, rdMachineBrand} from '../rd-machine-branding/labels';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useThree,useFrame} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {Box3,Vector3,type Object3D} from 'three';
import Target from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {useAppStore} from '../../stores/useAppStore';
import type {State,Event,Mode,Log} from '../tablet-b03/trial';
import {buildMachine,pose,bench,sites,parts,type Part} from './machines';
import {standard,layers,target,outputs,totals,purposes,readings,deviation,type Command,type Control,type Method,type Drum,type Purpose,type Run} from './study';
import {coreTrial} from './coreTrial';
import './bay.css';
import {ProcessSound} from '../polish-r02/ProcessSound';
type Props={extendLot:()=>Promise<void>;state:State|null;mode:Mode;busy:boolean;commit:(e:Event)=>Promise<void>;onMode:(m:Mode)=>void;importLog:(log:Log)=>Promise<void>};
const modes:Mode[]=['Explorer','Training','Practice','Assessment'];
const inputLabels:Record<keyof Control,string>={spray:'Suplai cairan (g/menit)',atom:'Tekanan atomisasi (bar)',rpm:'Putaran (rpm)',air:'Udara proses (m³/jam)',inlet:'Udara masuk (°C)'};
const steps={loaded:'Siapkan bahan salut',prepared:'Tambahkan fase',wet:'Distribusikan lapisan',distributed:'Selesaikan pengeringan',dried:'Keluarkan tablet',unloaded:'Hasil tersedia'};
function saveFile(data:unknown){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='S10-trial-lokal.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),9000);}
export default function CoatingBay({extendLot,state,mode,busy,commit,onMode,importLog}:Props){
 const {camera,gl}=useThree(),panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen),{isPresenting}=useXR(),platform=useAppStore(s=>s.platform);
 const spatial=isPresenting||platform==='cardboard',show=panel==='coating';
 const models=useMemo(()=>({film:buildMachine('film'),sugar:buildMachine('sugar'),bench:bench()}),[]);
 const [m,change]=useState<Method>('film'),[part,select]=useState<Part>('drum'),[cut,cutaway]=useState(false),[demo,roll]=useState(false),[message,say]=useState('');
 const [q,set]=useState({source:'',count:1600,density:.55,machine:'BFC5-D1-div' as Drum,lot:'',note:'',identity:false,clean:false,suitable:false});
 const [control,adjust]=useState<Control>({...standard}),[weighed,weigh]=useState(0),[material,mark]=useState(''),[ready,stir]=useState(false),[note,record]=useState('');
 const [testRef,fillRef]=useState(''),[sampleSource,origin]=useState(''),[amount,units]=useState(3),[purpose,dest]=useState<Purpose>('Fisik');
 const held=useRef(false),timers=useRef({film:0,sugar:0}),seen=useRef({film:'',sugar:''});
 const all=state?outputs(state):[],cores=all.filter(p=>p.kind==='inti B03'),runs=state?.coating.runs??[],latest=runs.at(-1),r=latest?.method===m?latest:undefined;
 const active=r?.phase!=='unloaded'?r:undefined,l=active?layers[m][active.stage]:undefined;
 useEffect(()=>{weigh(0);stir(false);mark('');},[active?.id,active?.stage]);
 const source=q.source||cores.at(-1)?.id||'',store=useRd.getState;
 function open(k:Method,move=true){if(paused||!rdCanInput())return;const [x,z]=sites[k];
  if(move&&!spatial){camera.position.set(x+.49,k==='film'?1.55:1.42,z+(k==='film'?2.18:1.35));camera.lookAt(x, k==='film'?1.02:1.13,z);camera.updateMatrixWorld();}
  if(k!==m){cutaway(false);roll(false);set(v=>({...v,count:k==='sugar'?650:1600,machine:k==='sugar'?'SLC-8':'BFC5-D1-div'}));say('');}
  change(k);select('drum');store().open('coating');}
 usePilotStation('coating',!paused&&!busy,k=>open(k));
 function focus(p:Part){select(p);if(spatial)return;const obj=models[m].root.getObjectByName(p);if(obj){const v=new Box3().setFromObject(obj).getCenter(new Vector3());camera.position.set(v.x+.15,v.y+.14,v.z+(m==='film'?.96:.63));camera.lookAt(v);camera.updateMatrixWorld();}}
 async function send(request:Command){if(held.current||busy||paused||mode==='Explorer')return;held.current=true;try{await commit({id:crypto.randomUUID(),kind:'coating',request});say('Checkpoint tersimpan.');}catch(e){say((e as Error).message);}finally{held.current=false;}}
 async function loadLog(log:Log){try{await importLog(log);say('Jurnal inti siap.');}catch(e){say((e as Error).message);}}
 const cycle=()=>{if(!active)return;const run=active.id;
  if(active.phase==='loaded')void send({act:'prepare',run,weighed,lot:material,agitated:ready});
  if(active.phase==='prepared')void send({act:'apply',run,control});
  if(active.phase==='wet')void send({act:'distribute',run});
  if(active.phase==='distributed')void send({act:'dry',run});
  if(active.phase==='dried')void send({act:'unload',run});
 };
 const load=()=>void send({act:'load',plan:{...q,source,growth:'wet-v2'}});
 const recent = (method:Method) => {for(let i=runs.length-1;i>=0;i--)if(runs[i].method===method)return runs[i];};
 const cycleState = {film:recent('film'),sugar:recent('sugar')};
 const rotating = (method:Method) => !paused&&((show&&demo&&m===method)||['wet','distributed'].includes(cycleState[method]?.phase??''));
 useFrame((_,dt)=>{for(const k of ['film','sugar'] as const){
  const last=cycleState[k];
  const moving=rotating(k);
  if(moving)timers.current[k]+=Math.min(dt,.09)*(last?.history.at(-1)?.control.rpm??16)/16;
  const key=[last?.id,last?.phase,last?.stage,last?.history.length,cut&&m===k].join('/');
  if(moving||seen.current[k]!==key){pose(models[k],timers.current[k],last,cut&&m===k);seen.current[k]=key;}
 }});
 useEffect(()=>()=>{for(const k of ['film','sugar'] as const){models[k].beads.geometry.dispose();(models[k].beads.material as {dispose():void}).dispose();models[k].spray.geometry.dispose();models[k].spray.material.dispose();}
 for(const g of [models.film.root,models.sugar.root,models.bench])g.traverse(o=>{if('geometry'in o)(o.geometry as {dispose():void}).dispose();});},[models]);
 const actionPart:Part=active?.phase==='loaded'?'feed':active?.phase==='prepared'?'gun':active?.phase==='wet'?'drum':active?.phase==='distributed'?'air':'out';
 function interact(k:Method,p:Part){if(!show||m!==k){open(k,false);select(p);return;}select(p);if(active&&mode!=='Explorer'&&p===actionPart&&p===part)cycle();}
 const options=all.filter(v=>v.count>v.used),chosen=sampleSource||options.at(-1)?.id||'';
 const measured=active?.history.at(-1),view=r?totals(r):null;

 const xrActions:[string,()=>void][]=[['Bagian',()=>select((Object.keys(parts[m]) as Part[])[((Object.keys(parts[m]) as Part[]).indexOf(part)+1)%6])],['Cutaway',()=>cutaway(!cut)],['Putar',()=>roll(!demo)],['Mode',()=>onMode(modes[(modes.indexOf(mode)+1)%4])],['Mesin',()=>open(m==='film'?'sugar':'film')]];
 if(mode!=='Explorer'){
  if(!state)xrActions.push(['Trial inti',()=>void loadLog(coreTrial('S07-'+crypto.randomUUID().slice(0,8)))]);
  else if(!active)xrActions.push(['Identitas',()=>set(p=>({...p,identity:!p.identity,lot:state.study.lot+'/COAT'}))],['Bersih',()=>set(p=>({...p,clean:!p.clean}))],['Kelayakan',()=>set(p=>({...p,suitable:!p.suitable}))],['Tujuan',()=>enterNote('Tujuan penyalutan',q.note,note=>set(p=>({...p,note})))],['Muat inti',load]);
  else{if(active.phase==='loaded')xrActions.push(['Lot fase',()=>{mark(active.id+'/M'+active.stage);stir(true);}],['Timbang (mg)',()=>enterNote('Massa tertimbang dalam mg',String(weighed),s=>{if(/^\d+$/.test(s))weigh(Number(s));})]);
   if(active.history.some(h=>h.defects.length))xrActions.push(['Tulis investigasi',()=>enterNote('Investigasi dan koreksi Anda',note,record)],['Catat investigasi',()=>void send({act:'investigate',run:active.id,note})]);
   xrActions.push([steps[active.phase],cycle]);}}
 xrActions.push(['Tutup',()=>store().open(null)]);
 const chooser=<><label>Alat<select value={m} onChange={e=>open(e.target.value as Method)}><option value="film">{brandedMachine(coatingMachines.film)}</option><option value="sugar">{brandedMachine(coatingMachines.sugar)}</option></select></label><label>Mode<select value={mode} onChange={e=>onMode(e.target.value as Mode)}>{modes.map(i=><option key={i}>{i}</option>)}</select></label></>;
 return <>{(['film','sugar'] as const).map(k=><group key={k} position={[sites[k][0],0,sites[k][1]]}>
 <ProcessSound id={'coater/'+k} read={()=>({running:rotating(k),paused,speed:Math.min(1,(cycleState[k]?.history.at(-1)?.control.rpm??16)/32)})}/>
 <Target id={'coating-'+k} label={brandedMachine(coatingMachines[k])} canActivate={rdCanInput} onSelect={()=>open(k,false)}><primitive object={models[k].root} onClick={(e:{stopPropagation():void;object:Object3D;nativeEvent:MouseEvent})=>{e.stopPropagation();if(e.nativeEvent.target!==gl.domElement)return;let obj:Object3D|null=e.object;while(obj&&!Object.hasOwn(parts[k],obj.name))obj=obj.parent;interact(k,(obj?.name??'drum') as Part);}}/></Target>
 <CanvasSign text={coatingMachines[k]} sub={rdMachineBrand+' · '+(k==='film'?'drum perforasi':'panci terbuka')} position={[0,.67,k==='film'?.28:.29]} width={.60} height={.094}/></group>)}
 <group position={[-13.3,0,-28.15]}><primitive object={models.bench}/><CanvasSign text="Preparasi suspensi dan sampel" sub="Timbang • lot • retain" position={[0,1.50,-.18]} width={.82} height={.10}/></group>
 {spatial&&show&&<group position={[sites[m][0],1.48,sites[m][1]+.64]}><CanvasSign text={brandedMachine(coatingMachines[m])} sub={(message||parts[m][part])+' · '+weighed+' mg'} width={1} height={.13}/>{xrActions.map(([v,fn],i)=><Target key={i} id={'coat-xr-'+i} label={v} onSelect={fn}><group position={[(i%3-1)*.25,-.12-.08*Math.floor(i/3),0]}><mesh><boxGeometry args={[.23,.072,.012]}/><meshBasicMaterial color="#1b4d50"/></mesh><CanvasSign text={v} width={.22} height={.065} position={[0,0,.011]}/></group></Target>)}</group>}
 <Html wrapperClass="rd-host-overlay" onOcclude={()=>{}} style={{position:"absolute",width:"100%",height:"100%",inset:0,pointerEvents:'none'}}>{!spatial&&!paused&&(!panel||show)&&<div className="coat-ui" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
 {!show?<button className="coat-open" onClick={()=>open('film')}>Penyalutan tablet</button>:<section role="dialog" aria-label="Pengembangan salut tablet">
 <header><div><small>PILOT PLANT 04 · S10</small><h2>{brandedMachine(coatingMachines[m])}</h2></div><button aria-label="Tutup penyalutan" onClick={()=>{roll(false);store().open(null);}}>×</button></header>
 <div className="grid">{chooser}</div><div className="tools"><button onClick={()=>cutaway(!cut)}>{cut?'Tampilan utuh':'Cutaway'}</button><button onClick={()=>roll(!demo)}>{demo?'Jeda':'Amati gerakan'}</button><button onClick={()=>open(m)}>Seluruh alat</button><button onClick={()=>{camera.position.set(-17.55,2.12,-24.55);camera.lookAt(-16.75,1.02,-27.9);camera.updateMatrixWorld();roll(false);store().open(null);}}>Lihat zona</button></div>
 <label>Fokus komponen<select value={part} onChange={e=>focus(e.target.value as Part)}>{Object.entries(parts[m]).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 {mode==='Training'&&<details><summary>Lintasan belajar S10 · {m==='film'?'7 dari 10 bagian':'3 dari 10 bagian'}</summary><ol>{(m==='film'?['Telusuri kelayakan inti','Pilih konfigurasi drum dan periksa muatan','Hitung serta siapkan dispersi','Atur nozzle, agitator dan pompa','Seimbangkan pembasahan dan pengeringan','Investigasi cacat dan bandingkan fase','Rekonsiliasi hasil dan alokasikan sampel']:['Lindungi dan bulatkan inti: sealing dan subcoating','Ratakan serta warnai permukaan: smoothing dan colouring','Poles, inspeksi, rekonsiliasi dan alokasikan sampel']).map(v=><li key={v}>{v}</li>)}</ol></details>}
 {mode==='Explorer'?<p>{m==='film'?'Amati drum yang mencampur inti ketika nozzle menyemprot dan udara melewati bed.':'Amati pan miring, penambahan fase secara bertahap dan pengguliran tablet.'} Pilih Training untuk membuka percobaan.</p>:<>
 {!state?<><button onClick={()=>void loadLog(coreTrial('S07-'+crypto.randomUUID().slice(0,8)))}>Buat trial inti B03 tersendiri</button><p>Persiapan otomatis merekam pencampuran dan pencetakan sebagai sumber latihan. Aktivitas mahasiswa dimulai dengan menilai dan memuat inti.</p><label>Impor jurnal B03/B04<input type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];if(f)try{if(f.size>2e6)throw Error('Berkas terlalu besar.');await loadLog(JSON.parse(await f.text()));}catch(err){say((err as Error).message);}}}/></label></>:<>
 {!active?<><details><summary>Trial inti tambahan dari stok tersedia</summary><p>Gunakan campuran siap kempa 1.150 g atau jalankan pencampuran B03 dari alikuot yang memenuhi syarat. Keluaran memiliki identitas trial baru.</p><button onClick={async()=>{try{await extendLot();set(v=>({...v,source:''}));say('Trial B03 tambahan tersimpan.');}catch(e){say((e as Error).message);}}}>Cetak trial inti tambahan</button></details><label>Lot tablet inti<select value={source} onChange={e=>set({...q,source:e.target.value})}>{cores.map(x=><option key={x.id} value={x.id}>{x.id} · {x.count-x.used} unit tersedia</option>)}</select></label>
 {m==='film'&&<label>Konfigurasi drum<select value={q.machine} onChange={e=>set({...q,machine:e.target.value as Drum})}>{['BFC5-D1-div','BFC5-D1','BFC5-D2'].map(v=><option key={v}>{v}</option>)}</select></label>}
 <div className="grid"><label>Unit untuk trial<input type="number" value={q.count} onChange={e=>set({...q,count:Number(e.target.value)})}/></label><label>Densitas curah inti (g/mL)<input type="number" step=".01" value={q.density} onChange={e=>set({...q,density:Number(e.target.value)})}/></label></div>
 {cores.find(p=>p.id===source)&&<p>{(q.count*cores.find(p=>p.id===source)!.mg/cores.find(p=>p.id===source)!.count/1000).toFixed(2)} g · {(q.count*cores.find(p=>p.id===source)!.mg/cores.find(p=>p.id===source)!.count/1e6/q.density).toFixed(3)} L</p>}
 <label>Identitas wadah trial<input value={q.lot} onChange={e=>set({...q,lot:e.target.value})}/></label><label>Tujuan percobaan<input value={q.note} onChange={e=>set({...q,note:e.target.value})}/></label>
 {([['identity','Identitas lot cocok'],['clean','Higiene dan kebersihan alat diperiksa'],['suitable','Inti utuh dan layak untuk trial']] as const).map(([k,name])=><label key={k}><input type="checkbox" checked={q[k]} onChange={e=>set({...q,[k]:e.target.checked})}/>{name}</label>)}<button onClick={load}>Muat inti terpilih</button></>:
 <><h3>{l?.name} · {active.stage+1}/{layers[m].length}</h3><p>{active.id} · {active.core/1000} g inti · fase {active.phase}</p>
 {active.phase==='loaded'&&<><p>{l?.material} · {l?.solid}% padatan · {l?.gain}% padatan masuk terhadap inti. {mode==='Training'&&l?.purpose}</p>{mode==='Training'&&<p>Perhitungan fase untuk ditimbang <b>{target(active)} mg</b>.</p>}<label>Lot bahan fase<input value={material} onChange={e=>mark(e.target.value)}/></label><label>Massa fase ditimbang (mg)<input type="number" value={weighed} onChange={e=>weigh(Number(e.target.value))}/></label><label><input type="checkbox" checked={ready} onChange={e=>stir(e.target.checked)}/>Bahan siap dan homogen sesuai tahap</label></>}
 {active.phase==='prepared'&&<div className="grid">{(Object.keys(standard) as (keyof Control)[]).filter(k=>m==='film'||['rpm','air','inlet'].includes(k)).map(k=><label key={k}>{inputLabels[k]}<input type="number" step=".1" value={control[k]} onChange={e=>adjust({...control,[k]:Number(e.target.value)})}/></label>)}</div>}
 <button onClick={cycle} disabled={busy}>{m==='sugar'&&active.stage===4&&active.phase==='distributed'?'Selesaikan pemolesan kering':steps[active.phase]}</button>
 {measured&&measured.deposited>0&&<p>Bed model {measured.bed} °C · {measured.defects.length?measured.defects.join(', '):'Pengamatan merata'}.</p>}
 {active.history.some(h=>h.defects.length>0)&&<><label>Investigasi dan koreksi<input value={note} onChange={e=>record(e.target.value)}/></label><button onClick={()=>void send({act:'investigate',run:active.id,note})}>Catat investigasi</button>{mode==='Training'&&active.history.flatMap(h=>h.defects).map((k,i)=><p key={i}>{deviation[k].join(' ')}</p>)}</>}</>}
 {r&&view&&<details open={r.phase==='unloaded'}><summary>Jurnal salut dan neraca</summary><p>{r.id} · {r.phase} · gain kering {view.weightGain.toFixed(2)}% · reject {r.reject} unit</p><p>Fase masuk {view.input} mg · padatan melekat {view.deposited} mg · uap {view.evap} mg · tertahan di bed {view.wet} mg · residu {view.residue} mg · kehilangan {view.loss} mg.</p><p>Gain lokal lima posisi (%) {readings(r).map(a=>a.gainPercent).join(' / ')}</p></details>}
 {options.length>0&&<details><summary>Alokasi sampel pengujian</summary><label>Sumber sampel<select value={chosen} onChange={e=>origin(e.target.value)}>{options.map(p=><option value={p.id} key={p.id}>{p.id} · {p.kind} · {p.count-p.used} unit</option>)}</select></label>
 <div className="grid"><label>Tujuan pengujian<select value={purpose} onChange={e=>dest(e.target.value as Purpose)}>{purposes.map(p=><option key={p}>{p}</option>)}</select></label><label>Jumlah sampel<input type="number" value={amount} onChange={e=>units(Number(e.target.value))}/></label></div><button onClick={()=>void send({act:'allocate',source:chosen,purpose,count:amount})}>Alokasikan unit</button></details>}
 {state.coating.samples.some(a=>a.status==='digunakan')&&<label>Referensi hasil uji lokal<input value={testRef} onChange={e=>fillRef(e.target.value)}/></label>}
 {state.coating.samples.map(a=><p key={a.id}>{a.id} · {a.purpose} · {a.count} unit · {a.status==='selesai diuji'?'referensi uji lokal tercatat':a.status} {(a.status==='selesai diuji'||a.status==='referensi tercatat')&&<> · {a.testRef} · validasi pengampu belum tercatat</>}{a.status==='digunakan'&&<button onClick={()=>void send({act:'record-reference',sample:a.id,reference:testRef})}>Simpan referensi uji</button>} {a.status==='disiapkan'&&a.purpose!=='Retain'&&<button onClick={()=>void send({act:'consume',sample:a.id})}>Gunakan {a.id.split('/').at(-1)}</button>}</p>)}
 {runs.length>0&&<button onClick={()=>saveFile({profile:'S10-PLACEBO-1',lot:state.study.lot,origin:'local-simulation',official:false,runs:runs.map(v=>({...v,massBalance:totals(v),uniformity:readings(v)})),allocations:state.coating.samples,inventory:outputs(state)})}>Unduh jurnal salut</button>}</>}</>}
 <output aria-live="polite">{message}</output><small>Film 70% · gula 30% porsi belajar · simulasi lokal</small></section>}</div>}</Html></>;
}

import {usePilotStation} from '../particle-b02/pilotStations';
import {enterNote} from '../particle-b02/spatialNotes';
