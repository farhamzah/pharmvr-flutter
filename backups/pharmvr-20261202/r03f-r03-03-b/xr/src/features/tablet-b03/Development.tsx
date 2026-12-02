import {useEffect,useMemo,useRef,useState} from 'react';
import {Box3,type Group} from 'three';
import {useMachineSound,machineSoundClick} from '../polish-r02/useMachineSound';
import {PilotReadout,usePanelEvents,statusText,type SpectatorStatus} from '../particle-b02/PilotReadout';
import {Html} from '@react-three/drei';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {useAppStore} from '../../stores/useAppStore';
import Target from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {equipment,animate,fitout,parts,positions,type Machine} from './equipment';
import {develop,formulas,sources,target,type State,type Recipe,type Result,type Stage,type Mode,type Event} from './trial';
import PressEntry, {type EntryStep} from '../rd-tablet-entry/PressEntry';
import {PartMarker} from '../rd-tablet-entry/PartMarker';
import {PressInspection,wholePress,type InspectionView} from '../rd-machine-part-explorer/PressInspection';
import {internalPart,lessonFor,type PressPartId} from '../rd-machine-part-explorer/pressLessons';
import {inPressReach, learningChoices, pressName} from '../rd-tablet-entry/press';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import './tablet.css';

export const modes:Mode[]=['Explorer','Training','Practice','Assessment'];
const names={blend:'Pencampuran fase luar',lubricate:'Pelumasan',tablet:'Kompresi tablet'};
const txt=(g:number)=>(g/1000).toLocaleString('id-ID',{maximumFractionDigits:3})+' g';
const defaults:Recipe={profile:'placebo-b07',stage:'blend',source:'',formula:'F-A',grams:500,weighed:0,excipientLot:'',density:.5,bin:5,rpm:20,minutes:5,sample:3,loss:1,
 locked:false,identity:false,clean:false,loaded:false,tooling:'B',diameter:9,depth:7,pre:4,force:20,turns:8,ipcs:3,note:''};
const robot:Record<Machine,string>={lm:'Mesin Pencampur',xl:pressName};
function PressSound({running,fault,rpm,emitter}:{running:boolean;fault:boolean;rpm:number;emitter:React.RefObject<Group|null>}){useMachineSound('press',{running,fault,speed:running?Math.min(1,rpm/120):0},emitter);return null;}
type InspectProps={view:InspectionView;spatial:boolean;pick:(key:PressPartId)=>void};
function Unit({id,tooling='B',running,rpm,cut,onSelect,status,locked,completed,explorer}:{explorer?:InspectProps;status:SpectatorStatus;locked:boolean;completed:boolean;id:Machine;tooling?:'B'|'D';running:boolean;rpm:number;cut:boolean;onSelect:(id:Machine,part?:string)=>void}){
 const model=useMemo(()=>equipment(id,tooling,true),[id,tooling]),angle=useRef(0),emitter=useRef<Group>(null);

 useEffect(()=>()=>{model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose();});},[model]);
 useFrame((_,dt)=>{model.guard.visible=!cut;model.product.visible=id==='lm'?(running||cut):completed; if(model.tablet)model.tablet.visible=running;
   if(id==='lm')model.rotor.getObjectByName('bin')!.visible=!cut;
   if(running&&!useRd.getState().paused&&!useRd.getState().hudOpen){angle.current+=Math.min(.1,dt)*rpm*Math.PI/30;animate(model,id,angle.current);}});
 const [x,z]=positions[id];
 return <group ref={emitter} position={[x,0,z]} name={'B03-'+id}>{id==='xl'&&<PressSound running={running} rpm={rpm} fault={status==='fault'} emitter={emitter}/>}
 {explorer?<PressInspection source={model.root} view={explorer.view} spatial={explorer.spatial} onPick={explorer.pick}/>:<Target id={'tablet-'+id} label={'PharmVR — '+robot[id]} canActivate={rdCanInput} onSelect={()=>onSelect(id)}>
 <primitive object={model.root} onClick={(e:{stopPropagation:()=>void;nativeEvent:MouseEvent;object:import('three').Object3D})=>{e.stopPropagation();const target=e.nativeEvent.target;if(target instanceof Element&&target.closest('.b03-ui'))return;let o:import('three').Object3D|null=e.object;
  while(o&&!(o.name in parts[id]))o=o.parent;onSelect(id,o?.name);}}/></Target>}
 <group visible={!explorer?.view.close}>{id==='xl'&&<CanvasSign text={statusText[status]} sub={(running?rpm:0)+' rpm · '+(locked?'Guard terkunci':'Guard terbuka')} position={[-.37,1.465,.292]} width={.33} height={.146} bg="#153941"/>}
 <CanvasSign text={robot[id]} sub="PharmVR" width={id==='xl'?1.04:.68} height={.105} position={[0,.61,.40]} bg="#235357"/></group></group>;
}
function Evidence({r}:{r:Result}){return <article className="b03-evidence"><b>{r.id} · {names[r.stage]}</b><p>{r.parent} → {r.id} · {r.formula}</p><p>Umpan {txt(r.input)} + tambahan {txt(r.addition)} = sampel {txt(r.sample)} + kehilangan {txt(r.loss)} + sisa/hasil curah {txt(r.rest)} + tablet baik {txt(r.saleable)} + reject {txt(r.rejected)}.</p>
 {r.stage==='tablet'?<><p>Baik {r.goodCount} · reject {r.rejectCount} · IPC {r.sampleCount} tablet</p><p>{r.readings.map((a,i)=>'IPC '+(i+1)+' · '+a.massMg+' mg / '+a.thicknessMm+' mm / '+a.breakingN+' N').join(' ｜ ')}</p></>:<p>Respons penanda model atas / tengah / bawah {r.assays.join(' / ')} % acuan. RSD {r.rsd}%. {r.assays.map((assay,i)=><span key={i}> {['Atas','Tengah','Bawah'][i]} · {r.id}/P{i+1} · {assay}%. </span>)} Massa sampel tercatat gabungan. Lot tambahan {r.settings.excipientLot}.</p>}{r.trappedMg!==undefined&&<p>Tertahan teramati {txt(r.trappedMg)} · sisa umpan {txt(r.unusedMg!)}. Keduanya merupakan bagian saldo, terpisah dari kehilangan.</p>}{r.mechanisms&&<p>Indikator kecenderungan dalam model: {r.mechanisms.join(', ')||'tidak terpicu'}. Pemeriksaan fisik diperlukan untuk diagnosis.</p>}<p>{r.outcome}</p><p>{r.evidence}</p><p>Catatan formulator · {r.note}</p></article>;}
type Props={assessmentOnly:boolean;modeLocked:boolean;state:State|null; busy:boolean; commit:(e:Event)=>Promise<void>; mode:Mode;switchMode:(m:Mode)=>void;openParticle:()=>void};
export default function Development({assessmentOnly,modeLocked,state,busy,commit,mode,switchMode,openParticle}:Props){
 const {camera,gl,scene}=useThree(),{isPresenting}=useXR(),platform=useAppStore(s=>s.platform);
 const paused=useRd(s=>s.paused||s.hudOpen),panel=useRd(s=>s.panel);
 const spatial=isPresenting||platform==='cardboard';
 const [id,setId]=useState<Machine>('lm'),[cut,cutaway]=useState(false),[part,inspect]=useState('bin'),[q,setQ]=useState<Recipe>({...defaults});
 const [message,say]=useState(''),[running,run]=useState(false),op=useRef<{id:string;q:Recipe}|null>(null),working=useRef(false);
 const [entryStep, setEntryStep] = useState<EntryStep>('entry');
 const [marker, mark] = useState('');
 const [inspection,setInspection]=useState<InspectionView>(wholePress);
 const draftLot = useRef<string | null>(null);
 const nearby = useRd(s => s.area==='pilot' && inPressReach(s.pose,positions.xl));
 const modeAtSelection = useRef(mode);
 const tick=useRef(0);useFrame((_,dt)=>{tick.current+=dt;if(tick.current<1)return;tick.current=0;
 if(!new URLSearchParams(location.search).has('profil'))return;const materials=new Set(),lights=new Set();scene.traverseVisible(o=>{if('material' in o){for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}if('isLight' in o)lights.add(o);});
 gl.domElement.dataset.profile=JSON.stringify({calls:gl.info.render.calls,triangles:gl.info.render.triangles,geometries:gl.info.memory.geometries,materials:materials.size,lights:lights.size,operation:running});});
 const bay=useMemo(fitout,[]),show=panel==='tablet-dev',guidance=mode==='Training',assessment=mode==='Assessment';
 useEffect(()=>()=>{bay.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose();});},[bay]);
 const pressOpen = show && id==='xl';
 const controlsOpen = show && (!pressOpen || entryStep==='controls' && mode!=='Assessment' && mode!=='Explorer');
 useLobbyDialogFocus(pressOpen && controlsOpen && !spatial && !paused, '.press-hmi');
 useEffect(() => {
   if (modeAtSelection.current !== mode) {
     modeAtSelection.current = mode;
     mark(''); setInspection(wholePress); cutaway(false); say('');
     if (mode==='Assessment') setEntryStep('assessment');
   }
 }, [mode]);
 function pressPage(next:EntryStep) {
   setEntryStep(next); mark(''); setInspection(wholePress); cutaway(false); say('');
 }
 function focusPress(key:string) {
   if(entryStep==='explore'){
     if(assessmentOnly||mode==='Assessment'||paused||useRd.getState().hudOpen)return;
     if(!key){setInspection(wholePress);return;}
     if(lessonFor(key))setInspection(v=>({...v,part:key,cut:internalPart(key),motion:0}));
     return;
   }
   mark(key); inspect(key||'frame'); cutaway(['feeder','turret','punch','cam','pre','main','eject'].includes(key));
 }
 function closePress() {
   if (running) return;
   pressPage('entry'); useRd.getState().open(null);
   requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.press-shortcut')?.focus({preventScroll:true}));
 }
 const hmi=usePanelEvents(id+'@'+(state?.study.lot??''),running,paused,Boolean(state)&&q.locked&&q.loaded&&q.clean&&q.identity);
 const observed=state?.results.filter(row=>row.stage===q.stage).at(-1);
 const set=(patch:Partial<Recipe>)=>setQ(s=>({...s,...patch}));
 function setup(stage:Stage,source?:string){
   const ss=state?sources(state,stage):[], selected=ss.find(x=>x.id===source)??ss.at(-1);
   const p=state?.lots.find(l=>l.id===selected?.id);
   setQ({...defaults,stage,source:selected?.id??'',formula:p?.formula??'F-A',sample:stage==='tablet'?0:3,
    rpm:stage==='tablet'?40:20,minutes:stage==='lubricate'?2:5,grams:Math.min(500,selected?.grams??500)});
 }
 function select(k:Machine,p?:string,move=false){
   if(paused||!rdCanInput()||running&&id!==k)return;
   if(k==='xl'){
     if(!inPressReach(useRd.getState().pose,positions.xl)||useRd.getState().hudOpen)return;
     if(!pressOpen){
       const lot=state?.study.lot??'';
       if(!running && (id!==k || draftLot.current!==lot)){setup('tablet');draftLot.current=lot;}
       pressPage(running?'controls':assessmentOnly?'assessment':'entry');
       setId(k);inspect('frame');useRd.getState().open('tablet-dev');
     }
     return;
   }
   if(move&&!spatial){const [x,z]=positions[k];camera.position.set(x+.31,1.44,z+1.89);camera.rotation.set(-.18,.13,0,'YXZ');camera.updateMatrixWorld();}
   if(!show||id!==k){if(!running)setup('blend');say('');}
   setId(k);inspect(p??'bin');useRd.getState().open('tablet-dev');
 }
 usePilotStation('tablet',!paused&&!busy&&!running,k=>select(k,undefined,true));
 function interact(k:Machine,p?:string){
  if(k==='xl'){
    if(!show){if(!useRd.getState().panel)select(k);return;}
    if(!pressOpen||paused||useRd.getState().hudOpen)return;
    if(entryStep==='explore'&&p&&p in parts.xl){focusPress(p);return;}
    if(!controlsOpen || (!assessmentOnly&&mode==='Assessment'))return;
  }else {if(pressOpen)return;select(k,p);}
  if(!p||!show||k!==id||mode==='Explorer'||running||paused)return;
  if(p==='hmi'&&k==='xl'){machineSoundClick('press');return;}
  if(p==='guard'||p==='lock'){set({locked:!q.locked});say('Pengunci diubah.');}
  if(p==='hopper'||p==='port'){if(!q.identity||!q.clean){say('Periksa identitas sumber dan status kebersihan.');return;}set({loaded:true});say('Bahan dimasukkan melalui port.');}
 }
 const opts=state?sources(state,q.stage):[];
 function start(){try{if(!canRunTrial(mode)||busy||running)return;if(!state)throw Error('Buka lot di meja trial partikel.');if(!opts.length)throw Error('Belum tersedia alikuot yang sesuai.');develop(state,q);
    op.current={id:crypto.randomUUID(),q:{...q}};run(true);hmi.record('start','START · '+q.rpm+' rpm');say('Mesin berjalan. Amati gerak sebelum menampung hasil.');}catch(e){hmi.record('fault',(e as Error).message);say((e as Error).message);}}
 function stop(){op.current=null;run(false);hmi.record('stop','STOP · sumber dipertahankan');say('STOP. Wadah sumber masih utuh.');}
 async function collect(){const ticket=op.current;if(!ticket||working.current||busy)return;working.current=true;op.current=null;
   try{await commit({id:ticket.id,kind:'development',request:ticket.q});hmi.record('complete','Hasil disimpan di jurnal lot');say('Hasil dan neraca tersimpan di jurnal lot.');}
   catch(e){say((e as Error).message);}finally{working.current=false;run(false);}}
 function number(label:string,key:keyof Recipe,step=1){return <label>{label}<input type="number" step={step} value={Number.isFinite(q[key])?Number(q[key]):''} onChange={e=>set({[key]:e.target.valueAsNumber})}/></label>;}
 const actualPart=(parts[id] as Record<string,string>)[part];
 const choices=(Object.entries(parts[id]) as [string,string][]);
 const [x,z]=positions[id];
 const selectMode=(m:Mode)=>{if(running||modeLocked||m==='Assessment'&&id==='xl'&&!assessmentOnly)return;switchMode(m);say('');};
 const cameraFocus=(p:string)=>{inspect(p);if(id==='xl'){mark(p);return;}if(spatial)return;const m=scene.getObjectByName('B03-'+id)?.getObjectByName(p);if(!m)return;
   const box=new Box3().setFromObject(m);if(box.isEmpty())return;
   const aim=box.getCenter(camera.position.clone()),distance=.92;
   camera.position.set(aim.x+.24*distance,aim.y+.24*distance,aim.z+distance);camera.lookAt(aim);camera.updateMatrixWorld();};
 const [controlPage,nextControls]=useState(0);
 const activeSources=state?sources(state,q.stage):[];
 const cycleSource=()=>{const i=activeSources.findIndex(a=>a.id===q.source);if(activeSources.length)setup(q.stage,activeSources[(i+1)%activeSources.length].id);};
 const spatialEdit:[string,()=>void][][]=[
 [['Mode '+mode,()=>selectMode(modes[(modes.indexOf(mode)+1)%modes.length])],['Source',cycleSource],['Tahap',()=>setup(id==='xl'?'tablet':q.stage==='blend'?'lubricate':'blend')]],
 [['Identitas',()=>set({identity:!q.identity})],['Bersih',()=>set({clean:!q.clean})],['Muat',()=>set({loaded:!q.loaded})],['Kunci',()=>set({locked:!q.locked})]],
 [['Lot excip.',()=>set({excipientLot:'EX-TRIAL-GAZE'})],['Massa +1 g',()=>set({weighed:q.weighed+1})],['Massa −1 g',()=>set({weighed:Math.max(0,q.weighed-1)})],['Massa ×0',()=>set({weighed:0})]],
 [['Tool / formula',()=>set(id==='xl'?{tooling:q.tooling==='B'?'D':'B'}:{formula:q.formula==='F-A'?'F-B':'F-A'})],['RPM +5',()=>set({rpm:q.rpm+5})],['RPM −5',()=>set({rpm:Math.max(0,q.rpm-5)})],['Catat pengamatan',()=>enterNote('Pengamatan Anda',q.note,note=>set({note}))]]
 ]; 
 const legacySpatialActions:[string,()=>void][]=[['Inspeksi',()=>cutaway(v=>!v)],['Komponen',()=>{const i=choices.findIndex(([s])=>s===part);inspect(choices[(i+1)%choices.length][0]);}],
 ...(!running?[['Kontrol '+(controlPage+1),()=>nextControls((controlPage+1)%4)],...spatialEdit[controlPage],...(mode!=='Explorer'?[['Jalankan',start],...(!state?[['Buka lot',openParticle]]:[])]:[])] as [string,()=>void][]:[]),['Tutup meja',()=>{if(!running)useRd.getState().open(null);}],...(running?[['STOP',stop],['Tampung',()=>void collect()]]:[]) as [string,()=>void][]];
 const spatialActions=pressOpen && entryStep==='controls'
   ? legacySpatialActions.filter(([label])=>!label.startsWith('Mode ')&&label!=='Tutup meja').concat(running?[]:[['Kembali ke mesin',()=>pressPage('entry')]])
   : legacySpatialActions;
 const exploring=pressOpen&&entryStep==='explore'&&mode==='Explorer'&&!assessmentOnly&&!paused;
 return <><Unit id="lm" status={id==='lm'?hmi.state:'idle'} locked={q.locked} completed={false} running={running&&id==='lm'} rpm={q.rpm} cut={id==='lm'&&cut} onSelect={interact}/><Unit id="xl" status={id==='xl'?hmi.state:'idle'} locked={id==='xl'&&q.locked} completed={id==='xl'&&!!observed} tooling={q.tooling} running={running&&id==='xl'} rpm={q.rpm} cut={id==='xl'&&cut} onSelect={interact} explorer={exploring?{view:inspection,spatial,pick:focusPress}:undefined}/>
 <group position={[-29.5,0,-19.05]} rotation={[0,Math.PI/2,0]}><primitive object={bay}/><CanvasSign text="Preparasi dan IPC" sub="Neraca · tooling · sampel" position={[0,1.48,-.21]} width={.77} height={.13}/></group>
 {pressOpen&&entryStep==='controls'&&marker&&!paused&&<PartMarker part={marker}/>}
 {pressOpen&&!paused&&entryStep!=='controls'&&<PressEntry step={entryStep} navigate={pressPage} mode={mode}
   locked={modeLocked} assessed={assessmentOnly} spatial={spatial} inspection={inspection} setInspection={setInspection} focusPart={focusPress}
   chooseMode={selectMode} close={closePress}/>}
 {controlsOpen&&id==='xl'&&canRunTrial(mode)&&<Target id="panel-tablet-drive" ui={pressOpen} label={running?'STOP':'START'} onSelect={running?stop:start}><group position={[x-.37,1.291,z+.30]}><mesh><boxGeometry args={[.121,.041,.015]}/><meshStandardMaterial color={running?'#974336':'#136b56'}/></mesh><CanvasSign text={running?'STOP':'START'} width={.113} height={.034} position={[0,0,.01]}/></group></Target>}
 {controlsOpen&&spatial&&<group position={[x,1.42,z+.48]}><CanvasSign text={actualPart||robot[id]} sub={(message||[mode,q.source,q.weighed+' g',q.rpm+' rpm'].join(' · ')).slice(0,65)} width={.8} height={.13}/>{spatialActions.map(([label,action],i)=><Target key={label} id={'b03-gaze-'+i} ui={pressOpen} label={label} onSelect={action}><group position={[(i%4-1.5)*.18,-.12-.075*Math.floor(i/4),0]}><mesh><boxGeometry args={[.165,.055,.015]}/><meshBasicMaterial color="#265753"/></mesh><CanvasSign text={label} position={[0,0,.013]} width={.16} height={.053}/></group></Target>)}</group>}
 <Html wrapperClass="rd-host-overlay" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
 {!spatial&&!paused&&(!panel||controlsOpen)&&<div className="b03-ui" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>{!show?<nav><button onClick={()=>select('lm',undefined,true)}>Final blending</button>{nearby&&<button className="press-shortcut" onClick={()=>select('xl')}>{pressName}</button>}</nav>:
 <section role="dialog" className={pressOpen?'press-hmi':undefined} aria-modal={pressOpen||undefined} aria-label={pressOpen?pressName:'Meja pengembangan tablet'}><header><div><small>{pressOpen?'PharmVR · Ruang 04':'PILOT PLANT 04'} · {pressOpen?learningChoices[mode].label:mode}</small><h2>{robot[id]}</h2></div><button disabled={running} onClick={()=>pressOpen?pressPage('entry'):useRd.getState().open(null)} aria-label={pressOpen?'Kembali ke mesin':'Tutup pengembangan'}>{pressOpen?'Kembali ke mesin':'×'}</button></header>
 {id==='xl'&&<PilotReadout id="press" status={hmi.state} history={hmi.history} locked={q.locked} resettable={!running} reset={()=>{machineSoundClick('press');hmi.record('reset','Alarm diakui');say('Alarm diakui.');}} rows={[{label:'Turret (rpm)',set:String(q.rpm),actual:String(running?q.rpm:0)},{label:'Pra / utama (kN)',set:q.pre+' / '+q.force,actual:'Tidak disensor'},{label:'Sampel IPC (tablet)',set:String(q.ipcs),actual:observed?String(observed.sampleCount):'—'}]}/>}
 {!pressOpen&&<div className="b03-grid"><label>Mode lokal<select value={mode} disabled={running} onChange={e=>selectMode(e.target.value as Mode)}>{modes.map(m=><option key={m}>{m}</option>)}</select></label>
 <label>Mesin<select value={id} disabled={running} onChange={e=>select(e.target.value as Machine,undefined,true)}><option value="lm">{robot.lm}</option><option value="xl" disabled={!nearby}>{pressName}</option></select></label></div>}
 <div className="b03-actions"><button onClick={()=>cutaway(v=>!v)}>{cut?'Tampilan utuh':'Cutaway virtual'}</button><button onClick={()=>pressOpen?focusPress(''):select(id,part,true)}>{pressOpen?'Lihat seluruh mesin':'Lihat seluruh alat'}</button></div>
 <label>Fokus komponen<select value={part} onChange={e=>cameraFocus(e.target.value)}>{choices.map(([key,text])=><option value={key} key={key}>{text}</option>)}</select></label>
 {mode==='Explorer'?<p>{id==='lm'?'Amati sumbu putar, garpu dudukan, wadah dan elemen internal.':'Ikuti pengisian die, gerak punch, prakompresi, kompresi utama dan ejeksi.'} Pilih Training atau Practice untuk percobaan.</p>:<>
 {guidance&&<p>{id==='lm'?'Telusuri wadah, hitung fase luar terhadap massa inti, timbang, lalu cek isi dan pengunci. Bandingkan tiga sampel.':'Bandingkan dua percobaan dengan mengubah satu variabel. Periksa bobot, gaya pecah, ketebalan dan reject.'}</p>}
 {!state?<button onClick={openParticle}>Buka lot dari meja B02</button>:<><p className="b03-lot">{state.study.lot} · {state.study.route}</p>
 <fieldset disabled={running||busy}>
 {id==='lm'&&<label>Tahap<select value={q.stage} onChange={e=>setup(e.target.value as Stage)}><option value="blend">Pencampuran fase luar</option><option value="lubricate">Pelumasan</option></select></label>}
 <label>Alikuot sumber<select value={q.source} onChange={e=>setup(q.stage,e.target.value)}><option value="">Pilih wadah</option>{opts.map(a=><option key={a.id} value={a.id}>{a.id} · {a.condition} · {a.grams} g</option>)}</select></label>
 <label>Formula model<select disabled={q.stage!=='blend'} value={q.formula} onChange={e=>set({formula:e.target.value as Recipe['formula']})}><option>F-A</option><option>F-B</option></select></label>
 <p>Basis formula {q.formula} per massa inti. Fase luar {formulas[q.formula].external*100}%. Pelumas terpisah {formulas[q.formula].lubricant*100}%.</p>
 <div className="b03-grid">{number('Muatan (g)','grams',.001)}{number('Densitas curah (kg/L)','density',.01)}{number('Kehilangan (g)','loss',.001)}
 {id==='lm'?<><p>Wadah MCL terpasang · 5 L</p>{number('Eksipien ditimbang (g)','weighed',.001)}{number('Waktu (menit)','minutes',.1)}{number('Sampel gabungan (g)','sample',.001)}</>:<>
 <label>Tooling<select value={q.tooling} onChange={e=>set({tooling:e.target.value as 'B'|'D'})}><option>B</option><option>D</option></select></label>
 {number('Diameter (mm)','diameter',.1)}{number('Fill depth (mm)','depth',.1)}{number('Prakompresi (kN)','pre',.5)}{number('Gaya utama (kN)','force',.5)}{number('Putaran turret','turns')}{number('Sampel IPC (tablet)','ipcs')}</>}
 {number('Kecepatan (rpm)','rpm')}</div>
 {id==='xl'&&<><label>Massa tiap sampel IPC placebo (mg; pisahkan dengan koma)<input key={q.source} placeholder="Opsional, sesuai urutan sampel" onChange={e=>{const s=e.target.value.trim();set({ipcMassMg:s?s.split(',').map(x=>x.trim()?Number(x):NaN):undefined});}}/></label>
 <label>Bahan tertahan yang diamati (mg)<input type="number" min="0" step="1" value={q.trappedMg??''} onChange={e=>set({trappedMg:e.target.value===''?undefined:e.target.valueAsNumber})}/></label></>}
 {id==='lm'&&<label>Lot eksipien<input value={q.excipientLot} onChange={e=>set({excipientLot:e.target.value})}/></label>}
 {guidance&&id==='lm'&&<p>Cek hitungan trial · {target(state,q)} g.</p>}
 {(['identity','clean','loaded','locked'] as const).map((v,i)=><label className="b03-check" key={v}><input type="checkbox" checked={q[v]} onChange={e=>set({[v]:e.target.checked})}/>{['Identitas dan keadaan bahan diperiksa','Status bersih dan akses cleaning diperiksa','Bahan tertimbang dimasukkan','Pengunci wadah / guard tertutup'][i]}</label>)}
 <label>Tujuan, diagnosis atau koreksi<input value={q.note} onChange={e=>set({note:e.target.value})}/></label></fieldset>
 <div className="b03-actions">{running?<><button onClick={stop}>STOP</button><button onClick={()=>void collect()}>Tampung hasil</button></>:<button onClick={start}>Jalankan percobaan</button>}</div></>}
 </>}
 <output aria-live="polite">{message}</output>
 {state&&state.results.length>0&&<details open><summary>Jurnal lot ({state.results.length})</summary>{state.results.slice().reverse().map(r=><Evidence key={r.id} r={assessment?{...r,outcome:r.outcome.split(' · ')[0]}:r}/>)}</details>}
 <small>Model pendidikan lokal · skor resmi OFF</small></section>}</div>}</Html></>;
}
// Keep the selected part's bounds in world coordinates, including its active pose.


import {usePilotStation} from '../particle-b02/pilotStations';
import {canRunTrial,enterNote} from '../particle-b02/spatialNotes';
