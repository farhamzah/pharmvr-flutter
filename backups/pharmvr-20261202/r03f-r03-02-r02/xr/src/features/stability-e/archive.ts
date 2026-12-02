import {workspaceStorage} from '../eln-f/workspace';
import type {Form,StationId} from '../analytical-c/methods';
import type {Source,TrialMode} from '../analytical-c/ledger';
import type {Formula} from '../development-d/notebook';

export const archiveKey='pharmvr.rd.archive.e/1';
export const model='E-CHAMBER-SYN/1';
export const shelves=['S1','S2','S3'] as const;
export const forms:Form[]=['tablet','capsule','granule','powder','suppository','ovule'];
export type Reading={hour:number;c:number;rh:number;outside:boolean;event:'penempatan'|'normal'|'gangguan'|'pemulihan'};
export type Excursion={id:string;start:number;last:number;recovered?:number;investigation?:string;impact?:string;corrective?:string;closed?:number;disposition?:'hold'|'investigational'};
export type Pull={id:string;day:number;hour:number;qty:number;station:StationId;method:string};
export type Study={id:string;project:string;formula:string;formulaTime:string;lot:string;container:string;origin:string;originRun?:string;originContainer?:string;form:Form;pack:string;purpose:string;mode:TrialMode;temp:number;rh:number;toleranceC:number;toleranceRH:number;days:number[];per:number;retain:number;stock:number;rack:string;placed:boolean;hour:number;readings:Reading[];alarms:Excursion[];pulls:Pull[];interpretation?:string};
export type Transfer={id:string;dossier:string;reviewer:string;at:string;project:string;formula:string;formulaTime:string;mode:TrialMode;sending:string;receiving:string;decision:string;rationale:string;gaps:{topic:string;status:string;basis:string;evidenceRef?:string}[];residual:string;control:string;next:string;packet:unknown};
export type Dossier={id:string;at:string;project:string;formula:string;formulaTime:string;mode:TrialMode;sending:string;receiving:string;author:string;objective:string;packet:unknown};
export type Archive={dossiers?:Dossier[];schema:1;revision:number;studies:Study[];transfers:Transfer[]};
export const decisions=['Lanjutkan eksperimen','Revisi formula','Tahan untuk investigasi','Ajukan transfer teknologi'];
export const topics=['Fasilitas','Peralatan','Metode analitik','Dokumentasi','Risiko scale-up'];
export function must(ok:unknown,msg:string):asserts ok{if(!ok)throw Error(msg);}
export function numeric(s:string){return s.trim()?Number(s.replace(',','.')):NaN;}
export function readArchive():Archive{
 const raw=workspaceStorage.getItem(archiveKey);if(!raw)return {schema:1,revision:0,studies:[],transfers:[]};
 const b=JSON.parse(raw);must(b.schema===1&&Number.isSafeInteger(b.revision)&&Array.isArray(b.studies)&&Array.isArray(b.transfers),'Format arsip stabilitas belum dikenali.');return b;
}
export async function update(rev:number,change:(b:Archive)=>void){
 must(navigator.locks,'Gunakan localhost atau HTTPS dengan dukungan penguncian browser.');
 return navigator.locks.request(archiveKey,()=>{const b=readArchive();must(b.revision===rev,'Arsip berubah di tab lain. Periksa data terbaru sebelum mencoba kembali.');change(b);b.revision++;workspaceStorage.setItem(archiveKey,JSON.stringify(b));return b;});
}
export type Protocol=Pick<Study,'originContainer'|'originRun'|'container'|'origin'|'lot'|'form'|'pack'|'purpose'|'temp'|'rh'|'toleranceC'|'toleranceRH'|'days'|'per'|'retain'|'stock'|'rack'>;
export function design(b:Archive,project:string,f:Formula,mode:TrialMode,i:Protocol){
 must(['Training','Practice','Assessment'].includes(mode)&&f.authorMode===mode&&f.id.startsWith(project+'/F'),'Pilih versi formula yang dibuat pada mode studi ini.');
 must([i.lot,i.origin,i.container,i.pack,i.purpose].every(x=>x.trim()),'Lengkapi identitas asal, wadah, kemasan dan tujuan studi.');
 must(!b.studies.some(s=>s.container===i.container),'Wadah sumber sudah dialokasikan ke studi lain.');
 must(forms.includes(i.form)&&shelves.some(s=>s===i.rack),'Pilih bentuk prototipe dan posisi rak.');
 must(Number.isFinite(i.temp)&&i.temp>=5&&i.temp<=60&&Number.isFinite(i.rh)&&i.rh>=20&&i.rh<=90,'Masukkan kondisi dalam domain model latihan 5–60 °C dan 20–90 %RH.');
 must(i.toleranceC>0&&i.toleranceC<=5&&i.toleranceRH>0&&i.toleranceRH<=10,'Tentukan toleransi latihan untuk kedua sensor (hingga 5 °C dan 10 %RH).');
 must(i.days.length>0&&i.days.length<=12&&i.days.every((d,k)=>Number.isSafeInteger(d)&&d>=0&&d<=730&&(k===0||d>i.days[k-1])),'Jadwal harus berupa hari bulat berurutan yang unik, dari 0 sampai 730.');
 must([i.per,i.retain,i.stock].every(v=>Number.isSafeInteger(v)&&v>0)&&i.per*i.days.length+i.retain<=i.stock,'Saldo prototipe harus mencukupi seluruh pengambilan dan retain.');
 const id='ST-'+crypto.randomUUID();const s:Study={...i,id,formula:f.id,formulaTime:f.at,project,mode,placed:false,hour:0,readings:[],alarms:[],pulls:[]};b.studies.push(s);return s;
}
export const amountUnit=(form:Form)=>form==='granule'||form==='powder'?'mg':'unit';
export function place(s:Study){
 must(!s.placed,'Sampel sudah ditempatkan.');s.placed=true;
 s.readings.push({hour:0,c:s.temp,rh:s.rh,outside:false,event:'penempatan'});
}
export function advance(s:Study,hours:number,fault:boolean){
 must(s.placed&&!s.interpretation&&Number.isInteger(hours)&&hours>=1&&hours<=168&&s.hour+hours<=730*24,'Majukan 1–168 jam per langkah pada studi berjalan.');
 const end=s.hour+hours;while(s.hour<end){
  s.hour=Math.min(end,s.hour+6);const wave=Math.sin(s.hour*.33)*.23;
  const c=Math.round((s.temp+(fault?s.toleranceC+2:wave*s.toleranceC))*100)/100;
  const rh=Math.round(Math.min(100,s.rh+(fault?s.toleranceRH+4:wave*s.toleranceRH))*100)/100;
  const outside=Math.abs(c-s.temp)>s.toleranceC||Math.abs(rh-s.rh)>s.toleranceRH;
  const alarm=s.alarms.at(-1);const recovering=!outside&&alarm&&alarm.recovered==null;
  s.readings.push({hour:s.hour,c,rh,outside,event:outside?'gangguan':recovering?'pemulihan':'normal'});
  if(outside){if(alarm&&alarm.recovered==null)alarm.last=s.hour;else s.alarms.push({id:s.id+'/X'+(s.alarms.length+1),start:s.hour,last:s.hour});}
  if(recovering)alarm.recovered=s.hour;
 }
}
export function investigate(s:Study,id:string,cause:string,impact:string,action:string,disposition:string){
 const a=s.alarms.find(x=>x.id===id);must(a&&a.closed==null&&a.recovered!=null,'Pulihkan kondisi dan rekam pembacaan dalam batas dahulu.');
 must([cause,impact,action].every(v=>v.trim().length>=4),'Catat penyelidikan, dampak sampel dan tindakan koreksi.');must(disposition==='hold'||disposition==='investigational','Catat keputusan penanganan sampel.');Object.assign(a,{disposition,closed:s.hour,investigation:cause.trim(),impact:impact.trim(),corrective:action.trim()});
}
export const allowedMethods=(f:Form):StationId[]=>f==='powder'||f==='granule'?['lod','sieve','flow','density',...(f==='granule'?['dissolution' as const]:[])]:f==='suppository'||f==='ovule'?['visual','balance']:['visual','balance','disintegration','dissolution'];
export function allocate(s:Study,day:number,station:StationId,method:string){
 must(s.placed&&!s.interpretation&&s.days.includes(day)&&day*24<=s.hour,'Titik waktu belum jatuh tempo atau studi sudah ditutup.');
 must(s.alarms.every(a=>a.closed!=null),'Selesaikan investigasi excursion sebelum mengeluarkan sampel.');
 must(!s.alarms.some(a=>a.disposition==='hold'),'Sampel ditahan berdasarkan investigasi. Pertahankan studi dan histori paparan.');
 must(!s.pulls.some(p=>p.day===day)&&allowedMethods(s.form).includes(station),'Titik waktu sudah dialokasikan atau metode tidak sesuai.');
 must(s.stock-s.retain-s.pulls.reduce((n,p)=>n+p.qty,0)>=s.per,'Saldo teralokasi tidak mencukupi.');
 const p={id:s.id+'/H'+day,day,hour:s.hour,qty:s.per,station,method};s.pulls.push(p);return p;
}
export function stabilitySources(b=readArchive()):Source[]{
 return b.studies.flatMap(s=>s.pulls.map(p=>({id:p.id,parent:s.id,originLot:s.lot,condition:s.pack+' · hari rencana '+p.day+' · aktual jam '+p.hour,purpose:p.station,form:s.form,provenance:'stability-local' as const,modelVersion:model,sourceMode:s.mode,formulaKey:s.formula,formulaTime:s.formulaTime,projectKey:s.project,massMg:amountUnit(s.form)==='mg'?p.qty:null,units:amountUnit(s.form)==='unit'?p.qty:null})));
}

