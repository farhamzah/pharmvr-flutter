import {createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode} from 'react';
import {readiness, type DraftInput, type MaterialType, type Priority} from './domain.js';
import type {PPICWorkspace} from './workspace.js';

const reasons = [
  'Kekurangan stok boleh pakai untuk memenuhi kebutuhan order SIM-TAB-001.',
  'Stok fisik masih karantina; pengadaan mengikuti kebutuhan dan evaluasi tanggal operasi.',
  'Bahan kemas belum mencukupi; jadwal pengemasan perlu menyesuaikan ketersediaan material.',
];
function useModel(workspace: PPICWorkspace) {
  const state = useSyncExternalStore(workspace.subscribe,workspace.getSnapshot,workspace.getSnapshot);
  const [tab,setTab] = useState<MaterialType>('RM');
  const [code,setCode] = useState('RM-BINDER');
  const [qty,setQty] = useState('');
  const [date,setDate] = useState('2026-11-22');
  const [reason,setReason] = useState('');
  const [priority,setPriority] = useState<Priority>('NORMAL');
  const [panel,setPanel] = useState(false);
  const [hint,setHint] = useState(false);
  const [section,setSection] = useState<'materials'|'timeline'|'learning'>('materials');
  const [reflection,setReflection] = useState('');
  const snapshot = state.snapshot;
  const material = snapshot?.materials.find(m=>m.material_code === code);
  const pr = snapshot ? [...snapshot.requisitions].reverse().find(p=>!['REJECTED','CANCELLED'].includes(p.approval_state) && p.lines.some(l=>l.material_code === code)) : undefined;
  const read = snapshot && material ? readiness(snapshot,code) : null;
  const rows = useMemo(()=>snapshot?.materials.filter(m=>m.material_type === tab).map(m=>readiness(snapshot,m.material_code)) ?? [],[snapshot,tab]);
  useEffect(()=>{
    if (!material) return;
    setDate(pr?.need_by_date ?? material.need_by_date); setQty(pr ? String(pr.lines[0].requested_qty) : '');
    setReason(pr?.reason ?? ''); setPriority(pr?.priority ?? 'NORMAL');
  },[code,pr?.pr_id]);
  useEffect(()=>{if(snapshot?.reflection) setReflection(snapshot.reflection);},[snapshot?.reflection]);
  const selectTab = (type:MaterialType) => {setTab(type);const first = snapshot?.materials.find(m=>m.material_type===type);if(first)setCode(first.material_code);};
  const input:DraftInput = {material_code:code,material_type:material?.material_type ?? tab,uom:material?.uom ?? 'kg',
    requested_qty:qty.trim() ? Number(qty) : NaN,need_by_date:date,priority,reason};
  const dirty = !pr || pr.lines[0].requested_qty !== input.requested_qty || pr.need_by_date!==date || pr.priority!==priority || pr.reason!==reason.trim();
  const locked = Boolean(pr && pr.approval_state!=='DRAFT');
  const nudgeQty = (sign:number)=> {if(material&&!locked)setQty(String(Math.max(0,Math.round(((Number(qty)||0)+sign*material.purchase_multiple)*1000)/1000)));};
  const nudgeDate = (delta:number)=>{if(locked)return;const d=new Date(date+'T00:00:00Z');if(!Number.isFinite(d.getTime()))return;d.setUTCDate(d.getUTCDate()+delta);setDate(d.toISOString().slice(0,10));};
  const nextReason = ()=> {if(!locked)setReason(reasons[(Math.max(-1,reasons.indexOf(reason))+1)%reasons.length]);};
  const showHint = async()=>{if(snapshot?.context.mode==='ASSESSMENT')return;await workspace.hint();setHint(true);};
  const demonstrate = async()=>{
    if(snapshot?.context.mode!=='TRAINING'||!read||locked)return;
    await workspace.hint();setHint(true);setQty(String(read.suggested_qty));setDate(read.material.need_by_date);setReason(reasons[0]);
  };
  return {workspace,state,snapshot,tab,selectTab,code,setCode,qty,setQty,date,setDate,reason,setReason,priority,setPriority,
    panel,setPanel,hint,setHint,showHint,demonstrate,section,setSection,reflection,setReflection,material,pr,read,rows,input,dirty,locked,nudgeQty,nudgeDate,nextReason};
}
export type StationModel = ReturnType<typeof useModel>;
const Context = createContext<StationModel|null>(null);
export const useStation = ()=>{const value=useContext(Context);if(!value)throw Error('PRStationProvider is required.');return value;};
export function PRStationProvider({workspace,children}:{workspace:PPICWorkspace;children:ReactNode}) {
  const model=useModel(workspace);return <Context.Provider value={model}>{children}</Context.Provider>;
}

/** Forward an existing model across a ReactDOM root; never initializes new state. */
export function StationModelBridge({value,children}:{value:StationModel;children:ReactNode}) {
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
