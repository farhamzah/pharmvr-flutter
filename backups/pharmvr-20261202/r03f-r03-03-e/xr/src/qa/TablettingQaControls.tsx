import {useTablettingPresentationStore} from '../components/tabletting/props/tablettingPresentationStore';
import {useState} from 'react';
import {useDeviceModeStore} from '../stores/useDeviceModeStore';
import {useTablettingStore} from '../stores/useTablettingStore';
/** Dev-only camera/state controls for repeatable real WebGL review. Never backend transport. */
export const TABLETTING_QA_VIEWS=Object.freeze([
 ['01 Hero three-quarter',[-2.8,1.8,1.65],[-.65,1.5,-1.08]],
 ['02 Front',[-.55,1.55,2.85],[-.5,1.4,-1.08]],
 ['03 Side',[-3.05,1.8,-.25],[-.65,1.5,-1.08]],
 ['04 Rear / utility',[-2.9,2.0,-3.45],[-.65,1.5,-1.08]],
 ['05 Enclosure',[-2.2,1.95,.7],[-.65,1.6,-1.08]],
 ['06 Cabinet',[-1.7,.9,.65],[-.65,.55,-1.08]],
 ['07 HMI',[1.25,1.6,1.65],[.334,1.18,.232]],
 ['08 Hopper / feed',[-2.25,2.6,.5],[-1.1,2.45,-1.34]],
 ['09 Turret',[-.64,1.74,.78],[-.65,1.46,-1.08]],
 ['10 Punch / die-table',[-.95,1.84,.35],[-.65,1.62,-1.08]],
 ['11 Pre-compression',[-1.20,1.90,.45],[-.85,1.60,-.57]],
 ['12 Main compression',[-.1,1.90,.45],[-.45,1.60,-.57]],
 ['13 Deduster',[2.3,1.6,.55],[1.3,1.48,-1.02]],
 ['14 Deduster window',[1.3,1.53,-.32],[1.3,1.52,-1.02]],
 ['15 Metal detector',[3.5,1.9,.55],[2.5,1.4,-1.02]],
 ['16 Accept / reject',[4.7,1.8,1.15],[2.9,1.1,-.8]],
 ['17 Process train',[-4.7,1.95,2.6],[.3,1.1,-1.15]],
 ['18 Inspection approach',[-1.35,1.72,.95],[-.65,1.43,-1.08]],
 ['19 Anatomy overview',[-3.55,1.72,3.35],[-.2,1.45,-1.08]],
 ['20 Room wide',[-3.55,1.72,3.35],[-.2,1.45,-1.08]],
 ['21 Ejection sector',[.55,1.72,-.20],[-.06,1.49,-1.25]],
 ['22 Take-off blade close-up',[.37,1.65,-.30],[.03,1.49,-1.24]],
 ['23 Discharge to deduster',[.65,1.43,.25],[.25,1.1,-1.01]],
 ['24 Top-view process map',[-.65,3.22,-1.08],[-.65,1.43,-1.08]],
 ['25 Hotspot distance',[-3.9,1.55,3],[-5.88,1.55,3]],
 ['26 Hotspot close',[-5.45,1.55,3],[-5.88,1.55,3]],
 ['27 Hotspot occlusion',[-.65,1.7,-2.9],[-.65,1.7,-1.08]],
 ['28 Far discovery',[-3.55,1.72,5.8],[-.65,1.43,-1.08]],
 ['29 Stack light',[.42,2.70,.90],[.055,2.30,-.35]],
] as const);
export function TablettingQaControls(){
 const state=useTablettingStore(s=>s);const device=useDeviceModeStore(s=>s.deviceMode);
 const [view,setView]=useState('0'),[transfer,setTransfer]=useState(false),[cutaway,setCutaway]=useState(false);
 if(!import.meta.env.DEV)return null;
 const frame=(id:string)=>{setView(id);const entry=TABLETTING_QA_VIEWS[Number(id)];if(!entry)return;
  window.dispatchEvent(new CustomEvent('phvr-qa-camera',{detail:{position:entry[1],target:entry[2],topView:id==='23'}}));};
 return <details className="phvr-tabletting-qa-controls" style={{position:'fixed',right:12,bottom:12,zIndex:30,maxWidth:270,background:'#fff',padding:8,border:'1px solid #64748b',borderRadius:8,fontSize:12}} data-qa-control="true" data-qa-machine={JSON.stringify({guardDoorState:state.guardDoorState,errorFeedback:state.errorFeedback,status:state.status,step:state.step,params:state.params,score:state.score,checklist:state.checklist,ipcData:state.ipcData})}>
  <summary>DEV / QA · kamera dan fixture</summary>
  <label>Sudut kamera QA<select aria-label="Sudut kamera QA" value={view} onChange={e=>frame(e.target.value)} style={{display:'block',maxWidth:250}}>
   {TABLETTING_QA_VIEWS.map((v,i)=><option key={v[0]} value={i}>{v[0]}</option>)}
  </select></label>
  <label>Presentasi perangkat QA<select aria-label="Presentasi perangkat QA" value={device==='mobile'?'mobile':'desktop'} onChange={e=>useDeviceModeStore.getState().setDeviceMode(e.target.value==='mobile'?'mobile':'desktop')}><option value="desktop">Desktop</option><option value="mobile">Mobile (emulasi QA)</option></select></label>
  <label>Indikator simulasi (QA)<select aria-label="Indikator simulasi (QA)" onChange={e=>useTablettingPresentationStore.getState().setStackLightPreview(e.target.value||null)}><option value="">State mesin aktual</option>{['OFF','READY','WARNING','FAULT'].map(s=><option key={s}>{s}</option>)}</select></label>
  <button type="button" onClick={()=>{const s=useTablettingStore.getState();s.setStep('machine_setup');s.setMachineParams({targetWeight:500,compressionForce:10,turretSpeed:45});}}>Siapkan mesin (QA)</button>
  <label><input type="checkbox" checked={transfer} onChange={e=>{setTransfer(e.target.checked);window.dispatchEvent(new CustomEvent('phvr-qa-transfer',{detail:e.target.checked}));}}/> Simulasi transfer aktif (QA)</label>
  <label><input type="checkbox" checked={cutaway} onChange={e=>{setCutaway(e.target.checked);window.dispatchEvent(new CustomEvent('phvr-qa-cutaway',{detail:e.target.checked}));}}/> Potongan enclosure (QA, visual)</label>
  <p>LIVE_WEBGL_QA_FIXTURE · tanpa data peserta atau backend</p>
 </details>;
}
