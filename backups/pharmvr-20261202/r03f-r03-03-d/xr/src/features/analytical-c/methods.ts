export type StationId='flow'|'density'|'sieve'|'lod'|'visual'|'balance'|'dimensions'|'breaking'|'friability'|'capsule'|'disintegration'|'dissolution'|'hplc'|'uv';
export type Form='powder'|'granule'|'tablet'|'capsule'|'dispersion'|'suppository'|'ovule';
export type Raw=Record<string,string>;
export interface Field{key:string;label:string;unit:string;hint:string}
export interface Method{id:StationId;label:string;version:string;module:'S06'|'S09'|'S12';destructive:boolean;fields:Field[];forms:Form[];principle:string}
export interface Value{label:string;value:number;unit:string}
export interface Result{values:Value[];series?:{x:number;y:number}[];basis:string}
const solids:Form[]=['powder','granule'],units:Form[]=['tablet','capsule'];
const field=(key:string,label:string,unit:string,hint='Satu angka; gunakan titik untuk desimal.'):Field=>({key,label,unit,hint});
const list=(key:string,label:string,unit:string)=>field(key,label,unit,'Pisahkan bacaan berurutan dengan koma; gunakan titik untuk desimal.');
const text=(key:string,label:string)=>field(key,label,'','Catat sesuai lembar metode atau pengamatan.');
const make=(id:StationId,label:string,module:Method['module'],forms:Form[],destructive:boolean,principle:string,fields:Field[]):Method=>({id,label,module,forms,destructive,principle,fields,version:'C-'+id.toUpperCase()+'-SIM/1'});
const cal=[text('standardId','Identitas larutan stok standar'),field('stock','Konsentrasi stok standar','µg/mL'),list('standardTakes','Volume stok dipipet untuk setiap tingkat','mL'),field('flask','Volume akhir tiap labu standar','mL'),text('samplePrep','Identitas preparasi sampel'),list('levels','Konsentrasi standar hasil preparasi','µg/mL'),list('responses','Respons standar','respons'),field('blank','Respons blanko','respons'),field('sampleSignal','Respons sampel','respons'),field('dilution','Faktor pengenceran sampel','×')];
export const METHODS:Record<StationId,Method>={
 visual:make('visual','Inspeksi visual per unit','S09',units,false,'Periksa tiap unit pada latar kontras di bawah pencahayaan yang dicatat. Pertahankan urutan unit dan uraikan temuan yang terlihat.',[text('lighting','Pencahayaan dan latar pembanding'),list('appearance','Pengamatan tiap unit sesuai urutan','deskripsi'),list('marks','Penanda ada temuan per unit (1 = ada, 0 = tidak)','0/1')]),
 flow:make('flow','Pengukuran aliran serbuk','S06',solids,true,'Ukur massa yang mengalir dan waktu, lalu ukur tinggi serta jari-jari kerucut. Sisihkan fraksi yang telah ditangani.',[field('mass','Massa melalui orifis','g'),field('seconds','Waktu alir','s'),field('height','Tinggi kerucut','mm'),field('radius','Jari-jari dasar','mm')]),
 density:make('density','Densitas curah dan ketuk','S06',solids,true,'Baca volume awal dan akhir pada alikuot yang sama. Pisahkan fraksi terketuk dari stok awal.',[field('mass','Massa sampel','g'),field('bulk','Volume curah awal','mL'),field('tapped','Volume akhir setelah pengetukan','mL'),field('taps','Jumlah ketukan yang dicatat','ketukan')]),
 sieve:make('sieve','Analisis ayakan','S06',solids,true,'Setiap fraksi tertahan dipertahankan terpisah, sehingga alikuot asal tidak tersedia untuk uji lain.',[field('mass','Massa awal','g'),list('openings','Bukaan ayakan menurun, pan terakhir 0','µm'),list('retained','Massa masing-masing fraksi termasuk pan','g')]),
 lod:make('lod','Susut pengeringan','S06',solids,true,'Timbang wadah dan sampel sebelum serta sesudah pengeringan pada kondisi yang dicatat.',[field('tare','Tara wadah','g'),field('wet','Wadah + sampel awal','g'),field('dry','Wadah + residu akhir','g'),field('temperature','Suhu metode latihan','°C'),text('endpoint','Kriteria akhir yang digunakan')]),
 balance:make('balance','Penimbangan unit','S09',units,false,'Catat massa tiap unit dengan neraca yang sudah ditara.',[list('masses','Massa netto setiap unit','mg')]),
 dimensions:make('dimensions','Dimensi tablet','S09',['tablet'],false,'Ukur ketebalan dan diameter pada unit yang sama.',[list('thickness','Ketebalan setiap unit','mm'),list('diameters','Diameter setiap unit','mm')]),
 breaking:make('breaking','Gaya pecah tablet','S09',['tablet'],true,'Catat gaya pada saat tablet pecah untuk tiap unit.',[list('forces','Gaya pecah per unit','N')]),
 friability:make('friability','Friabilitas tablet','S09',['tablet'],true,'Bandingkan massa kelompok tablet sebelum dan sesudah abrasi serta pembersihan debu.',[field('initial','Massa kelompok awal','g'),field('final','Massa kelompok akhir','g'),field('count','Jumlah tablet dalam kelompok','unit'),field('turns','Jumlah putaran','putaran')]),
 capsule:make('capsule','Evaluasi massa isi kapsul','S09',['capsule'],true,'Pasangkan massa kapsul utuh dengan massa cangkang kosong dari unit yang sama.',[list('gross','Massa kapsul utuh','mg'),list('shell','Tara cangkang pasangannya','mg')]),
 disintegration:make('disintegration','Waktu hancur','S09',units,true,'Amati saat tiap unit mencapai akhir pengamatan pada rak alat waktu hancur.',[text('medium','Media metode'),field('temperature','Suhu media','°C'),list('times','Waktu hancur tiap unit','s')]),
 dissolution:make('dissolution','Profil disolusi','S12',['tablet','capsule','granule'],true,'Ikuti satu bejana per pengujian. Simpan setiap waktu sampling, volume alikuot dan perlakuan media.',[text('apparatus','Alat pengaduk (paddle atau basket)'),text('medium','Identitas media'),field('rpm','Kecepatan pengadukan','rpm'),field('temp','Suhu bejana','°C'),field('volume','Volume media awal','mL'),field('aliquot','Volume tetap tiap alikuot','mL'),text('replacement','Penggantian dengan media segar setara (ya/tidak)'),list('times','Waktu sampling','menit'),list('concentrations','Konsentrasi sampel analitik sintetis','µg/mL'),field('dose','Jumlah analit acuan sintetis per bejana','mg'),field('dilution','Faktor pengenceran sampel','×')]),
 hplc:make('hplc','Respons HPLC','S12',['dispersion'],true,'Kalibrasi luas puncak dengan standar sintetis. Catat identitas preparasi dan waktu retensi.',[...cal,field('retention','Waktu retensi puncak yang diintegrasi','menit')]),
 uv:make('uv','Respons UV-Vis','S12',['dispersion'],true,'Gunakan respons standar dan sampel pada panjang gelombang yang sama setelah koreksi blanko.',[...cal,field('wavelength','Panjang gelombang','nm')]),
};
METHODS.dissolution.fields.push(field('portionMg','Massa fraksi jika menggunakan granul lepas','mg','Wajib untuk granul. Kosongkan jika menggunakan tablet atau kapsul per unit.'));
export const DATASET_VERSION='C-ANALYTICAL-SYNTHETIC/1';
export const COMPARISON_VERSION='D-ANALYTICAL-COMPARISON/2';
export function datasetVersion(k:StationId,form:Form){return METHODS[k].module==='S06'||k==='visual'||(k==='dissolution'&&form==='granule')?COMPARISON_VERSION:DATASET_VERSION;}
const demo:Record<StationId,Raw>={
 visual:{lighting:'Pencahayaan difus; latar abu netral',appearance:'permukaan seragam,tepi sumbing,permukaan seragam,permukaan seragam,permukaan seragam,permukaan seragam',marks:'0,1,0,0,0,0'},
 flow:{mass:'10',seconds:'4',height:'16',radius:'26'},density:{mass:'10',bulk:'20',tapped:'16',taps:'250'},
 sieve:{mass:'10',openings:'500,250,125,0',retained:'1.1,3.3,4.4,1.2'},
 lod:{tare:'8',wet:'10',dry:'9.93',temperature:'80',endpoint:'Titik akhir contoh pada lembar latihan LOD-01'},
 balance:{masses:'249,253,251'},dimensions:{thickness:'3.01,3.05,3.03',diameters:'8.01,8,8.02'},breaking:{forces:'42,47,45'},
 friability:{initial:'2.4',final:'2.385',count:'10',turns:'100'},capsule:{gross:'342,345,341',shell:'91,93,92'},
 disintegration:{medium:'Media latihan DT-01',temperature:'37',times:'302,319,311'},
 dissolution:{apparatus:'paddle',medium:'Media simulasi D-01',rpm:'50',temp:'37',volume:'750',aliquot:'5',replacement:'ya',times:'5,10,20,35',concentrations:'4,11,20,29',dose:'25',dilution:'1'},
 hplc:{standardId:'STD-SIM-HPLC-1',samplePrep:'PREP-SIM-1',levels:'1,2,4,6,8',responses:'102,201,403,602,802',blank:'2',sampleSignal:'453',dilution:'2',retention:'3.2'},
 uv:{standardId:'STD-SIM-UV-1',samplePrep:'PREP-SIM-2',levels:'1,2,4,6,8',responses:'0.112,0.213,0.411,0.613,0.812',blank:'0.012',sampleSignal:'0.463',dilution:'2',wavelength:'265'}
};
const powderComparison:Partial<Record<StationId,Raw>>={
 flow:{seconds:'6.4',height:'22',radius:'25'},density:{bulk:'22',tapped:'16'},
 sieve:{retained:'0.2,1.1,4.1,4.5'},lod:{dry:'9.960',endpoint:'Titik akhir simulasi LOD-01, massa akhir dicatat untuk pasangan serbuk/granul.'}
};
const granuleComparison:Partial<Record<StationId,Raw>>={
 flow:{seconds:'3.2',height:'14',radius:'28'},density:{bulk:'17.5',tapped:'15.8'},
 sieve:{retained:'2.5,5.2,1.9,0.3'},lod:{dry:'9.925',endpoint:'Titik akhir simulasi LOD-01, massa akhir dicatat untuk pasangan serbuk/granul.'},
 dissolution:{concentrations:'6,15,24,30'}
};
export function exampleRaw(station:StationId,form?:Form,reference?:string):Raw{
 const r={...demo[station]};
 const version=form?datasetVersion(station,form):DATASET_VERSION;
 if(reference===undefined?version===COMPARISON_VERSION:reference===COMPARISON_VERSION||reference.startsWith(COMPARISON_VERSION+'/')){
  if(form==='powder')Object.assign(r,powderComparison[station]);
  if(form==='granule')Object.assign(r,granuleComparison[station]);
 }
 if(station==='dissolution')r.portionMg=form==='granule'?'500':'';
 if(station==='hplc'||station==='uv')Object.assign(r,{stock:'10',standardTakes:'1,2,4,6,8',flask:'10'});
 if(form==='capsule'&&station==='balance')r.masses='342,345,341';
 if(form==='capsule'&&station==='visual')Object.assign(r,{appearance:'cangkang utuh,retak memanjang,cangkang utuh,sambungan renggang,cangkang utuh,cangkang utuh',marks:'0,1,0,1,0,0'});
 if(form==='capsule'&&station==='dissolution')Object.assign(r,{apparatus:'basket',medium:'Media simulasi D-02',rpm:'75',concentrations:'2,8,17,24',replacement:'tidak'});
 return r;
}
export function demand(ok:unknown,message:string):asserts ok{if(!ok)throw Error(message);}
function scalar(s:string,label:string){demand(typeof s==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s.trim()),'Periksa angka '+label+'.');const n=Number(s);demand(Number.isFinite(n),'Bacaan tidak hingga.');return n;}
export function calculate(station:StationId,r:Raw):Result{
 const m=METHODS[station];demand(m,'Metode tidak dikenal.');
 const num=(key:string,zero=false)=>{const n=scalar(r[key],key);demand(zero?n>=0:n>0,'Periksa rentang '+key+'.');return n;};
 const seq=(key:string,zero=false)=>{const arr=(r[key]??'').split(',').map(v=>scalar(v,key));demand(arr.length>0&&arr.length<=200&&arr.every(x=>zero?x>=0:x>0),'Deret '+key+' tidak sesuai.');return arr;};
 const dim=(a:number[],b:number[])=>demand(a.length===b.length,'Jumlah observasi berpasangan tidak sama.');
 const str=(k:string)=>{demand(typeof r[k]==='string'&&r[k].trim().length>0,'Lengkapi '+k+'.');return r[k].trim();};
 const sum=(a:number[])=>a.reduce((t,x)=>t+x,0),mean=(a:number[])=>sum(a)/a.length;
 const out:Result={values:[],basis:m.version};
 const value=(label:string,v:number,unit:string)=>{demand(Number.isFinite(v),'Hasil tidak terdefinisi.');out.values.push({label,value:v,unit});};
 const observations=(title:string,a:number[],unit:string)=>{a.forEach((v,i)=>value(title+' U'+(i+1),v,unit));value('Rerata '+title.toLowerCase(),mean(a),unit);};
 switch(station){
 case 'visual':{str('lighting');const notes=str('appearance').split(',').map(v=>v.trim()),marks=seq('marks',true);
  demand(notes.length===marks.length&&notes.every(v=>v.length>=3)&&marks.every(v=>v===0||v===1),'Catat satu pengamatan dan penanda 0 atau 1 untuk setiap unit dalam urutan yang sama.');
  value('Unit diperiksa',marks.length,'unit');value('Unit dengan temuan visual',sum(marks),'unit');value('Proporsi unit dengan temuan',100*sum(marks)/marks.length,'%');break;}
 case 'flow':value('Laju alir',num('mass')/num('seconds'),'g/s');value('Sudut diam',180/Math.PI*Math.atan2(num('height'),num('radius')),'°');break;
 case 'density':{const mass=num('mass'),v0=num('bulk'),vf=num('tapped');demand(vf<=v0&&Number.isSafeInteger(num('taps')),'Periksa volume ketuk dan jumlah ketukan.');value('Densitas curah',mass/v0,'g/mL');value('Densitas ketuk',mass/vf,'g/mL');value('Indeks Carr',100*(v0-vf)/v0,'%');value('Rasio Hausner',v0/vf,'1');break;}
 case 'sieve':{const mass=num('mass'),open=seq('openings',true),held=seq('retained',true);dim(open,held);demand(open.length>=2&&open.at(-1)===0&&open.every((v,i)=>!i||v<open[i-1]),'Urutkan bukaan menurun sampai pan.');const total=sum(held);demand(total>0&&total<=mass+1e-9,'Massa fraksi di luar neraca.');held.forEach((v,i)=>value(open[i]?'Tertahan '+open[i]+' µm':'Fraksi pan',100*v/mass,'% massa awal'));value('Pemulihan',100*total/mass,'%');value('Tidak terpungut',Math.max(0,mass-total),'g');break;}
 case 'lod':{const tare=num('tare',true),wet=num('wet'),dry=num('dry',true);demand(wet>tare&&dry>=tare&&dry<=wet,'Periksa tara dan massa setelah pengeringan.');num('temperature');str('endpoint');value('Susut pengeringan',100*(wet-dry)/(wet-tare),'% massa awal');out.basis+=' · kehilangan massa pada kondisi metode; termasuk komponen volatil';break;}
 case 'balance':observations('Massa',seq('masses'),'mg');break;
 case 'dimensions':{const a=seq('thickness'),b=seq('diameters');dim(a,b);observations('Ketebalan',a,'mm');observations('Diameter',b,'mm');break;}
 case 'breaking':observations('Gaya pecah',seq('forces'),'N');break;
 case 'friability':{const a=num('initial'),b=num('final');demand(b<=a&&Number.isSafeInteger(num('count'))&&Number.isSafeInteger(num('turns')),'Periksa massa dan hitungan utuh.');value('Kehilangan massa',100*(a-b)/a,'%');break;}
 case 'capsule':{const gross=seq('gross'),tare=seq('shell');dim(gross,tare);demand(gross.every((v,i)=>v>=tare[i]),'Massa cangkang melebihi massa utuh.');observations('Massa isi',gross.map((v,i)=>v-tare[i]),'mg');break;}
 case 'disintegration':str('medium');num('temperature');observations('Waktu hancur',seq('times'),'s');break;
 case 'dissolution':{
  const apparatus=str('apparatus').toLowerCase(),repl=str('replacement').toLowerCase();str('medium');num('temp');num('rpm');demand(['paddle','basket'].includes(apparatus)&&['ya','tidak'].includes(repl),'Periksa sistem pengaduk dan penggantian media.');
  const vol=num('volume'),a=num('aliquot'),t=seq('times');demand(a<vol&&(repl==='ya'||a*t.length<vol)&&t.every((v,i)=>!i||v>t[i-1]),'Periksa urutan waktu dan volume tersisa.');
  value('Total volume diambil',a*t.length,'mL');
  if(!r.concentrations?.trim()&&!r.dose?.trim()){out.basis+=' · catatan operasi dan sampling tanpa kadar analit';break;}
  const c=seq('concentrations',true),dose=num('dose'),dil=num('dilution');dim(t,c);let removed=0;out.series=t.map((x,i)=>{
   const ci=c[i]*dil,container=vol-(repl==='ya'?0:i*a),mg=(ci*container+removed)/1000;
   removed+=ci*a;const y=100*mg/dose;value('Pelepasan pada '+x+' menit',y,'% acuan');return {x,y};});
  out.basis+=' · konsentrasi terkoreksi pengenceran, kehilangan analit pada alikuot terdahulu dikembalikan dalam neraca';break;
 }
 case 'hplc':case 'uv':{
  str('standardId');str('samplePrep');num(station==='uv'?'wavelength':'retention');const x=seq('levels',true),y=seq('responses',true);dim(x,y);
  const stock=num('stock'),finalVolume=num('flask'),taken=seq('standardTakes',true);dim(taken,x);
  demand(taken.every((v,i)=>v<=finalVolume&&Math.abs(x[i]-stock*v/finalVolume)<=1e-6*Math.max(1,x[i])),'Cek konsentrasi dan volume alikuot stok terhadap volume akhir tiap labu.');
  const blank=num('blank',true),signal=num('sampleSignal',true)-blank,dil=num('dilution'),response=y.map(v=>v-blank);
  demand(x.length>=3&&new Set(x).size===x.length,'Standar pelatihan memerlukan sedikitnya tiga tingkat berbeda.');
  const mx=mean(x),my=mean(response),dx=sum(x.map(v=>(v-mx)**2)),dy=sum(response.map(v=>(v-my)**2));
  demand(dx>0&&dy>0,'Kalibrasi konstan tidak dapat diinversi.');const slope=sum(x.map((v,i)=>(v-mx)*(response[i]-my)))/dx,intercept=my-slope*mx;
  demand(slope>0,'Kemiringan kalibrasi harus positif untuk model ini.');const concentration=(signal-intercept)/slope;
  demand(concentration>=Math.min(...x)&&concentration<=Math.max(...x),'Respons sampel di luar rentang kalibrasi. Periksa preparasi atau pengenceran.');
  value('Kemiringan',slope,'respons/(µg/mL)');value('Intersep',intercept,'respons');value('R²',1-sum(x.map((v,i)=>(response[i]-slope*v-intercept)**2))/dy,'1');value('Konsentrasi preparasi asal',concentration*dil,'µg/mL');out.series=x.map((v,i)=>({x:v,y:response[i]}));
  out.basis+=' · regresi linear tak berbobot, respons dikoreksi blanko. Batas penerimaan metode menunggu kajian.';break;
 }}
 return out;
}
