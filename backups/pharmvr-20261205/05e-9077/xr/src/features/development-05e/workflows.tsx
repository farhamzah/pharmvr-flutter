import {Group, Mesh, MeshBasicMaterial, PlaneGeometry, CanvasTexture, SRGBColorSpace} from 'three';
import type {Object3D, Material} from 'three';
import type {DevelopmentUnit} from './types';
import type {Lesson, Motion, Stage} from '../mechanism-05c/types';
import {tools3D, steel, clamp, ramp, lerp, type StudioTools} from '../particle-b02/ParticleStudioGeometry';
import {samples, sampleStatus} from '../rd-complex-r01/facilityPlan';
import {materials, pairs} from '../development-d/science';
import {advance, place, model, topics, type Study} from '../stability-e/archive';
import {practiceProject} from '../stability-e/workbookSession04e';

type Point = [number, number, number];
const stage = (id:string, title:string, observe:string, why:string):Stage => ({id,title,observe,why});
const reading = (label:string, value:string|number) => ({label,value});
const sea = '#266c64', ink = '#24434e', ochre = '#a45a26';
const bottom = -.37;

function group(parent:Object3D, name:string, x=0, y=0, z=0) {
  const node = new Group();
  node.name = name;
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}

// Offscreen labels stay attached to their objects in the shared studio.
function sign(parent:Object3D, value:string, at:Point, width:number, height:number, bg=ink) {
  const material = new MeshBasicMaterial({color:bg});
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = Math.max(64, Math.round(canvas.width * height / width));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bg;
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 '+Math.floor(canvas.height*.69)+'px system-ui';
      ctx.fillText(value,canvas.width/2,canvas.height*.52,canvas.width*.93);
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      material.map = texture;
      material.color.set('#ffffff');
      material.addEventListener('dispose',()=>texture.dispose());
    }
  }
  const mesh = new Mesh(new PlaneGeometry(width,height),material);
  mesh.name = value;
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

function jar(kit:StudioTools, name:string, text:string, cap:Material, radius=.14) {
  const g = group(kit.root,name);
  const h = radius*2;
  kit.cyl(g,kit.surface.bright,0,h*.48,0,radius,h);
  kit.cyl(g,kit.surface.steel,0,h+.012,0,radius*.72,.046);
  kit.cyl(g,cap,0,h+.052,0,radius*.82,.055);
  sign(g,text,[0,h*.50,radius+.006],radius*1.63,h*.42);
  return g;
}

function rack(kit:StudioTools, text:string, x:number, z:number, color:string, width=.62) {
  const g = group(kit.root,text,x,bottom,z);
  kit.box(g,kit.surface.bright,0,0,0,width,.044,.44);
  for (const side of [-1,1]) kit.box(g,kit.surface.steel,side*(width/2-.018),.062,0,.035,.14,.44);
  sign(g,text,[0,.015,.228],width,.12,color);
  return g;
}

function slip(kit:StudioTools, text:string, width=.65, color=ink) {
  const g = group(kit.root,text);
  const h=.40;
  kit.box(g,kit.surface.bright,0,h/2,0,width,h,.035);
  sign(g,text,[0,.286,.022],width*.96,.135,color);
  for (let i=0;i<2;i++) kit.box(g,kit.surface.steel,-.035,.157-i*.065,.023,width*(.70-i*.18),.019,.01);
  return g;
}

function localTime(stageId:string, phase:number, stages:readonly string[]) {
  if (stageId==='result') return 1;
  if (stageId==='overview') return clamp(phase);
  const index=stages.indexOf(stageId);
  return index<0 ? 0 : (index+clamp(phase))/stages.length;
}

const receivingLesson:Lesson={
  name:'Penerimaan bahan dan sampel',
  stages:[
    stage('overview','Ikuti wadah dan dokumennya','Ikuti wadah ke pembaca label, meja verifikasi, lalu rak yang sesuai. Di preparasi, ikuti dua vial sampai tercatat sebagai pasangan studi.','Identitas wadah, lot dan dokumen membantu orang berikutnya menelusuri asal bahan.'),
    stage('arrive','Periksa wadah asal','Baca identitas pada label dan temukan dokumen atau catatan bahan yang menyertainya.','Dua kemasan yang terlihat serupa dapat berasal dari lot yang berbeda.'),
    stage('scan','Pindai label','Pembaca memilih identitas wadah. Di meja preparasi, periksa label masing-masing bahan pembanding.','Pemindaian memilih data yang akan diperiksa. Kecocokan masih perlu dibuktikan.'),
    stage('inspect','Cocokkan sumber dan lot','Di penerimaan, jajarkan lot label dengan lot pada sertifikat analisis pemasok (COA). Di preparasi, cocokkan kedua bahan dan lotnya dengan formula dan rencana studi.','Satu huruf atau urutan angka yang berbeda dapat mengarahkan hasil pengujian ke lot yang keliru.'),
    stage('route','Pisahkan wadah sesuai hasil verifikasi','Wadah dengan lot cocok dapat menuju rak distribusi R&D. Wadah berselisih identitas tetap di rak HOLD. Pada meja preparasi, pasangan dengan lot yang keliru tertahan sebelum pendaftaran.','Pemisahan fisik dan pencatatan status mencegah bahan yang belum terverifikasi dipakai.'),
    stage('trace','Telusuri keputusan dan tujuan berikutnya','Bandingkan tujuan pada rak distribusi dengan permintaan koreksi untuk wadah tertahan. Di preparasi, telusuri dua lot ke catatan pasangan studi.','Histori menjaga hubungan antara pemeriksaan awal dan tindakan susulan. Alokasi untuk pengujian memerlukan pencatatan sumber dan tujuan tersendiri.'),
    stage('result','Bandingkan jejak kedua jalur','Periksa asal, identitas dan tindakan yang tersedia pada masing-masing jalur.','Kecocokan identitas mendukung keputusan distribusi R&D. Keputusan mutu memerlukan penelaahan sesuai kewenangan.')
  ],
  normal:'Contoh sesuai memperlihatkan hubungan label dengan sumbernya. Wadah terverifikasi dapat didistribusikan atau dua vial dapat didaftarkan pada studi yang sesuai.',
  deviation:'Selisih lot menghentikan pengalihan. Permintaan koreksi pada penerimaan tetap menyisakan catatan HOLD. Di preparasi, label dan lot harus diperiksa lagi sebelum pendaftaran.',
  modelNote:'Ilustrasi pemeriksaan identitas. Catatan penerimaan 00B dan catatan studi preformulasi merupakan dua kegiatan yang berbeda.'
};

const stabilityLesson:Lesson={
  name:'Stabilitas, sampel simpan dan penarikan',
  stages:[
    stage('overview','Ikuti satu studi stabilitas','Amati wadah studi, sampel simpan (retain) dan alikuot untuk satu titik terjadwal. Warna penanda menunjukkan perjalanan tiap wadah.','Ketiganya berkaitan dengan lot dan versi formula yang sama, tetapi masing-masing mempunyai tujuan dan saldo sendiri.'),
    stage('place','Tempatkan wadah studi','Cocokkan versi formula, lot, wadah, kemasan dan posisi rak. Letakkan wadah di ruang uji.','Jam model serta histori paparan mulai saat penempatan. Retain sudah disisihkan dalam protokol.'),
    stage('expose','Bandingkan target dan pembacaan','Baca setpoint suhu dan kelembapan dari protokol. Bandingkan pembacaan model pada jam yang tercatat dengan toleransi studi.','Nilai yang diminta operator dan kondisi yang disimulasikan merupakan dua informasi berbeda.'),
    stage('recover','Amati penyimpangan dan pemulihan','Dalam contoh gangguan, suhu dan kelembapan keluar dari kisaran. Pembacaan kembali ke dalam kisaran saat kendali dipulihkan.','Waktu kejadian dan pemulihan menunjukkan riwayat paparan. Status investigasi tetap terbuka setelah kondisi pulih.'),
    stage('investigate','Telaah dampak dan disposisi','Simpan penyebab yang diselidiki, dampak pada sampel, tindakan dan disposisi. Salah satu pilihan mempertahankan HOLD; pilihan lain mengizinkan pengujian investigatif.','Perubahan suhu dapat dicatat oleh model. Keputusan penanganan sampel memerlukan tindakan penelaah yang tercatat.'),
    stage('pull','Tarik alikuot yang jatuh tempo','Periksa jadwal, saldo studi dan tujuan metode. Alikuot mendapat identitas titik waktu. Sampel simpan tetap dicadangkan.','Satu titik waktu hanya dapat dialokasikan sekali. Investigasi yang terbuka atau disposisi HOLD mencegah penarikan.'),
    stage('transfer','Hubungkan dengan hasil pengujian','Dalam konteks terintegrasi, Ruang 05 menerima sumber dari penarikan. Identitas alikuot, metode dan hasil menautkan pengujian kembali ke studi.','Pada latihan satu alat, alikuot tetap di catatan perangkat. Evaluasi studi memerlukan hasil tiap titik dan seluruh investigasi tertutup.'),
    stage('result','Bandingkan saldo dan histori','Lihat kondisi model, jumlah cadangan dan wadah pengujian pada cabang yang diizinkan.','Data sintetis ini membantu menelaah paparan dan ketertelusuran. Penetapan masa simpan produk memerlukan data yang tervalidasi.')
  ],
  normal:'Pada jalur yang diizinkan, alikuot terjadwal memiliki identitas dan tujuan metode. Wadah retain tetap utuh.',
  deviation:'Walaupun kondisi chamber sudah pulih, investigasi terbuka atau disposisi HOLD menahan sampel. Riwayat pembacaan dan sampel simpan tetap tersedia.',
  modelNote:'Waktu dan pembacaan berasal dari model latihan E-CHAMBER-SYN/1. Ikon wadah dan gerak pada peraga bersifat kualitatif.'
};

const transferLesson:Lesson={
  name:'Telaah pengembangan dan transfer teknologi',
  stages:[
    stage('overview','Ikuti bukti menuju dossier','Amati bukti yang dikumpulkan pengirim dan ditelaah unit penerima. Ikon kosong menandai kebutuhan yang masih terbuka.','Penerima perlu menelusuri setiap klaim ke sumber, metode dan versi formula yang sesuai.'),
    stage('formula','Pilih versi formula dan percobaan','Cocokkan identitas formula serta waktu revisinya. Temukan alasan desain, risiko, catatan eksperimen dan telaah pembanding dalam buku pengembangan.','Hasil dari versi atau mode lain dapat berasal dari kondisi yang berbeda.'),
    stage('lot','Hubungkan lot, sampel dan hasil','Dari percobaan pembentuk lot Pilot, ikuti wadah sumber ke studi, alikuot dan hasil LIMS.','Hasil uji yang sah tetap perlu memiliki hubungan dengan lot dan percobaan yang sedang direkomendasikan.'),
    stage('sender','Bekukan dossier pengirim','Pengirim memilih versi formula, menandai unit pengirim dan penerima, lalu mencatat penyusun, tujuan dan lingkup paket.','Salinan bukti menggambarkan keadaan saat diterbitkan. Bila data berubah, usulan transfer membutuhkan dossier baru.'),
    stage('receiver','Periksa kesiapan penerima','Penelaah yang berbeda memeriksa fasilitas, peralatan, metode analitik, dokumentasi dan risiko scale-up. Hubungkan tiap tinjauan dengan rujukan dossier.','Dossier dapat tersedia untuk telaah meskipun berkasnya belum cukup untuk pengajuan transfer.'),
    stage('action','Tentukan tindak lanjut','Catat kesenjangan, risiko residual, strategi kendali, tindakan berikut dan penanggung jawab.','Pilihan lanjut eksperimen, revisi, tahan atau ajukan transfer harus mempunyai dasar yang bisa diperiksa.'),
    stage('result','Bandingkan kesiapan dan kesenjangan','Bandingkan contoh rantai bukti yang lengkap dengan dossier latihan yang masih memerlukan bukti lanjutan.','Rekomendasi transfer teknologi berlaku dalam pengembangan. Pelulusan batch memerlukan keputusan QA yang berwenang.')
  ],
  normal:'Ilustrasi kelengkapan menunjukkan rujukan yang diperlukan untuk mengajukan transfer. Pengirim dan penerima tetap memberi keputusan terpisah.',
  deviation:'Bukti LIMS yang belum tertaut atau aspek kesiapan yang masih terbuka membuat pengajuan perlu ditindaklanjuti. Dossier terdahulu tetap dapat ditelaah.',
  modelNote:'Ilustrasi telaah pengirim dan penerima. Tanda kelengkapan menjelaskan persyaratan. Hasil aktual harus diperiksa dalam dossier dan catatan versi terkait.'
};

function receivingMotion(variant:number, entry:string):Motion{
  const kit=tools3D(), {root,box,surface}=kit;
  const pre=entry==='identity';
  root.name=pre?'Preformulation.SampleIdentity':'Receiving.ContainerVerification';
  box(root,surface.bright,0,bottom-.075,0,2.75,.09,.95);
  const scanner=group(root,'Pembaca label',-.52,bottom,-.15);
  box(scanner,surface.steel,0,.25,0,.09,.50,.10);
  box(scanner,surface.dark,0,.51,.10,.27,.10,.25);
  const beam=box(scanner,surface.air,0,.40,.22,.27,.021,.032);
  const rackReady=rack(kit,pre?'Pasangan':'Distribusi',.41,.13,sea,.63);
  const rackHold=rack(kit,pre?'Periksa lagi':'HOLD',1.11,.13,ochre,.63);
  const tint=steel('#d5a459');
  const incoming=pre?['Komponen A','Komponen B']:[samples[0].id,samples[1].id];
  const bottles=incoming.map((text,i)=>jar(kit,'Wadah '+text,text,i?tint:surface.accent,pre?.143:.194));
  const ok=slip(kit,pre?'Dua lot':'Lot sesuai',.67,sea);
  const stop=slip(kit,pre?'Selisih lot':'Selisih COA',.67,ochre);
  const trace=slip(kit,pre?'Studi baru':'Jejak wadah',.69,sea);
  const follow=slip(kit,pre?'Cek sumber':'Minta koreksi',.69,ochre);
  const record=slip(kit,pre?'Formula':'COA',.61);
  record.position.set(-1.02,bottom,-.32);
  ok.position.set(-.16,bottom+.24,-.33);
  stop.position.copy(ok.position);
  trace.position.set(.47,bottom+.29,-.30);
  follow.position.set(1.12,bottom+.29,-.30);
  const sequence=['arrive','scan','inspect','route','trace'];
  return {root,focus(id):Point{
    if(id==='arrive') return [-.92,.04,.05];
    if(id==='scan'||id==='inspect') return [-.44,.02,.04];
    return [.70,-.05,.05];
  },update(id,phase,_cut,example){
    const t=localTime(id,phase,sequence);
    const varies=variant===1||example==='deviation';
    const toReader=ramp(t,.09,.32),toRack=ramp(t,.59,.84);
    const target=varies?rackHold.position.x:rackReady.position.x;
    bottles.forEach((b,i)=>{
      const first=pre?-.96+i*.36:-1.08;
      const scanX=pre?-.68+i*.32:-.52;
      const endX=pre?target+(i-.5)*.27:target;
      b.visible=pre||i===(varies?1:0);
      b.position.set(lerp(lerp(first,scanX,toReader),endX,toRack),bottom+.036+.038*Math.sin(Math.PI*toRack),.12);
    });
    beam.visible=t>=.19&&t<=.49;
    beam.position.y=.28+.09*Math.sin(phase*2*Math.PI);
    ok.visible=!varies&&t>.41;
    stop.visible=varies&&t>.41;
    trace.visible=!varies&&t>.80;
    follow.visible=varies&&t>.83;
  }};
}

const demoProject=()=>practiceProject('Training');

// Only this isolated specimen is advanced. It has no reference to the workbook or storage.
function exposureExample(variant:number) {
  const project=demoProject(),formula=project.formulas[project.formulas.length-1];
  const study:Study={
    id:'Contoh studi',project:project.id,formula:formula.id,formulaTime:formula.at,lot:formula.lot,
    container:formula.lot+'/W1',origin:'Contoh protokol latihan 04-E',form:'tablet',pack:'Wadah placebo tersegel',
    purpose:'Menelaah riwayat paparan',mode:'Training',temp:25,rh:60,toleranceC:2,toleranceRH:5,
    days:[1,2],per:3,retain:3,stock:12,rack:'S1',placed:false,hour:0,readings:[],alarms:[],pulls:[]
  };
  place(study);
  advance(study,6,false);
  advance(study,12,variant!==0);
  advance(study,6,false);
  return study;
}

function stabilityMotion(variant:number):Motion{
  const kit=tools3D(),{root,surface,box}=kit;
  root.name='Stability.ExposureRetainPull';
  const tracked=exposureExample(variant);
  const disturbed=variant===0?exposureExample(1):tracked;
  box(root,surface.bright,0,bottom-.08,0,2.73,.09,1.02);
  const cabinet=group(root,'Enceinte',-.72,bottom,-.10);
  box(cabinet,surface.steel,0,.39,-.22,.91,.81,.075);
  for(const side of [-1,1])box(cabinet,surface.steel,side*.44,.39,-.035,.055,.81,.42);
  box(cabinet,surface.steel,0,.79,0,.94,.068,.51);
  const shelf=box(cabinet,surface.dark,0,.12,.01,.87,.038,.48);
  sign(cabinet,'Rak S1',[0,.20,-.168],.65,.12);
  const door=group(cabinet,'Pintu',-.455,.01,.207);
  box(door,surface.steel,.445,.036,0,.89,.065,.045);
  box(door,surface.steel,.445,.74,0,.89,.065,.045);
  for(const xx of [0,.89])box(door,surface.steel,xx,.39,0,.055,.77,.045);
  box(door,surface.dark,.82,.40,.035,.035,.185,.05);
  const retain=rack(kit,'Retain',.30,.15,sea,.56);
  const out=rack(kit,'Ruang 05',.99,.13,ink,.64);
  const amber=steel('#d49b54');
  const source=jar(kit,'Wadah studi','Studi',surface.accent,.148);
  const reserve=jar(kit,'Retain yang dicadangkan','R1',surface.dark,.127);
  const aliquot=jar(kit,'Wadah alikuot H1','H1',amber,.115);
  reserve.position.set(retain.position.x,bottom+.028,.15);
  const side=group(root,'Pembacaan paparan',.38,.14,-.30);
  sign(side,'Target 25 °C · 60 %RH',[0,.39,.015],1.14,.145);
  const note=(text:string,color:string)=>sign(side,text,[0,.047,.024],1.12,.12,color);
  const markerNormal=note('Dalam kisaran',sea);
  const markerAlarm=note('Penyimpangan',ochre);
  const markerOpen=note('Pulih · kasus terbuka',ochre);
  const markerHold=note('Disposisi HOLD',ochre);
  const markerTest=note('Uji investigatif',sea);
  const labels=(s:Study)=>s.readings.map(row=>sign(side,row.hour+' h · '+row.c+' °C · '+row.rh+' %RH',[0,.225,.022],1.25,.13));
  const normalLabels=labels(tracked);
  const eventLabels=labels(disturbed);
  const sequence=['place','expose','recover','investigate','pull','transfer'];
  return {root,focus(id):Point{
    if(id==='place')return [-.73,.03,.06];
    if(id==='expose'||id==='recover'||id==='investigate')return [.34,.37,-.13];
    return [.54,.02,.11];
  },update(id,phase,_cut,example){
    const t=localTime(id,phase,sequence);
    const placement=ramp(t,.012,.149),pull=ramp(t,.69,.91);
    const fault=variant!==0||example==='deviation';
    const hold=variant===1||example==='deviation';
    const index=t<.21?0:t<.29?1:t<.39?2:t<.49?3:4;
    source.position.set(-.72,bottom+.026+shelf.position.y*placement,.57*(1-placement)+.016);
    door.rotation.y=-1.30*(1-ramp(t,.09,.18));
    normalLabels.forEach((label,k)=>label.visible=!fault&&k===index);
    eventLabels.forEach((label,k)=>label.visible=fault&&k===index);
    markerNormal.visible=!fault||t<.29;
    markerAlarm.visible=fault&&t>=.29&&t<.49;
    markerOpen.visible=fault&&t>=.49&&t<.65;
    markerHold.visible=fault&&hold&&t>=.65;
    markerTest.visible=fault&&!hold&&t>=.65;
    aliquot.visible=!hold&&t>=.69;
    aliquot.position.set(lerp(-.72,out.position.x,pull),bottom+.031+.095*Math.sin(Math.PI*pull),.13+.15*Math.sin(Math.PI*pull));
  }};
}

function transferMotion(variant:number):Motion {
  const kit=tools3D(),{root,surface,box}=kit;
  root.name='Transfer.FormulaEvidenceDossier';
  const no=steel('#ad6038'), yes=steel(sea);
  box(root,surface.bright,0,bottom-.07,0,2.84,.065,.91);
  const left=group(root,'Sources dossier',-.79,.13,-.25);
  const heads=['Formula','ELN','Lot','Stabilitas','LIMS'];
  const refX=[-.33,.20,-.33,.20,-.07],refY=[.48,.48,.245,.245,.015];
  const slots=heads.map((name,i)=>{
    box(left,surface.steel,refX[i],refY[i],-.04,.50,.19,.035);
    return sign(left,name,[refX[i],refY[i],-.016],.48,.152);
  });
  const missing=sign(left,'LIMS ?',[refX[4],refY[4],-.012],.49,.16,ochre);
  const dossier=group(root,'Salinan dossier',-.04,bottom+.018,.19);
  for(let i=0;i<3;i++)box(dossier,i===1?surface.accent:surface.bright,0,.15+.043*i,-.018*i,.51,.29,.035);
  sign(dossier,'Dossier',[0,.18,.021],.46,.128,sea);
  const receiver=group(root,'Telaah penerima',.78,.10,-.19);
  box(receiver,surface.dark,0,.18,-.021,.90,.63,.05);
  sign(receiver,'Penerima',[0,.40,.012],.80,.13);
  const badges=topics.map((topic,i)=>{
    const x=-.33+i*.165;
    const item=box(receiver,yes,x,.235,.022,.12,.058,.012);
    item.name=topic;
    return item;
  });
  const ready=sign(receiver,'Bukti terkait',[0,.105,.024],.78,.13,sea);
  const gap=sign(receiver,'Ada gap',[0,.105,.024],.78,.13,ochre);
  const owner=slip(kit,'Tindak lanjut',.63);
  owner.position.set(.93,bottom+.04,.28);
  const sequence=['formula','lot','sender','receiver','action'];
  return {root,focus(id):Point{
    if(id==='formula'||id==='lot')return [-.75,.39,-.22];
    if(id==='sender')return [-.05,.01,.15];
    return [.66,.22,.02];
  },update(id,phase,_cut,example){
    const t=localTime(id,phase,sequence),partial=variant===1||example==='deviation';
    slots.forEach((label,i)=>{label.visible=t>=i*.075&&!(partial&&i===4);});
    missing.visible=partial&&t>=.30;
    dossier.visible=t>=.40;
    const send=ramp(t,.44,.67);
    dossier.position.set(lerp(-.57,.39,send),bottom+.027+.07*Math.sin(Math.PI*send),.19);
    receiver.visible=t>=.60;
    badges.forEach((badge,i)=>{
      badge.visible=t>=.64+i*.035;
      badge.material=partial&&(i===2||i===4)?no:yes;
    });
    ready.visible=!partial&&t>=.82; gap.visible=partial&&t>=.82;
    owner.visible=t>.85;
  }};
}

function receivingData(variant:number,entry:string) {
  if (entry==='identity') {
    const pair=pairs['API–eksipien'];
    const rows=pair.map((id,i)=>reading('Label komponen '+(i===0?'A':'B'),id+' · '+materials.find(m=>m.id===id)?.lot));
    rows.push(reading('Pemeriksaan sebelum pendaftaran','Cocokkan identitas dan kedua lot dengan sumber pada versi formula.'),
      reading('Jika lot keliru','Pendaftaran ditahan. Periksa kembali sumber. Pemeriksaan yang ditolak tidak menghasilkan ID studi.'),
      reading('Jika kedua sumber cocok','Catatan studi menyimpan versi formula, pasangan, dua lot, kondisi dan preparasi.'),
      reading('Batas alokasi','Pendaftaran pasangan tidak mencatat pengeluaran sejumlah massa bahan.'));
    return {source:'Contoh bahan pembanding dari katalog preformulasi 04-E. Aturan pendaftaran menggunakan workbook pengembangan.',rows};
  }
  const sample=samples[variant===1?1:0],matches=sample.lot===sample.coaLot;
  return {source:'Dua wadah latihan dan COA pada register penerimaan 00B. Contoh ini tidak membuat peristiwa penerimaan.',rows:[
    reading('Wadah dan bahan',sample.id+' · '+sample.material),reading('Lot pada label',sample.lot),
    reading('Sertifikat analisis',sample.ref+' · '+sample.coaLot),reading('Hasil verifikasi',sampleStatus[matches?'matched':'hold']),
    reading('Tindakan berikut',matches?'Tempatkan wadah di rak distribusi R&D.':'Pisahkan dan catat permintaan koreksi dokumen.'),
    reading('Jejak',matches?'Pindai → periksa → verifikasi → distribusi.':'Pindai → periksa → catat selisih → HOLD → permintaan koreksi. Wadah tetap ditahan.'),
    reading('Lingkup','Status wadah pada penerimaan. Jumlah alikuot, pemakaian stok dan keputusan mutu memerlukan catatan tersendiri.')
  ]};
}

function stabilityData(variant:number){
  const study=exposureExample(variant);
  const withdrawn=variant===1?0:study.per;
  return {source:'Contoh terpisah dari lot aktif. Masukan mengikuti protokol latihan chamber 04-E. Pembacaan dihitung dengan '+model+'; cabang disposisi dan penarikan adalah ilustrasi.',rows:[
    reading('Formula dan lot latihan',study.formula+' · '+study.lot),
    reading('Wadah asal dan lokasi',study.container+' · '+study.rack),
    reading('Masukan protokol',study.temp+' ± '+study.toleranceC+' °C · '+study.rh+' ± '+study.toleranceRH+' %RH'),
    ...study.readings.map(r=>reading('Jam model '+r.hour,r.c+' °C · '+r.rh+' %RH · '+r.event)),
    reading('Skenario penanganan',variant===0?'Kondisi dalam toleransi protokol.':variant===1?'Kondisi pulih. Disposisi contoh mempertahankan HOLD.':'Kondisi pulih. Setelah kajian dan tindakan, contoh disposisi mengizinkan pengujian investigatif.'),
    reading('Jadwal dan jumlah protokol','Hari '+study.days.join(' dan ')+' · '+study.per+' unit per titik'),
    reading('Saldo ilustrasi pada hari 1','Awal '+study.stock+' = tersedia '+(study.stock-study.retain-withdrawn)+' + retain '+study.retain+' + alikuot '+withdrawn+' unit'),
    reading('Identitas wadah','R1 menandai retain. H1 menandai alikuot hari 1 jika penarikan disetujui. Waktu aktual dan versi metode ikut dicatat saat operasi.')
  ]};
}

function transferData(variant:number){
  const project=demoProject(), f=project.formulas[project.formulas.length-1];
  const rows=variant===1?[
    reading('Versi pada buku latihan',f.id+' · '+f.at),reading('Lot formula',f.lot),
    reading('Pembanding yang sudah tersedia',project.studies.map(s=>s.id+' · '+s.pair).join(', ')),
    reading('Kesenjangan pada buku latihan','Stok latihan belum memiliki lot Pilot terintegrasi, hasil LIMS terkait atau studi stabilitas lengkap.'),
    reading('Keputusan yang dapat dibahas','Catat dasar dan tindak lanjut untuk melengkapi bukti. Rencana pengujian tidak dapat menggantikan hasil.')
  ]:[
    reading('Sumber versi','ID formula dan waktu revisi yang sama pada paket pengirim dan tinjauan penerima.'),
    reading('Rujukan proses','Percobaan pembentuk lot → identitas lot Pilot → hasil uji pada lot itu.'),
    reading('Rujukan stabilitas','Percobaan sumber → studi tertelaah → penarikan terjadwal → alikuot → hasil LIMS terkait.'),
    reading('Syarat pengajuan','Semua investigasi selesai dan setiap aspek kesiapan memiliki rujukan dari dossier beku yang masih sesuai. Untuk pulveres, tindak lanjuti porsi menyimpang dalam trial baru.'),
    reading('Makna contoh','Ilustrasi rujukan yang lengkap. Tidak ada nomor hasil, penerbitan dossier atau keputusan dari peraga.')
  ];
  rows.push(reading('Lima aspek kesiapan',topics.join(' · ')),
    reading('Tanggung jawab','Penyusun pengirim dan penelaah penerima berbeda. Catat risiko residual, kendali, siapa yang menindaklanjuti dan tindakan berikutnya.'),
    reading('Kewenangan','Rekomendasi pengembangan lokal. Pelulusan batch memerlukan kewenangan dan catatan keputusan QA.'));
  return {source:variant===1?'Buku contoh 04-E, Training, untuk telaah dossier. Ketiadaan bukti dinyatakan sesuai sumber latihan.':'Prasyarat dan rujukan dari aturan dossier 04-E. Daftar ini menjelaskan kelengkapan yang perlu dibuktikan.',rows};
}

export const workflowUnits:Record<string,DevelopmentUnit>={
  receiving:{workflow:true,lesson:receivingLesson,variants:['Identitas sesuai','Identitas menyimpang'],motion:receivingMotion,data:receivingData},
  stability:{workflow:true,lesson:stabilityLesson,variants:['Kondisi normal','Pulih dan ditahan','Pulih dan diuji investigatif'],motion:stabilityMotion,data:stabilityData},
  transfer:{workflow:true,lesson:transferLesson,variants:['Rujukan lengkap','Bukti belum lengkap'],motion:transferMotion,data:transferData}
};
