import {workspaceStorage} from '../eln-f/workspace';
import {readLog,replay} from '../tablet-b03/trial';
import type {B07ZoneId} from '../rd-complex-r01/B07Zones';

export const projects=[
 {id:'wet',title:'Tablet melalui granulasi basah',modules:'S04 · S05 · S06 · S07',zones:['prep','wet','sampling','tablet']},
 {id:'dry',title:'Tablet melalui granulasi kering',modules:'S04 · S05 · S06 · S07',zones:['prep','dry','sampling','tablet']},
 {id:'direct',title:'Tablet melalui kempa langsung',modules:'S04 · S06 · S07',zones:['prep','tablet','sampling']},
 {id:'capsule',title:'Pengembangan kapsul keras',modules:'S08',zones:['prep','capsule','sampling']},
 {id:'film',title:'Penyalutan film',modules:'S10',zones:['prep','coating','sampling']},
 {id:'sugar',title:'Penyalutan gula',modules:'S10',zones:['prep','coating','sampling']},
 {id:'wurster',title:'Penyalutan partikel',modules:'S11',zones:['prep','particle','sampling']},
 {id:'spray',title:'Pembentukan partikel melalui spray drying',modules:'S11',zones:['prep','particle','sampling']}
] as const satisfies ReadonlyArray<{id:string;title:string;modules:string;zones:readonly B07ZoneId[]}>;
export type ProjectId=typeof projects[number]['id'];
export const byId=(id:string)=>projects.find(p=>p.id===id);
export function lotSummary(){
 const log=readLog();
 if(!log)return null;
 const state=replay(log);
 return {lot:log.origin.lot,independent:!!log.origin.independent,events:log.events.map(e=>e.id),
  materials:state.study.materials.map(m=>({id:m.id,parent:m.parent,condition:m.condition,remainingG:m.remaining})),
  tablets:state.lots.map(m=>({id:m.id,parent:m.parent,condition:m.condition,remainingG:m.remaining/1000})),
  capsules:state.capsules.runs.map(r=>({id:r.id,source:r.source,phase:r.phase})),
  coating:state.coating.runs.map(r=>({id:r.id,source:r.plan.source,phase:r.phase})),
  samples:state.coating.samples.map(s=>({id:s.id,source:s.source,purpose:s.purpose,status:s.status})),
  particle:state.engineering.runs.map(r=>({id:r.id,raw:r.plan.raw,phase:r.phase,samples:r.samples.map(s=>s.id)}))};
}
export type TrialSnapshot=NonNullable<ReturnType<typeof lotSummary>>;
export type Note={id:string;at:string;project:ProjectId;objective:string;source:string;checkpoint:TrialSnapshot|null};
const key='pharmvr.pilot.b07.formulator.v1';
export function readNotes():Note[]{
 const raw=workspaceStorage.getItem(key);if(!raw)return [];
 const book=JSON.parse(raw);
 if(book?.version!==1||!Array.isArray(book.notes)||!book.notes.every((n:Note)=>n&&typeof n.id==='string'&&typeof n.at==='string'&&byId(n.project)&&typeof n.objective==='string'&&typeof n.source==='string'&&(n.checkpoint===null||typeof n.checkpoint?.lot==='string')))throw Error('Catatan ELN lokal tidak dapat dibaca.');
 return book.notes;
}
export async function addNote(note:Note){
 if(!note.objective.trim()||!note.source.trim())throw Error('Isi tujuan percobaan dan asal bahan.');
 if(!navigator.locks)throw Error('Penyimpanan ELN membutuhkan browser dengan penguncian transaksi.');
 return navigator.locks.request(key,()=>{const notes=readNotes();if(notes.some(n=>n.id===note.id))return notes;
  const next=[...notes,note];workspaceStorage.setItem(key,JSON.stringify({version:1,notes:next}));return next;});
}
