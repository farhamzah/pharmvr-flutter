export const PROFILE = 'RND-B/1.0';
export const stations = ['hsg','cw','fbd','bt','hw','as','press'] as const;
export type Station = typeof stations[number];
export type Route = 'basah'|'kering'|'langsung';
export type Condition = 'premiks'|'granul basah'|'granul basah tersizing'|'kering parsial'|'granul endpoint lokal'|'pita kompak'|'granul hasil mill'|'sampel analitik'|'umpan kempa langsung';
export type Material = {id:string; parent:string|null; lot:string; condition:Condition; grams:number; remaining:number; water:number};
export type Transfer = {id:string; source:string; child:string; lot:string; destination:Station; condition:Condition; input:number; added:number; loss:number; evaporation:number; output:number; basis:string; fractions?:number[]};
export type Study = {profile:typeof PROFILE; route:Route; lot:string; density:number; materials:Material[]; transfers:Transfer[]};
export type Request = {station:Station; source:string; grams:number; loss:number; binder:number; evaporation:number; endpoint:boolean; density:number; rate:number; minutes:number; fractions:number[]; method:string; solventPercent:number; moistureTarget:number};
export const titles:Record<Station,string>={hsg:'VG.Lab · 10 L',cw:'FlexMill-Lab CW-50',fbd:'MP-1 · Development Bowl',bt:'BT 120 Pharma',hw:'FlexMill-Lab HW-1',as:'AS 200 control',press:'Destination kempa langsung'};
export const paths:Record<Route,string>={basah:'HSG → CW-50 → FBD → AS 200',kering:'BT 120 → HW-1 → AS 200',langsung:'Premiks → AS 200 / wadah kempa langsung'};
function check(condition:unknown,message:string):asserts condition{if(!condition)throw new Error(message);}
function grams(value:number){return Number.isSafeInteger(value)&&value>=0;}
export function startStudy(route:Route,mass:number,density:number,lot:string):Study{
 check(lot.trim().length>0&&grams(mass)&&mass>=2000&&mass<=3000,'Trial lokal memakai premiks tertimbang 2–3 kg.');
 check(Number.isFinite(density)&&density>0,'Masukkan densitas curah premiks yang diketahui.');
 return {profile:PROFILE,route,lot,density,materials:[{id:lot+'/01',lot,parent:null,condition:'premiks',grams:mass,remaining:mass,water:0}],transfers:[]};
}
export function perform(study:Study,q:Request):Study{
 const source=study.materials.find(m=>m.id===q.source);
 check(source&&source.lot===study.lot,'Pilih alikuot dari lot aktif.');
 check(grams(q.grams)&&q.grams>0&&q.grams<=source.remaining,'Muatan melebihi sisa alikuot atau belum ditimbang.');
 check([q.loss,q.binder,q.evaporation].every(grams),'Catat massa dalam gram bulat, minimal nol.');
 check(q.station==='hsg'||q.binder===0,'Penambahan binder hanya pada HSG.');
 check(q.station==='fbd'||q.evaporation===0,'Evaporasi hanya pada tahap pengeringan.');
 check(q.method.trim().length>0,'Identifikasi metode atau catatan percobaan.');
 let condition:Condition, basis=q.method.trim();
 const input=source.condition;
 switch(q.station){
 case 'hsg':{
  check(study.route==='basah'&&input==='premiks','HSG menerima premiks jalur basah.');
  const volume=q.grams/1000/study.density;
  check(volume>=3&&volume<=8,'Volume awal premiks harus berada pada 3–8 L dengan densitas yang dicatat.');
  check(q.binder>0&&Number.isFinite(q.density)&&q.density>0,'Timbang larutan binder dan catat densitasnya.');
  const estimate=volume+q.binder/1000/q.density;
  check(estimate<=8,'Estimasi pengisian termasuk binder melebihi volume kerja.');
  basis+=' · estimasi volume aditif '+estimate.toFixed(2)+' L';condition='granul basah';break;}
 case 'cw':check(study.route==='basah'&&input==='granul basah','CW-50 memerlukan alikuot granul basah.');
  check(q.grams>=50&&q.grams<=1000,'Bagi dan timbang 50–1.000 g untuk CW-50.');condition='granul basah tersizing';break;
 case 'fbd':check(study.route==='basah'&&(input==='granul basah tersizing'||input==='kering parsial'),'FBD menerima granul tersizing atau sampel parsial untuk dilanjutkan.');
  check(q.grams>=400&&q.grams<=6000&&q.density===0.5,'Profil kandidat khusus bahan simulasi 0,5 kg/L dan muatan 0,4–6 kg.');
  check(q.evaporation>0,'Catat pengurangan massa dari pengamatan pengeringan.');
  condition=q.endpoint?'granul endpoint lokal':'kering parsial';
  if(q.endpoint)check(q.method.trim().length>=8,'Cantumkan metode dan hasil pemeriksaan endpoint lokal.');
  basis+=' · basis umpan basah konservatif pada simulasi';break;
 case 'bt':check(study.route==='kering'&&input==='premiks','BT 120 menerima premiks jalur kering.');
  check(Number.isFinite(q.rate)&&q.rate>0&&q.rate<=8&&Number.isFinite(q.minutes)&&q.minutes>0&&q.grams<=q.rate*1000*q.minutes/60+1e-7,'Massa harus tercakup oleh laju dan durasi simulasi laktosa (maks. 8 kg/jam).');
  basis+=' · analog laktosa '+q.rate+' kg/jam × '+q.minutes+' menit';condition='pita kompak';break;
 case 'hw':check((study.route==='kering'&&input==='pita kompak')||(study.route==='basah'&&input==='granul endpoint lokal'),'HW-1 hanya menerima pita atau granul kering dalam jalur yang sesuai.');
  check(q.grams>=50&&q.grams<=1000,'Alikuot HW-1 harus 50–1.000 g.');condition='granul hasil mill';break;
 case 'as':check(input==='granul hasil mill'||input==='granul endpoint lokal'||study.route==='langsung'&&input==='premiks','AS 200 memerlukan bahan kering untuk analisis.');
  check(q.grams<=50,'Metode demonstrasi memakai alikuot paling banyak 50 g.');
  check(q.fractions.length===3&&q.fractions.every(grams)&&q.fractions.reduce((a,b)=>a+b,0)+q.loss===q.grams,'Timbang dua fraksi tertahan dan pan. Jumlah fraksi serta kehilangan harus sama dengan umpan.');
  condition='sampel analitik';break;
 case 'press':check(study.route==='langsung'&&input==='premiks','Kempa langsung menerima premiks tanpa granulasi.');condition='umpan kempa langsung';break;
 }
 const inheritedWater=source.grams?source.water*q.grams/source.grams:0;
 check(Number.isFinite(q.solventPercent)&&q.solventPercent>=0&&q.solventPercent<=100,'Fraksi pelarut binder harus 0�100%.');
 const availableWater=inheritedWater+q.binder*q.solventPercent/100;
 check(q.evaporation<=availableWater+1e-8,'Penguapan melebihi inventaris pelarut yang tercatat.');
 const afterEvap=q.grams+q.binder-q.evaporation;
 const water=(availableWater-q.evaporation)*(afterEvap-q.loss)/afterEvap;
 if(q.station==='fbd'&&q.endpoint){
  check(Number.isFinite(q.moistureTarget)&&q.moistureTarget>=0&&q.moistureTarget<=100&&(availableWater-q.evaporation)/afterEvap*100<=q.moistureTarget,'Kadar air neraca model belum mencapai target metode trial.');
  basis+=' � target trial '+q.moistureTarget+'% basis basah';
 }
 const output=q.grams+q.binder-q.loss-q.evaporation;
 check(output>0,'Massa keluaran harus positif setelah kehilangan dan penguapan.');
 const id=study.lot+'/'+String(study.materials.length+1).padStart(2,'0');
 const row:Transfer={id:'T'+(study.transfers.length+1),source:source.id,child:id,lot:study.lot,destination:q.station,condition,input:q.grams,added:q.binder,loss:q.loss,evaporation:q.evaporation,output,basis,...(q.station==='as'?{fractions:q.fractions.slice()}: {})};
 return {...study,materials:[...study.materials.map(m=>m.id===source.id?{...m,remaining:m.remaining-q.grams}:m),{id,lot:study.lot,parent:source.id,condition,grams:output,remaining:output,water}],transfers:[...study.transfers,row]};
}
