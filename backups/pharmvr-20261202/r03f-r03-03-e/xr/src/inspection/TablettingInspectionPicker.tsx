import {useState} from 'react';
import {useXR} from '@react-three/xr';
import {TablettingScreenOverlay} from '../components/tabletting/props/TablettingScreenOverlay';
import {useTablettingPresentationStore} from '../components/tabletting/props/tablettingPresentationStore';
import {TABLETTING_COMPONENTS,type TablettingComponentId} from './tablettingComponents';
/** Explicit selection opens inspection; presentation never completes a procedure or emits evidence. */
export function TablettingInspectionPicker({available,onSelect}:{available:readonly TablettingComponentId[];onSelect:(id:TablettingComponentId)=>void}){
 const [open,setOpen]=useState(false);const {isPresenting}=useXR();const info=useTablettingPresentationStore(s=>s.contextInfoOpen);
 if(isPresenting||!available.length||info)return null;
 return <TablettingScreenOverlay zIndex={13}><div className="phvr-component-layout"><div className="phvr-component-picker">
  <button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>Inspeksi komponen</button>
  {open&&<section aria-label="Pilih komponen untuk inspeksi"><label>Komponen<select aria-label="Komponen untuk inspeksi" defaultValue="" onChange={e=>{onSelect(e.target.value as TablettingComponentId);setOpen(false);}}>
   <option value="" disabled>Pilih bagian</option>{TABLETTING_COMPONENTS.filter(s=>available.includes(s.id)).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
  </select></label></section>}
 </div></div></TablettingScreenOverlay>;
}
