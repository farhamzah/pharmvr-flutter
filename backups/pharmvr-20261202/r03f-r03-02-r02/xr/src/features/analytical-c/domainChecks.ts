import {demand} from './methods';
import type {Action,Ledger} from './ledger';
/** Version 1 accepts only explicit command fields. An offline review cannot promote a result to academic or expert status. */
export function validateAction(a:Action){
 const keys={
  receive:['type','sourceId','observed','station'],use:['type','sampleId','station','quantity','mode'],
  instrument:['type','testId','station','mode','kind','seconds','note'],finish:['type','testId','raw','interpretation','mode','instrument'],review:['type','testId','note']
 };
 demand(Object.hasOwn(keys,a.type),'Transisi tidak tersedia untuk pencatatan lokal.');
 demand(Object.keys(a).every(k=>keys[a.type].includes(k)),'Kolom keputusan/kewenangan tambahan tidak diterima.');
 if(a.type==='instrument')demand(['trip','close','correct'].includes(a.kind)&&Number.isInteger(a.seconds)&&a.seconds>=0&&typeof a.note==='string'&&a.note.trim().length>0,'Aksi interlock tidak sah.');
 if(a.type==='finish'&&a.instrument!==undefined){
  const audit=a.instrument;
  demand(audit&&Object.keys(audit).every(k=>['version','elapsedSeconds','actions'].includes(k))&&audit.version===1&&Number.isInteger(audit.elapsedSeconds)&&audit.elapsedSeconds>=0&&Array.isArray(audit.actions),'Format catatan instrumen tidak sesuai.');
  let seconds=0,held=false;
  for(const item of audit.actions){
   demand(item&&Object.keys(item).every(k=>['kind','seconds','note'].includes(k))&&(item.kind==='trip'||item.kind==='correct'&&held)&&Number.isInteger(item.seconds)&&item.seconds>=seconds&&item.seconds<=audit.elapsedSeconds&&typeof item.note==='string'&&item.note.trim().length>0,'Urutan atau keterangan koreksi instrumen tidak sesuai.');
   held=item.kind==='trip';seconds=item.seconds;
  }
  demand(!held,'Perbaiki interlock sebelum menyelesaikan pengujian.');
 }
 if(a.type==='use'||a.type==='finish'||a.type==='instrument')demand(['Training','Practice','Assessment'].includes(a.mode),'Mode pengujian harus tercatat saat mengeluarkan dan menyelesaikan alikuot.');
}
export function checkStoredLedger(l:Ledger){
 demand(l.samples.every(s=>['diterima','digunakan','selesai diuji','ditinjau'].includes(s.status))&&
 l.tests.every(t=>['digunakan','selesai diuji','ditinjau'].includes(t.status)&&(t.mode===undefined||['Training','Practice','Assessment'].includes(t.mode)))&&
 l.events.every(e=>e.authority==='local-training'),'Status atau kewenangan jurnal lokal tidak dikenali.');
}
