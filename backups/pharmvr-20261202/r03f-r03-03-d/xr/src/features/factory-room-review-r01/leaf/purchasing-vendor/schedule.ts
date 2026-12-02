import {PRProblem, type Snapshot} from './domain.js';
export interface ScheduledOperation {id:string;title:string;resource:string;start:number;duration:number}
export interface PlanInput {operations:ScheduledOperation[];reason:string}
export interface Plan {version:number;status:'DRAFT'|'PLAN_SUBMITTED_FOR_REVIEW';base_time:string;operations:ScheduledOperation[];reason:string;history:{version:number;reason:string;at:string}[]}
export const initialPlan=():Plan=>({version:1,status:'DRAFT',base_time:'2026-11-22T08:00:00Z',reason:'Rencana awal sintetis; perlu pemeriksaan material dan FBD.',history:[],operations:[
  {id:'WEIGHING',title:'Penimbangan',resource:'BALANCE-01',start:0,duration:1},
  {id:'HSG',title:'Granulasi · HSG',resource:'HSG-01',start:1,duration:1},
  {id:'FBD',title:'Pengeringan · FBD',resource:'FBD-01',start:2,duration:2},
  {id:'FINAL_MIXING',title:'Final mixing',resource:'IBC-01',start:4,duration:1},
  {id:'TABLETTING',title:'Tabletting',resource:'PRESS-01',start:5,duration:2},
  {id:'COATING',title:'Coating',resource:'COATER-01',start:7,duration:2},
  {id:'PRIMARY_PACKAGING',title:'Primary packing',resource:'BLISTER-01',start:9,duration:2},
  {id:'SECONDARY_PACKAGING',title:'Secondary packing',resource:'SECONDARY-01',start:11,duration:2},
]});
export function scheduleProblems(snapshot:Snapshot,operations=snapshot.plan.operations):string[]{
  const template=initialPlan().operations,problems:string[]=[];
  if(operations.length!==template.length||template.some((t,i)=>operations[i]?.id!==t.id||operations[i]?.resource!==t.resource||operations[i]?.duration!==t.duration))return ['Urutan, mesin atau durasi operasi tidak sesuai fixture.'];
  for(let i=0;i<operations.length;i++){
    const op=operations[i];
    if(!Number.isFinite(op.start)||op.start<0||op.start>48||op.start*2!==Math.round(op.start*2))problems.push(op.title+': slot harus kelipatan 30 menit pada rentang 0–48 jam.');
    if(i&&op.start<operations[i-1].start+operations[i-1].duration)problems.push(op.title+': dependensi proses belum selesai.');
    for(let j=0;j<i;j++){const prev=operations[j];if(prev.resource===op.resource&&op.start<prev.start+prev.duration&&prev.start<op.start+op.duration)problems.push(op.title+': kapasitas mesin bertabrakan.');}
    if(op.resource===snapshot.engineering.resource){
      const origin=Date.parse(snapshot.plan.base_time),start=(Date.parse(snapshot.engineering.start)-origin)/3600000,end=(Date.parse(snapshot.engineering.end)-origin)/3600000;
      if(op.start<end&&op.start+op.duration>start)problems.push('FBD-01 berada dalam jendela maintenance Engineering.');
    }
  }
  return [...new Set(problems)];
}
export function shiftedOperations(plan:Plan,id:string,delta:number){
  const index=plan.operations.findIndex(o=>o.id===id);if(index<0)throw new PRProblem('INVALID_OPERATION','Operasi tidak dikenal.');
  return plan.operations.map((op,i)=>({...op,start:i>=index?Math.round((op.start+delta)*2)/2:op.start}));
}
export function validatePlan(snapshot:Snapshot,input:PlanInput){
  if(!input||!Array.isArray(input.operations)||typeof input.reason!=='string'||input.reason.trim().length<20||input.reason.length>1000)throw new PRProblem('PLAN_REASON_REQUIRED','Jelaskan alasan revisi jadwal (20–1.000 karakter).');
  const problems=scheduleProblems(snapshot,input.operations);if(problems.length)throw new PRProblem('SCHEDULE_CONFLICT',problems.join(' '));
}
