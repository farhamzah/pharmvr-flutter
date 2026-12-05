import * as T from 'three';
import type {DevelopmentUnit} from './types';
import type {Lesson, Motion, Reading, Stage} from '../mechanism-05c/types';
import {tools3D, steel, ramp, type StudioTools} from '../particle-b02/ParticleStudioGeometry';
import {scan, pairs, specimens, type Pair, type Sample, type Channel} from '../development-d/science';
import {qbdPracticeActivity} from '../rd-wave6-activities/qbdPracticeActivity';
import {centreKeys, factorialKeys} from '../rd-wave6-activities/industrialReadings';
import type {Readings} from '../rd-wave6-activities/activityTypes';

type Position = [number, number, number];
type Point = {x:number; y:number};
type Trace = ReturnType<typeof scan>;
const pairNames = Object.keys(pairs) as Pair[];
const traceColors = ['#555e67','#005d78','#805497','#a74d0e','#236953'];
const stage = (id:string,title:string,observe:string,why:string):Stage=>({id,title,observe,why});

const qbd:Lesson = {
  name:'Desain formulasi dan QbD',
  modelNote:'Contoh S14 memakai indeks respons sintetis. Seluruh titik berasal dari metode DoE latihan.',
  stages:[
    stage('overview','Mulai dari sasaran produk','Pilih jenis produk model. Empat posisi sudut, satu pusat dengan tiga ulangan, dan satu posisi konfirmasi menyusun rancangan percobaan.','QTPP merumuskan tujuan produk. CQA adalah atribut yang diamati untuk menilai kemajuan menuju tujuan itu.'),
    stage('risk','Hubungkan bahan, proses dan risiko','Cocokkan identitas umpan. Dua sumbu mewakili parameter proses A dan B. Atribut bahan yang berbeda antar-run dapat mengaburkan perbandingan.','Tuliskan atribut bahan yang perlu dipantau, risiko terhadap CQA, hipotesis, serta parameter yang sengaja diubah.'),
    stage('factorial','Bandingkan empat kombinasi faktor','Keempat sudut memperlihatkan respons latihan pada kombinasi rendah–rendah, tinggi–rendah, rendah–tinggi dan tinggi–tinggi. Tinggi batang mengikuti indeks respons.','Bandingkan efek A pada dua taraf B. Perbedaan kedua efek membantu membaca interaksi A dengan B.'),
    stage('centre','Periksa tiga ulangan titik tengah','Tiga kolom tengah berasal dari tiga run pada setelan A dan B yang sama. Letaknya sedikit direnggangkan agar tiap ulangan terlihat.','Sebaran respons menginformasikan variasi lokal. Selisih antara rerata pusat dan rerata sudut dapat mendorong pemeriksaan kelengkungan.'),
    stage('confirm','Uji prediksi pada satu run terpisah','Tanda melintang menunjukkan prediksi. Kolom konfirmasi menunjukkan respons C1 yang berasal dari run model tersendiri.','Di operasi alat, catat hipotesis sebelum membuka C1. Selisih hasil dapat membantu menentukan apakah perlu percobaan tambahan.'),
    stage('result','Telaah respons dan keputusan','Telusuri data latihan untuk melihat faktor, satuan, identitas run dan responsnya. Catat batas kesimpulan untuk formula serta rentang faktor yang dipilih.','Satu konfirmasi hanya menguji satu kombinasi. Usulan pengendalian atau studi lanjutan memerlukan alasan yang dapat ditelusuri.'),
  ],
  normal:'Empat run faktorial, tiga ulangan pusat dan C1 dapat dibandingkan dalam satu desain dan satu versi model.',
  deviation:'Contoh telaah: bila identitas atau sifat umpan berbeda antar-run, periksa catatan bahan sebelum menafsirkan efek faktor. Nilai pada grafik tetap berasal dari model latihan.',
};
const dsc:Lesson = {
  name:'Kalorimetri pemindaian diferensial (DSC)',
  modelNote:'Termogram sintetis D-COMP-SYN/1/DSC. Metode memakai W/g dan konvensi endotermik positif. Animasi waktu bersifat ilustratif.',
  stages:[
    stage('overview','Bandingkan pan sampel dan referensi','Sel termal memuat dua pan yang mengikuti program suhu yang sama. Bahan berada dalam pan sampel.','Pan referensi menyediakan pembanding bagi respons termal pan sampel.'),
    stage('prepare','Siapkan bahan dan pan','Cocokkan label bahan dan pasangan studi. Contoh bahan masuk ke pan sampel. Siapkan pan referensi sesuai metode.','Identitas bahan, lot, dan preparasi diperlukan ketika termogram ditinjau bersama pembanding.'),
    stage('place','Tempatkan kedua pan','Tempatkan pan sampel dan pan referensi di kedua dudukan, lalu tutup sel termal. Potongan virtual memperlihatkan letaknya.','Kedua posisi memerlukan kontak termal yang sesuai untuk membandingkan responsnya.'),
    stage('program','Ikuti program suhu','Program latihan menelusuri suhu yang tercantum pada sumbu termogram. Jejak warna pada sel menandai pemanasan secara kualitatif.','Sumbu horizontal pada contoh adalah suhu. Kecepatan putar animasi hanya mengatur kecepatan belajar.'),
    stage('signal','Baca aliran panas spesifik','Penanda bergerak di sepanjang titik dataset. Kurva menyatakan respons panas spesifik pada tiap suhu dalam W/g.','Pada metode ini peristiwa endotermik mengarah ke atas. Peristiwa eksotermik akan mengarah ke bawah relatif terhadap baseline.'),
    stage('result','Bandingkan termogram dan kontrol','Bandingkan blanko, kedua komponen, pasangan awal, dan pasangan terpapar pada sumbu yang sama. Pilih contoh untuk membaca nilai puncaknya.','Bentuk atau pergeseran puncak dapat memandu hipotesis; kaji kondisi, preparasi dan bukti independen sebelum mengambil keputusan.'),
  ],
  normal:'Lima jejak per seri menyertakan blanko, identitas setiap spesimen, serta satuan kurva.',
  deviation:'Preparasi atau kontak pan yang berbeda dapat memengaruhi interpretasi. Tinjau catatan dan ulangi sesuai metode sebelum mengambil kesimpulan.',
};
const ftir:Lesson = {
  name:'Spektroskopi ATR-FTIR',
  modelNote:'Spektrum D-COMP-SYN/1/ATR-FTIR memakai absorbansi dalam AU. Lintasan inframerah dan kontak merupakan ilustrasi.',
  stages:[
    stage('overview','Ikuti lintasan inframerah','Jalur cahaya masuk ke kristal ATR, mengalami pemantulan internal pada permukaan kontak, dan menuju detektor.','Medan evanesen menjangkau lapisan sampel yang dekat dengan permukaan kristal.'),
    stage('background','Rekam background','Periksa dan bersihkan kristal. Jalankan pengukuran blanko dengan kristal bebas sampel sebelum menempatkan bahan.','Di operasi, background tersimpan untuk metode dan studi aktif. Demo memperlihatkan prinsip persiapannya.'),
    stage('contact','Tempatkan sampel pada kristal','Material ditempatkan di permukaan aktif. Kepala penekan mendekat untuk memperlihatkan kontak dengan kristal.','Kontak memengaruhi mutu perbandingan. Pada latihan, perubahan tekanan tidak menghitung spektrum baru.'),
    stage('signal','Telusuri jalur optik','Berkas mencapai antarmuka kristal dan sampel, lalu diarahkan ke detektor. Interaksi pada bilangan gelombang tertentu berkaitan dengan pita serapan.','Garis cahaya menunjukkan cara kerja ATR. Intensitas animasinya bukan besaran yang diukur.'),
    stage('spectrum','Baca pita spektrum','Kurva latihan menyajikan absorbansi terhadap bilangan gelombang. Baca sumbu mendatar dari bilangan gelombang tinggi ke rendah.','Bandingkan posisi dan bentuk pita pada blanko, komponen tunggal dan pasangan dengan metode yang sama.'),
    stage('clean','Bersihkan muka kristal','Lepaskan penekan dan angkat sampel sesudah akuisisi. Membersihkan permukaan mengurangi peluang sisa bahan terbawa ke spesimen berikutnya.','Jika ada dugaan residu atau kontak buruk, catat pengamatan dan periksa persiapan sebelum membandingkan spektrum.'),
    stage('result','Bandingkan spektrum','Telusuri lima kontrol dan identitas pasangan. Gunakan kurva model untuk membedakan pengamatan pita dari hipotesis penyebabnya.','Bandingkan temuan spektral dengan data termal dan informasi preparasi sebelum menyimpulkan hasil studi.'),
  ],
  normal:'Background, dua komponen tunggal, pasangan awal dan pasangan terpapar dapat ditelusuri pada metode yang sama.',
  deviation:'Jika background belum diambil atau permukaan meragukan, periksa preparasi dan rekam background sesuai alur alat.',
};
const compatibility:Lesson = {
  name:'Studi kompatibilitas bahan dan kemasan',
  modelNote:'Kelompok pembanding dan kedua seri kurva menggunakan D-COMP-SYN/1. Kesimpulan studi tetap memerlukan argumentasi dan pemeriksaan lanjutan.',
  stages:[
    stage('overview','Pilih kelompok pembanding','Pilih API–API, API–eksipien, atau produk–kemasan. Dua wadah berwarna mewakili bahan A dan B; pasangan produk–kemasan menggunakan kontak permukaan.','Identitas formula, kedua bahan, lot dan kondisi paparan membatasi apa yang dapat dibandingkan.'),
    stage('controls','Siapkan lima pembanding','Sediakan blanko, A, B, pasangan awal, dan pasangan terpapar. Pada studi kemasan, bahan kontak tetap berupa lembar kemasan.','Komponen tunggal membantu menafsirkan fitur yang sudah ada pada masing-masing bahan sebelum keduanya dikombinasikan.'),
    stage('expose','Bedakan pasangan awal dan terpapar','Pisahkan pembanding awal dari pasangan yang mengikuti kondisi paparan latihan. Pertahankan hubungan keduanya dengan formula dan dua lot.','Kondisi paparan dan cara kontak perlu dicatat bersama preparasi.'),
    stage('thermal','Bandingkan respons termal','Bandingkan blanko dan spesimen dengan DSC. Perhatikan bentuk, letak dan lebar puncak pada sumbu suhu.','Perubahan respons termal dapat melibatkan lebih dari satu penjelasan; simpan temuan sebagai pengamatan.'),
    stage('optical','Periksa bukti spektral','Bandingkan spektrum ATR-FTIR kelima pembanding secara terpisah pada sumbu bilangan gelombang.','Dua metode mengukur sifat berbeda. Kaji kesesuaian atau perbedaan temuannya bersama kondisi sampel.'),
    stage('result','Pisahkan pengamatan, hipotesis dan keputusan','Telusuri kedua grafik dan tulis pengamatan spesifik, hipotesis penyebab, batas bukti, serta usulan pemeriksaan lanjutan.','Di operasi, studi ditelaah setelah kedua metode memiliki lima pengukuran untuk pasangan yang sama.'),
  ],
  normal:'Lima pembanding pada dua metode menyediakan sepuluh pembacaan latihan untuk satu pasangan.',
  deviation:'Pergeseran atau pelebaran puncak memerlukan telaah terhadap kontrol, preparasi dan metode independen. Aplikasi tidak menyimpulkan inkompatibilitas dari grafik.',
};


const doeProducts = [
  {name:'Tablet', input:'response'},
  {name:'Granul', input:'granul'},
  {name:'Kapsul', input:'capsule'},
];
function teachingExperiment(variant:number):Readings {
  const product = doeProducts[variant] ?? doeProducts[0];
  let facts:Readings = {};
  for(const op of qbdPracticeActivity.operations){
    const input = op.id==='target'?product.input:op.id==='confirm'?1:null;
    const observation = typeof op.observe==='function'
      ? op.observe({previous:facts,input,variant:'normal',attemptId:'DEMO-05E/QBD/'+product.input})
      : op.observe;
    facts={...facts,...observation};
  }
  return facts;
}
const seriesKeys = [...factorialKeys,...centreKeys,'Aktual model (indeks)'];
const runNames = ['R1','R2','R3','R4','R5','R6','R7','C1'];
function doeData(variant:number) {
  const f=teachingExperiment(variant);
  const values=seriesKeys.map(key=>Number(f[key]));
  const predicted=Number(f['Prediksi model (indeks)']);
  const max=Math.max(...values,predicted)*1.1;
  const top=14,base=121,height=base-top;
  const rows:Reading[]=[
    {label:'Metode dan sidik contoh',value:f['Versi model DoE']+' · '+f['Sidik eksperimen']},
    ...['QTPP','CQA yang diamati','CMA yang perlu diperiksa','Faktor A','Faktor B','Risiko model'].map(label=>({label,value:f[label]})),
    ...Object.entries(f).filter(([key])=>key.startsWith('CPP ')).map(([label,value])=>({label,value})),
    ...runNames.slice(0,7).map((name,i)=>({label:name+' · '+f['Sampel '+name],value:f['Setelan '+name]+' · '+values[i]+' indeks'})),
    ...['Rata-rata faktorial (indeks)','Selisih rata-rata A (indeks)','Selisih rata-rata B (indeks)','Kontras interaksi A×B (indeks)','SD sampel tiga titik pusat (indeks)','Percobaan','A (kode)','B (kode)','Prediksi model (indeks)','Aktual model (indeks)','Selisih (indeks)','Telaah konfirmasi'].map(label=>({label,value:f[label]})),
  ];
  return {source:'Contoh baca-saja dari model S14-QBD. C1 memiliki identitas tersendiri dan disisihkan dari perhitungan efek faktorial.',
    rows,figure:<figure style={{margin:'12px 0'}}><figcaption>Respons model menurut run (indeks latihan)</figcaption>
      <svg width="100%" viewBox="0 0 306 152" role="img" aria-label="R1–R4 faktorial, R5–R7 titik pusat, C1 konfirmasi. Garis di kolom C1 menunjukkan nilai prediksi.">
        <path d="M30 10V121H302" fill="none" stroke="#354d49"/>
        <g fontSize="9" fill="#223e38"><text x="24" y="121" textAnchor="end">0</text><text x="25" y={top+3} textAnchor="end">{max.toFixed(1)}</text>
        {values.map((v,i)=><g key={runNames[i]}><rect x={36+i*33} y={base-v/max*height} width="20" height={v/max*height} fill={i<4?'#276e79':i<7?'#95602d':'#397647'}/>
          <text x={46+i*33} y="139" textAnchor="middle">{runNames[i]}</text></g>)}
        <line x1="262" x2="292" y1={base-predicted/max*height} y2={base-predicted/max*height} stroke="#2b204d" strokeWidth="3"/>
        </g></svg><small>Empat sudut · tiga titik pusat · satu konfirmasi. Garis melintang pada C1 menunjukkan prediksi.</small></figure>};
}

const sampleOrder:Sample[]=['Pasangan terpapar','Pasangan awal','Komponen A','Komponen B','Blanko'];
const scanVariants=sampleOrder.flatMap(sample=>pairNames.map(pair=>pair+' · '+sample));
function selection(variant:number) {
  return {pair:pairNames[variant%pairNames.length]??pairNames[0],sample:sampleOrder[Math.floor(variant/pairNames.length)]??sampleOrder[0]};
}
function traces(pair:Pair,channel:Channel){
  return specimens.map(sample=>scan(pair,channel,sample,'paparan'));
}
function peak(trace:Trace) {
  return trace.points.reduce((best,p)=>p.y>best.y?p:best);
}
function TraceChart({series,selected}:{series:Trace[];selected:Sample}){
  const first=series[0],x0=first.points[0].x,x1=first.points[first.points.length-1].x;
  const values=series.flatMap(s=>s.points.map(p=>p.y));
  const min=Math.min(0,...values),max=Math.max(...values)*1.06;
  const x=(n:number)=>39+(n-x0)/(x1-x0)*237, y=(n:number)=>111-(n-min)/(max-min)*80;
  // Draw selected trace last, so coinciding data still leave the selected curve visible.
  const ordered=[...series.filter(s=>s.s!==selected),...series.filter(s=>s.s===selected)];
  return <figure style={{margin:'12px 0'}}><figcaption>{first.ch} · {first.pair} · {first.ch==='DSC'?'endotermik ke atas':'absorbansi'}</figcaption>
    <svg role="img" width="100%" viewBox="0 0 292 151" aria-label={'Kurva '+first.method+' untuk lima kontrol. Kurva terpilih '+selected+'. Rentang '+x0+' hingga '+x1+' '+first.xUnit+'.'}>
      <path d="M39 23V111H277" fill="none" stroke="#354d49"/>
      <g fontSize="9" fill="#203b35"><text x="5" y="16">{first.unit}</text><text x="33" y="34" textAnchor="end">{max.toFixed(2)}</text>
        <text x="32" y="111" textAnchor="end">{min}</text><text x="39" y="125">{x0}</text><text x="276" y="125" textAnchor="end">{x1}</text>
        <text x="156" y="145" textAnchor="middle">{first.ch==='DSC'?'Suhu':'Bilangan gelombang'} ({first.xUnit})</text></g>
      {ordered.map(s=><polyline key={s.s} fill="none" stroke={traceColors[specimens.indexOf(s.s)]} strokeWidth={s.s===selected?2.8:1.35}
        strokeDasharray={s.s==='Pasangan awal'?'4 2':undefined} points={s.points.map(p=>x(p.x).toFixed(2)+','+y(p.y).toFixed(2)).join(' ')}/>)}
    </svg><div style={{display:'flex',flexWrap:'wrap',gap:'3px 10px'}}>{series.map((s,i)=><small key={s.s} style={{color:traceColors[i],fontWeight:s.s===selected?'bold':'normal'}}>{s.s}</small>)}</div></figure>;
}
function traceData(variant:number,channels:Channel[]){
  const {pair,sample}=selection(variant);
  const rows:Reading[]=[
    {label:'Bahan A',value:pairs[pair][0]}, {label:'Bahan B',value:pairs[pair][1]},
    {label:'Spesimen yang disorot',value:sample}, {label:'Kondisi contoh',value:'Paparan latihan · sumber D-COMP-SYN/1'},
  ];
  const sets=channels.map(ch=>traces(pair,ch));
  for(const set of sets){
    const first=set[0];
    rows.push({label:first.ch+' · besaran dan konvensi',value:first.protocol},
      {label:'Rentang '+first.ch,value:first.points[0].x+' sampai '+first.points.at(-1)!.x+' '+first.xUnit+' · '+first.points.length+' titik'});
    for(const t of set){
      const high=peak(t);
      rows.push({label:t.ch+' · '+t.s,value:t.s==='Blanko'?'Baseline dataset '+t.points[0].y+' '+t.unit:
        'Maksimum '+high.y+' '+t.unit+' pada '+high.x+' '+t.xUnit});
    }
  }
  return {source:'Pembanding sintetis dari metode '+sets.map(s=>s[0].method).join(' dan ')+'. Grafik dan nilai menggunakan titik dataset yang sama.',
    rows,figure:<>{sets.map(s=><TraceChart key={s[0].ch} series={s} selected={sample}/>)}</>};
}


function solidGroup(parent:T.Object3D,name:string) {
  const group=new T.Group();group.name=name;parent.add(group);return group;
}
// Each segment is straight between two stored samples. No smoothing or generated peaks.
function traceBoard(kit:StudioTools,parent:T.Object3D,series:Trace[],selected:Sample,width:number,height:number){
  const board=solidGroup(parent,series[0].ch+'.dataset');
  kit.box(board,kit.surface.bright,0,height/2,-.027,width+.085,height+.09,.035);
  const origin=-width/2, x0=series[0].points[0].x, x1=series[0].points.at(-1)!.x;
  const max=Math.max(...series.flatMap(s=>s.points.map(p=>p.y)))*1.06;
  const coords=(p:Point,z:number)=>new T.Vector3(origin+(p.x-x0)/(x1-x0)*width,p.y/max*height,z);
  kit.rod(board,kit.surface.dark,[origin,0,0],[origin,height,0],.008);
  kit.rod(board,kit.surface.dark,[origin,0,0],[width/2,0,0],.008);
  const pose=new T.Object3D(),up=new T.Vector3(0,1,0);
  const lines=series.map((s,i)=>{
    const color=steel(traceColors[specimens.indexOf(s.s)],.02,.6);
    const line=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),color,s.points.length-1);
    const z=s.s===selected?.029:.012+i*.001;
    const thickness=s.s===selected?.011:.0055;
    line.name=s.method+'.'+s.s;
    for(let j=1;j<s.points.length;j++){
      const start=coords(s.points[j-1],z),end=coords(s.points[j],z),d=end.clone().sub(start);
      pose.position.copy(start).lerp(end,.5);pose.quaternion.setFromUnitVectors(up,d.clone().normalize());
      pose.scale.set(thickness,d.length(),thickness);pose.updateMatrix();line.setMatrixAt(j-1,pose.matrix);
    }
    line.instanceMatrix.needsUpdate=true;line.computeBoundingSphere();board.add(line);
    return {line,trace:s,z};
  });
  const marker=kit.cyl(board,kit.surface.accent,0,0,.05,.025,.023);marker.rotation.x=Math.PI/2;
  return {board,update(progress:number,all:boolean){
    for(const {line,trace,z} of lines){
      const active=trace.s===selected;
      line.visible=all||active;
      line.count=active?Math.round(progress*(trace.points.length-1)):trace.points.length-1;
      if(active)marker.position.copy(coords(trace.points[line.count],z+.018));
    }
    marker.visible=progress<1;
  }};
}

function thermalMotion(variant:number):Motion {
  const {pair,sample}=selection(variant),kit=tools3D(),{root,surface}=kit;
  root.name='Development05E.DSC';
  const frame=solidGroup(root,'DSC.Cell');
  kit.box(frame,surface.dark,0,-.24,0,1.36,.15,.83);
  kit.box(frame,surface.steel,0,-.13,0,1.29,.11,.76);
  const heater=steel('#a86e40'),cool=heater.color.clone(),warm=new T.Color('#dc7a3c');
  kit.box(frame,heater,0,-.02,0,1.08,.09,.56);
  const hood=kit.box(frame,surface.bright,0,.32,0,1.27,.13,.75);
  const rear=kit.box(frame,surface.steel,0,.09,-.32,1.24,.38,.10);
  const sampleColor=steel('#c4a06a',.02,.82);
  function makePan(x:number,name:string){
    kit.cyl(frame,surface.dark,x,.004,0,.205,.075);
    const pan=solidGroup(frame,name);
    kit.cyl(pan,surface.bright,0,.014,0,.162,.052);
    kit.wall(pan,0,.062,0,.169,.165,.07,false,surface.bright);
    pan.position.set(x,.055,0);return pan;
  }
  const left=makePan(-.32,'DSC.PanSampel'),right=makePan(.32,'DSC.PanReferensi');
  const material=kit.cyl(left,sampleColor,0,.061,0,.127,.048);
  const chart=traceBoard(kit,root,traces(pair,'DSC'),sample,1.16,.64);
  chart.board.position.set(1.25,-.12,-.08);
  const chartStages=['signal','result'];
  return {root,focus:id=>chartStages.includes(id)?[1.20,.19,0]:[-.11,.13,0],
    update(id,t,cut){
      const all=id==='overview',seating=all?ramp(t,.12,.45):id==='prepare'?0:id==='place'?ramp(t,.08,.77):1;
      const acquisition=id==='signal',final=id==='result';
      const heating=all?ramp(t,.50,.86):id==='program'||acquisition?t:0;
      left.position.set(-.32-(1-seating)*.32,.055+(1-seating)*.19,0);
      right.position.set(.32+(1-seating)*.32,.055+(1-seating)*.19,0);
      material.visible=sample!=='Blanko';material.position.y=.062+(id==='prepare'?(1-ramp(t,.14,.83))*.23:0);
      hood.visible=!cut;hood.position.y=.30+(1-seating)*.28;rear.visible=true;
      heater.color.copy(cool).lerp(warm,heating);
      chart.board.visible=all||acquisition||final;
      chart.update(final?1:all?ramp(t,.52,1):t,final);
    }};
}

function opticalMotion(variant:number):Motion {
  const {pair,sample}=selection(variant),kit=tools3D(),{root,surface}=kit;
  root.name='Development05E.ATR';
  kit.box(root,surface.steel,-.18,-.22,0,1.76,.15,.64);
  const source=kit.box(root,surface.dark,-.85,.04,0,.24,.44,.4);source.name='ATR.Sumber';
  const detector=kit.box(root,surface.dark,.49,.04,0,.25,.44,.4);detector.name='ATR.Detektor';
  const crystalShape=new T.Shape();
  crystalShape.moveTo(-.42,-.13);crystalShape.lineTo(-.29,.12);crystalShape.lineTo(.29,.12);crystalShape.lineTo(.42,-.13);crystalShape.closePath();
  const prism=new T.Mesh(new T.ExtrudeGeometry(crystalShape,{depth:.28,bevelEnabled:false}),steel('#67b5b1',.18));
  prism.position.set(-.20,.02,-.14);prism.name='ATR.Kristal';root.add(prism);
  kit.rod(root,surface.dark,[-.46,-.10,-.26],[-.46,.65,-.26],.037);
  kit.rod(root,surface.steel,[-.46,.63,-.26],[-.20,.63,0],.04);
  const head=solidGroup(root,'ATR.KepalaKontak');
  kit.cyl(head,surface.steel,0,.095,0,.04,.19);kit.cyl(head,surface.bright,0,0,0,.14,.055);
  const grain=kit.cyl(root,steel('#c09a61',.02,.86),-.20,.17,0,.12,.039);
  const cloth=kit.box(root,surface.bright,-.20,.155,0,.23,.035,.30);
  const path:Position[]=[[-.73,-.10,.157],[-.20,.135,.157],[.36,-.10,.157]];
  const ray=solidGroup(root,'ATR.JalurOptik');
  const beam=steel('#b35226',.04);
  kit.rod(ray,beam,path[0],path[1],.015);kit.rod(ray,beam,path[1],path[2],.015);
  const pulse=kit.cyl(ray,surface.bright,0,0,0,.032,.035);
  const chart=traceBoard(kit,root,traces(pair,'ATR-FTIR'),sample,1.18,.66);
  chart.board.position.set(1.32,-.13,-.07);
  return {root,focus:id=>id==='spectrum'||id==='result'?[1.3,.20,0]:[-.20,.155,0],
    update(id,t,cut){
      const all=id==='overview',background=id==='background',contact=id==='contact',clean=id==='clean';
      const pressing=all?ramp(t,.28,.50):contact?ramp(t,.15,.78):clean?1-ramp(t,0,.35):background?0:1;
      head.position.set(-.20,.22+(1-pressing)*.24,0);
      grain.visible=sample!=='Blanko'&&!background&&(!clean||t<.48)&&(!all||t>.24);
      grain.position.x=-.20+(contact?(1-ramp(t,0,.47))*.33:0);
      cloth.visible=clean&&t>.48||background&&t<.25;cloth.position.x=-.20+.21*Math.sin(t*9);
      ray.visible=cut&&(background||id==='signal'||id==='spectrum'||all&&t>.53);
      const side=t<.5?0:1,phase=(t*2)%1,a=path[side],b=path[side+1];
      pulse.position.set(a[0]+(b[0]-a[0])*phase,a[1]+(b[1]-a[1])*phase,a[2]+.018);
      chart.board.visible=id==='result'||id==='spectrum'||all;
      chart.update(id==='result'?1:all?ramp(t,.56,1):t,id==='result');
    }};
}


function designMotion(variant:number):Motion {
  const f=teachingExperiment(variant),kit=tools3D(),{root,surface}=kit;
  root.name='Development05E.QbD';
  const layout=solidGroup(root,'QbD.Plan');
  layout.rotation.x=.21;layout.rotation.y=-.40;
  kit.box(layout,surface.bright,0,-.27,0,2.04,.09,1.22);
  const positions:Position[]=[[-.78,-.21,.42],[.62,-.21,.42],[-.78,-.21,-.44],[.62,-.21,-.44],
    [-.27,-.21,-.02],[-.11,-.21,-.02],[.05,-.21,-.02]];
  // Locate C1 by its actual coded factor levels on the same design coordinates.
  positions.push([-.08+.70*Number(f['A (kode)']),-.21,-.01-.43*Number(f['B (kode)'])]);
  const value=seriesKeys.map(k=>Number(f[k])),predicted=Number(f['Prediksi model (indeks)']);
  const span=Math.max(...value,predicted);
  const centerColor=steel('#a56b30'),confirmation=steel('#46753d');
  const columns=positions.map(([x,y,z],i)=>{
    kit.cyl(layout,surface.steel,x,y,z,.083,.025);
    const column=kit.cyl(layout,i<4?surface.accent:i<7?centerColor:confirmation,x,y,z,.060,.01);
    column.name='QbD.'+runNames[i];return column;
  });
  const [x,y,z]=positions[7];
  const mark=kit.box(layout,surface.dark,x,y+predicted/span*.70,z+.006,.18,.016,.12);
  mark.name='QbD.PrediksiC1';
  return {root,focus:id=>id==='confirm'?[x,y+.35,z]:[0,.15,0],
    update(id,t){
      const all=id==='overview',final=id==='result';
      columns.forEach((bar,i)=>{
        const phase=i<4?'factorial':i<7?'centre':'confirm';
        const reached=final||all||id==='confirm'||id==='centre'&&i<7||id==='factorial'&&i<4;
        const progress=all?ramp(t,i*.09,i*.09+.19):phase===id?ramp(t,(i<4?i:i<7?i-4:0)*.1,.88):1;
        const height=value[i]/span*.70*progress;
        bar.visible=reached&&height>.001;bar.scale.y=Math.max(.001,height);bar.position.y=positions[i][1]+height*.5;
      });
      mark.visible=id==='confirm'||final||all&&t>.58;
    }};
}

function compareMotion(variant:number):Motion {
  const {pair}=selection(variant),kit=tools3D(),{root,surface}=kit;
  root.name='Development05E.Kompatibilitas';
  const materialA=steel('#ba8643',.01,.78),materialB=steel('#536e91',.03,.75);
  const stations=specimens.map((s,i)=>{
    const x=(i-2)*.43,g=solidGroup(root,'Studi.'+s);
    g.position.x=x;kit.cyl(g,surface.bright,0,-.13,0,.18,.028);kit.ring(g,0,-.108,0,.174,.012);
    if(s!=='Blanko'){
      const a=s!=='Komponen B',b=s!=='Komponen A';
      if(a)kit.cyl(g,materialA,a&&b?.026:0,-.078,0,.116,.044);
      if(b&&pair==='Produk–kemasan')kit.box(g,materialB,0,a?-.031:-.075,0,.28,.020,.24);
      if(b&&pair!=='Produk–kemasan'){
        const amount=s==='Komponen B'?10:6;
        for(let j=0;j<amount;j++){
          const radius=.107*Math.sqrt((j+.5)/amount),angle=j*2.4;
          kit.cyl(g,materialB,Math.cos(angle)*radius,-.052,Math.sin(angle)*radius,.024,.030);
        }
      }
    }
    return g;
  });
  const exposure=kit.wall(root,.86,.045,0,.192,.192,.30,true,surface.steel);
  const thermal=traceBoard(kit,root,traces(pair,'DSC'),'Pasangan terpapar',.89,.49);
  const optical=traceBoard(kit,root,traces(pair,'ATR-FTIR'),'Pasangan terpapar',.89,.49);
  thermal.board.position.set(-.54,.17,-.12);optical.board.position.set(.54,.17,-.12);
  return {root,focus:id=>id==='thermal'?[-.54,.40,0]:id==='optical'?[.54,.40,0]:[0,.13,0],
    update(id,t){
      const all=id==='overview',final=id==='result';
      stations.forEach((g,i)=>{g.visible=id!=='expose'||i>=3;g.position.y=id==='controls'?(1-ramp(t,i*.1,i*.1+.30))*.15:0;});
      exposure.visible=id==='expose'||all&&t>.28&&t<.57;exposure.position.y=.045+(1-ramp(t,.1,.65))*.20;
      thermal.board.visible=id==='thermal'||final||all&&t>.50;
      optical.board.visible=id==='optical'||final||all&&t>.66;
      thermal.update(final?1:all?ramp(t,.50,.78):t,true);optical.update(final?1:all?ramp(t,.66,.98):t,true);
    }};
}
export const preformUnits:Record<string,DevelopmentUnit>={
  qbd:{lesson:qbd,workflow:true,variants:doeProducts.map(p=>p.name),motion:designMotion,data:doeData},
  dsc:{lesson:dsc,workflow:false,variants:scanVariants,motion:thermalMotion,data:v=>traceData(v,['DSC'])},
  ftir:{lesson:ftir,workflow:false,variants:scanVariants,motion:opticalMotion,data:v=>traceData(v,['ATR-FTIR'])},
  compatibility:{lesson:compatibility,workflow:true,variants:pairNames,motion:compareMotion,data:v=>traceData(v,['DSC','ATR-FTIR'])},
};
