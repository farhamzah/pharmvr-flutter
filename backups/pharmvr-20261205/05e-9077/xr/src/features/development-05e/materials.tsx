import * as T from 'three';
import type {DevelopmentUnit} from './types';
import type {Example, Lesson, Motion, Stage} from '../mechanism-05c/types';
import {add, clamp, dots, lerp, ramp, steel, TAU, tools3D, type StudioTools} from '../particle-b02/ParticleStudioGeometry';
import {castingCalibration, castingDelivery, CAST_CAVITIES} from '../rd-wave6-activities/industrialReadings';

type Point = [number, number, number];
const stage = (id:string, title:string, observe:string, why:string):Stage => ({id,title,observe,why});

const powderLesson:Lesson = {
  name:'Pulvis dan pulveres',
  stages:[
    stage('overview','Dari serbuk curah ke sepuluh porsi','Ikuti penimbangan, pencampuran dan pembagian satu lot serbuk.','Pulvis adalah campuran serbuk curah. Setelah dibagi, setiap porsi pulveres mendapat etiket sendiri.'),
    stage('weigh','Tara wadah dan timbang bahan','Tempatkan wadah pada pan, lakukan tara, lalu tambahkan bahan sesuai versi formula.','Catat identitas lot bahan dan massa neto agar setiap penimbangan dapat ditelusuri ke formula.'),
    stage('blend','Amati pencampuran pulvis','Dua warna menandai bahan awal di dalam wadah pencampur. Amati perpindahannya saat wadah berputar.','S03 membandingkan sampel dari dua posisi setelah pencampuran. Warna adalah penanda ilustrasi dan tidak mengukur kadar.'),
    stage('divide','Bagi pulvis ke wadah beretiket','Takar satu per satu ke sepuluh wadah. Ukuran tumpukan menggambarkan perbedaan jumlah bahan.','Hubungkan P01 sampai P10 dengan lot pulvis yang sama. Timbang setiap porsi secara terpisah.'),
    stage('reweigh','Bandingkan massa tiap porsi','Amati dua wadah secara bergantian di neraca. Pilih contoh porsi untuk membandingkan pengisian rata dan bervariasi.','Selisih terhadap target dihitung untuk tiap wadah. Rerata saja dapat menyembunyikan porsi yang ringan dan berat.'),
    stage('result','Rekonsiliasi dan telaah antarunit','Bandingkan jumlah seluruh porsi, massa pulvis awal dan sisa belum dialokasikan. Buka data latihan untuk melihat angka contoh.','Neraca massa total dapat sesuai walau bobot antarunit berbeda. Keseragaman bobot juga belum membuktikan keseragaman kandungan.'),
  ],
  normal:'Bandingkan porsi secara individual terhadap target 5 g, kemudian jumlahkan sepuluh massa.',
  deviation:'Satu porsi 4 g dan satu porsi 6 g saling mengimbangi dalam total sepuluh porsi. Penyimpangannya terhadap 5 g adalah −20% dan +20%.',
  modelNote:'Contoh pendidikan dengan bahan placebo. Ukuran timbunan bersifat ilustratif. Hasil timbang dan saldo operasi berasal dari catatan percobaan yang dipilih.',
};

const meltLesson:Lesson = {
  name:'Peleburan dan pencampuran basis',
  stages:[
    stage('overview','Dari basis padat ke campuran siap tuang','Ikuti perubahan wujud basis di dalam bejana dan perpindahan ke cawan.','Metode SIM-CAST-13.v2 mengaitkan pilihan basis dan kalibrasi cetakan dengan kebutuhan massa.'),
    stage('load','Timbang dan masukkan basis','Pindahkan potongan basis yang sudah ditimbang ke bejana. Cocokkan identitas bahan dan lot pada formula.','Basis lemak keras dan PEG mempunyai karakter berbeda. Kebutuhan basis ditentukan untuk kombinasi basis dan cetakan yang dipilih.'),
    stage('soften','Amati pelunakan','Amati potongan basis melunak dan mulai membentuk fase cair di dasar bejana.','Perubahan bentuk menunjukkan proses pemanasan secara kualitatif. Nilai suhu program berasal dari profil latihan.'),
    stage('liquefy','Amati peleburan','Bagian padat berkurang sementara permukaan cairan bertambah.','Pemanasan berlebihan merupakan risiko yang perlu dikaji menurut sifat formula. Peraga tidak memprediksi degradasi atau titik lebur.'),
    stage('stir','Dispersikan penanda inert','Poros menggerakkan pengaduk dan membawa penanda melintasi campuran. Amati juga bagian dasar bejana.','Sisa gumpalan atau pemisahan dapat mengganggu pemerataan sebelum pengisian. Pengamatan visual tidak menetapkan keseragaman kandungan.'),
    stage('transfer','Pindahkan campuran untuk pengisian','Campuran dialirkan ke cawan pemindah. Telusuri massa yang masuk cetakan, massa sisa dan limpasan.','Ketiga massa berasal dari catatan pengisian model. Laju aliran dan waktu pada peraga bersifat kualitatif.'),
    stage('result','Bandingkan keadaan bahan','Bandingkan campuran yang tampak terdispersi dengan ilustrasi penanda yang terpisah di dasar.','Catat hasil pengamatan dan tindak lanjut secara terpisah dari pembacaan model dan keputusan mutu.'),
  ],
  normal:'Penanda terlihat menyebar di dalam basis model sesudah pengadukan.',
  deviation:'Ilustrasi menunjukkan penanda mengumpul di dasar. Pemisahan dan kondisi pemanasan perlu ditelaah sebelum penetapan penyebab.',
  modelNote:'Perubahan wujud, warna dan gerak merupakan ilustrasi. Angka latihan berasal dari SIM-CAST-13.v2. Waktu animasi tidak menyatakan waktu proses.',
};

const mouldLesson:Lesson = {
  name:'Pencetakan suppositoria dan ovula',
  stages:[
    stage('overview','Dari rongga kosong ke prototipe','Amati bentuk sepuluh rongga, pengisian, pendinginan dan pelepasan. Pilih bentuk sediaan untuk membandingkan cetakannya.','S13-SUP memakai profil torpedo dan S13-OVU memakai profil ovoid. Setiap konfigurasi memiliki catatan kalibrasi tersendiri.'),
    stage('prepare','Siapkan dan sejajarkan cetakan','Amati belahan saluran bertemu dan membentuk sepuluh rongga yang terpisah.','Cocokkan identitas cetakan dan basis. Kalibrasi massa isi basis kosong per rongga menentukan kebutuhan bahan.'),
    stage('fill','Isi sepuluh rongga','Campuran dituang berurutan ke kedua baris. Potongan virtual memperlihatkan bahan mengisi tiap rongga dari dasar.','Periksa tingkat isi sebelum pendinginan. Hitungan sepuluh rongga yang terisi masih dapat disertai pengisian rendah.'),
    stage('cool','Dinginkan dan amati pemadatan','Baki masuk ke ruang pendingin. Warna bahan beralih menjadi tampilan padat.','Rujuk status siklus pada catatan sebelum membuka cetakan. Perubahan warna hanya membedakan keadaan bahan dalam ilustrasi.'),
    stage('open','Buka belahan dan lepaskan unit','Kedua belahan menjauh. Amati profil tiap prototipe saat terlepas dari rongga.','Pembukaan terlalu dini atau pelepasan yang kurang tepat dapat merusak bentuk. Catat apa yang teramati sebelum menyimpulkan penyebab.'),
    stage('inspect','Periksa unit awal dan akhir','Bandingkan dua ujung urutan pengisian dengan hasil timbang rongga 1 dan 10 pada data latihan.','Jaga hubungan antara bentuk, ID cetakan, posisi rongga, formula dan lot. Pengamatan bentuk dan pengukuran massa menjawab pertanyaan berbeda.'),
    stage('result','Bandingkan hasil cetak','Periksa bentuk utuh, contoh isi rendah dan contoh kerusakan pelepasan.','Model menyediakan massa per rongga dan penampakan pengisian. Kerusakan pelepasan merupakan contoh visual terpisah dari hasil unit tercatat.'),
  ],
  normal:'Torpedo mempunyai ujung meruncing dan pangkal lebih rata. Ovula memiliki badan ovoid yang lebih membulat.',
  deviation:'Dua contoh terpisah menunjukkan pengisian rendah dan ujung rusak ketika dilepas. Gambar tidak menetapkan cacat pada nomor unit operasi.',
  modelNote:'Geometri dan urutan gerakan disederhanakan. Data SIM-CAST-13.v2 menggunakan konfigurasi sepuluh rongga per cetakan dan basis yang dipilih.',
};

function group(parent:T.Object3D,name:string,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
}
function motion(lesson:Lesson,root:T.Group,focus:Record<string,Point>,pose:(step:string,t:number,cut:boolean,example:Example)=>void):Motion {
  const stages=lesson.stages.slice(1,-1);
  return {root,focus:id=>focus[id]??[0,0,0],update(id,t,cut,example){
    if(id==='overview'){const v=clamp(t)*stages.length;pose(stages[Math.min(stages.length-1,Math.floor(v))].id,v%1,cut,example);}
    else pose(id,t,cut,example);
  }};
}
const variedMasses=[4,5,5,5,5,5,5,5,5,6];
const equalMasses=Array.from({length:10},()=>5);
function pan(k:StudioTools,parent:T.Group,x:number,y:number,z:number,r:number){
  k.cyl(parent,k.surface.steel,x,y,z,r,.03);k.wall(parent,x,y+.038,z,r*1.05,r,.064,false,k.surface.bright);
}
function pile(parent:T.Object3D,material:T.Material,r:number,h:number){
  const p=add(parent,new T.ConeGeometry(r,h,26),material);p.position.y=h/2;return p;
}
function powderMotion(variant:number):Motion {
  const k=tools3D(),{root,surface}=k;root.name='Pulvis dan pulveres';
  const materials=[steel('#e2b674',.02,.88),steel('#af7250',.02,.87)];
  const bench=group(root,'Meja penimbangan');k.box(bench,surface.bright,0,-.43,0,2.52,.11,1.04);
  const scale=group(root,'Neraca formulasi',-.87,-.34,.06);
  k.box(scale,surface.accent,0,.05,0,.52,.12,.43);k.box(scale,surface.dark,0,.078,.22,.22,.05,.022);
  pan(k,scale,0,.18,0,.24);
  const bulk=group(scale,'Wadah timbang',0,.215,0);const bulkBed=pile(bulk,materials[0],.195,.19);
  const blender=group(root,'Wadah pencampur model',.14,.20,-.14);
  const lid=k.wall(blender,0,0,0,.31,.31,.55,false,surface.steel);
  const cutWall=k.wall(blender,0,0,0,.31,.31,.55,true,surface.steel);
  k.cyl(blender,surface.bright,0,-.283,0,.31,.025);k.ring(blender,0,.28,0,.31);
  const grains=[dots(blender,'Komponen pertama',32,'#dca966'),dots(blender,'Komponen kedua',32,'#aa704f')];
  const tray=group(root,'P01–P10',.38,-.34,.03);tray.rotation.x=.22;
  const cups=Array.from({length:10},(_,i)=>{
    const c=group(tray,'P'+String(i+1).padStart(2,'0'),(i%5-2)*.285,0,(Math.floor(i/5)-.5)*.33);
    pan(k,c,0,0,0,.119);const heap=group(c,'Serbuk');pile(heap,materials[0],.104,.15);return {c,heap,initial:c.position.clone()};
  });
  const scoop=group(root,'Sendok pembagi');k.rod(scoop,surface.steel,[0,0,0],[.21,.09,0],.015);
  const spoon=k.cyl(scoop,surface.bright,-.045,-.015,0,.075,.033);spoon.scale.z*=.68;
  const take=group(scoop,'Serbuk pada sendok',-.045,.008,0);pile(take,materials[0],.060,.048);
  return motion(powderLesson,root,{weigh:[-.87,-.07,.06],blend:[.14,.20,-.14],divide:[.40,-.21,.03],reweigh:[-.7,-.06,.03],result:[.38,-.21,.03]},(step,t,cut,example)=>{
    const weighing=step==='weigh', mixing=step==='blend', dividing=step==='divide', checking=step==='reweigh';
    scale.visible=weighing||checking;bulk.visible=weighing;bulkBed.scale.setScalar(Math.max(.001,ramp(t,.20,.76)));
    blender.visible=mixing;lid.visible=!cut;cutWall.visible=cut;blender.rotation.z=mixing?Math.sin(TAU*t)*.65:0;
    if(mixing)grains.forEach((g,index)=>{
      g.seeds.forEach((s,i)=>{const a=s.a*TAU+index*Math.PI+t*TAU,b=.22*Math.sqrt(s.b);
        g.put(i,Math.cos(a)*b,lerp((index-.5)*.15,-.08+s.d*.16,t),Math.sin(a)*b,.039,.72,1,s.b*4);});g.finish();
    });
    tray.visible=!weighing&&!mixing;scoop.visible=dividing;
    const selected=Math.min(9,Math.floor(t*10)),progress=t*10-selected;
    const masses=(variant===1||example==='deviation')?variedMasses:equalMasses;
    cups.forEach(({c,heap,initial},i)=>{
      const fill=dividing?clamp(t*10-i):1;
      // Similar heaps: volume scales with mass; no live sensor readout is inferred from heap size.
      heap.visible=fill>0;heap.scale.setScalar(Math.cbrt(fill*masses[i]/5));
      c.position.copy(initial);
      if(checking&&i===(t<.5?0:9)){
        // Lift a labelled portion onto the balance and return it to the same place.
        const f=Math.min(ramp((t*2)%1,0,.22),1-ramp((t*2)%1,.78,1));
        c.position.lerp(new T.Vector3(-1.25,.211,-.02),f);
      }
    });
    const target=cups[selected].initial;
    scoop.position.set(tray.position.x+target.x,.06+.025*Math.cos(TAU*progress),target.z+tray.position.z);
    scoop.rotation.z=-.12+ramp(progress,.2,.7)*.57;take.visible=progress<.55;
  });
}
function meltMotion(variant:number):Motion {
  const k=tools3D(),{root,surface}=k;root.name='Bejana peleburan dan pencampuran';
  const x=-.24,z=-.04;
  const base=group(root,'Pemanas berjaket',x,-.42,z);
  k.box(base,surface.accent,0,.07,0,.99,.14,.83);k.cyl(base,surface.dark,0,.16,0,.43,.08);
  const warm=k.ring(base,0,.207,0,.37,.027,steel('#bf8158',.18));
  const vessel=group(root,'Bejana basis',x,-.19,z);
  const closed=k.wall(vessel,0,.27,0,.38,.37,.54,false,surface.steel);
  const section=k.wall(vessel,0,.27,0,.38,.37,.54,true,surface.steel);
  k.cyl(vessel,surface.bright,0,0,0,.37,.04);k.ring(vessel,0,.54,0,.38,.018);
  const solidColor=steel(variant===1?'#e6d9bd':'#e7ca87',.025,.72);
  const liquidColor=steel(variant===1?'#dfbf83':'#d8a44a',.04,.20);
  const blocks=Array.from({length:8},(_,i)=>{
    const angle=i*2.4,rad=.23*Math.sqrt(i/8),g=group(vessel,'Potongan basis',Math.cos(angle)*rad,.1,Math.sin(angle)*rad);
    const b=k.box(g,solidColor,0,0,0,.12,.095,.09);b.rotation.set(.1*i,.7*i,.09*i);return g;
  });
  const liquid=k.cyl(vessel,liquidColor,0,.02,0,.344,1);
  const axle=group(vessel,'Pengaduk');k.rod(axle,surface.steel,[0,.10,0],[0,.79,0],.018);
  const arm=k.box(axle,surface.bright,0,.11,0,.41,.065,.031);arm.rotation.x=.28;
  k.box(vessel,surface.accent,0,.87,0,.21,.16,.19);
  const tracer=dots(vessel,'Penanda inert ilustratif',43,'#916346');
  const cup=group(root,'Cawan pemindah',.69,-.36,.04);
  k.wall(cup,0,.14,0,.19,.15,.27,true,surface.steel);k.cyl(cup,surface.bright,0,.012,0,.15,.025);
  const received=k.cyl(cup,liquidColor,0,.025,0,.147,1);
  const outlet=k.line(root,surface.steel,[[.09,-.09,.11],[.33,-.09,.11],[.49,.07,.08],[.65,.07,.07]],.033);
  const stream=k.cyl(root,liquidColor,.65,-.072,.07,.020,.27);
  return motion(meltLesson,root,{load:[x,.12,z],soften:[x,.045,z],liquefy:[x,.015,z],stir:[x,.02,z],transfer:[.42,-.045,.05],result:[x,.015,z]},(step,t,cut,example)=>{
    closed.visible=!cut;section.visible=cut;
    const loading=step==='load', soft=step==='soften', melting=step==='liquefy', stirring=step==='stir', pouring=step==='transfer';
    const fraction=loading?0:soft?.24*t:melting?lerp(.24,1,t):1;
    const transferred=pouring?ramp(t,.12,.88):0;
    warm.visible=soft||melting;axle.visible=stirring||step==='result';
    axle.rotation.y=stirring?TAU*t:0;
    blocks.forEach((b,i)=>{
      const solid=1-ramp(fraction,.10+i*.045,.58+i*.052);
      b.visible=solid>.004;b.scale.set(1-.16*fraction,Math.max(.001,solid),1-.16*fraction);
      b.position.y=.064+.029*(i%2)+(loading?(1-ramp(t,i*.055,.54+i*.055))*.50:0);
    });
    const height=fraction*(.265-.17*transferred);
    liquid.visible=height>.001;liquid.scale.y=Math.max(.001,height);liquid.position.y=.016+height/2;
    tracer.mesh.visible=stirring||pouring||step==='result';
    if(tracer.mesh.visible){
      const spread=step==='result'&&example==='deviation'?.16:stirring?lerp(.16,1,t):1;
      tracer.seeds.forEach((s,i)=>{
        const a=s.a*TAU+(stirring?t*TAU:0),b=.29*Math.sqrt(s.b)*spread;
        tracer.put(i,Math.cos(a)*b,.029+spread*height*s.d,Math.sin(a)*b,.020,.78,1,s.c*TAU);
      });tracer.finish();
    }
    cup.visible=pouring;outlet.visible=pouring;stream.visible=pouring&&t>.12&&t<.88;
    const cupH=.19*transferred;received.visible=cupH>.002;received.scale.y=Math.max(.001,cupH);received.position.y=.03+cupH/2;
  });
}

function radialProfile(ovoid:boolean):T.Vector2[] {
  const profile=ovoid?[[0,-.24],[.06,-.22],[.108,-.165],[.14,-.075],[.148,0],[.137,.075],[.107,.14],[.069,.174]]:
    [[0,-.29],[.041,-.245],[.083,-.15],[.106,-.052],[.108,.085],[.104,.174]];
  return profile.map(([r,y])=>new T.Vector2(r,y));
}
function bodyGeometry(profile:T.Vector2[],bottom:number,top:number){
  const at=(y:number)=>{
    const upper=profile.findIndex(p=>p.y>=y);
    if(upper<=0)return new T.Vector2(upper<0?profile[profile.length-1].x:profile[0].x,y);
    const a=profile[upper-1],b=profile[upper];return new T.Vector2(lerp(a.x,b.x,(y-a.y)/(b.y-a.y)),y);
  };
  const pts=[new T.Vector2(0,bottom),at(bottom),...profile.filter(p=>p.y>bottom&&p.y<top),at(top),new T.Vector2(0,top)];
  return new T.LatheGeometry(pts,28);
}
// Each mating half has a deck with an open semicircular notch above the actual negative cavity.
function halfDeck(mouth:number,positive:boolean){
  const direction=positive?1:-1,halfWidth=.187,depth=.187;
  const s=new T.Shape();s.moveTo(-halfWidth,0);s.lineTo(-mouth,0);
  s.absarc(0,0,mouth,Math.PI,positive?0:Math.PI*2,positive);
  s.lineTo(halfWidth,0);s.lineTo(halfWidth,direction*depth);s.lineTo(-halfWidth,direction*depth);s.closePath();
  return new T.ShapeGeometry(s,22).rotateX(Math.PI/2);
}
function mouldMotion(variant:number):Motion {
  const ovoid=variant===1,k=tools3D(),{root,surface}=k;
  root.name=ovoid?'MOLD-OVU · 10 rongga':'MOLD-SUP · 10 rongga';
  const plate=group(root,'Cetakan dan prototipe');plate.rotation.x=.43;
  const profile=radialProfile(ovoid),floor=profile[0].y,ceiling=profile[profile.length-1].y,rim=profile[profile.length-1].x;
  const wall=steel('#6b8789',.42),mouldMetal=steel('#aec3c3',.50);
  const cooled=steel(ovoid?'#e9d5ac':'#e8c688',.045,.62);
  const liquid=steel(ovoid?'#d8b87e':'#d5a44e',.035,.22);
  const intactGeo=bodyGeometry(profile,floor,ceiling),shortGeo=bodyGeometry(profile,floor,ceiling-.105);
  const breakY=floor+(ceiling-floor)*.26;
  const damagedGeo=bodyGeometry(profile,breakY,ceiling),tipGeo=bodyGeometry(profile,floor,breakY);
  const walls=[new T.LatheGeometry(profile,22,0,Math.PI).rotateY(Math.PI/2),new T.LatheGeometry(profile,22,0,Math.PI).rotateY(-Math.PI/2)];
  const decks=[halfDeck(rim,false),halfDeck(rim,true)];
  const sections:T.Group[]=[];
  const pieces:Array<{unit:T.Group;body:T.Mesh;tip:T.Mesh;top:T.Mesh;row:number;x:number;z:number}>=[];
  for(let row=0;row<2;row++){
    const z=(row-.5)*.54;
    for(let side=0;side<2;side++){
      const dir=side?1:-1,g=group(plate,'Belahan '+(row+1)+'/'+(side+1),0,0,z);sections.push(g);
      for(let col=0;col<5;col++){
        const x=(col-2)*.374;
        add(g,walls[side],wall,x,0,0);add(g,decks[side],mouldMetal,x,ceiling,0);
      }
      k.box(g,mouldMetal,0,-.064,dir*.184,1.87,.467,.011);
      for(const x of [-.932,.932])k.box(g,mouldMetal,x,-.064,dir*.093,.009,.467,.187);
      k.box(g,mouldMetal,0,-.303,dir*.093,1.87,.027,.185);
    }
    for(let col=0;col<5;col++){
      const x=(col-2)*.374,g=group(plate,'Rongga '+(row*5+col+1),x,0,z);
      const body=add(g,intactGeo,cooled);const tip=add(g,tipGeo,cooled);
      const top=k.cyl(g,liquid,0,ceiling,0,rim,.012);
      pieces.push({unit:g,body,tip,top,row,x,z});
    }
  }
  const cooler=group(root,'Kompartemen pendingin',0,-.34,0);
  k.box(cooler,surface.dark,0,-.065,0,2.06,.14,1.27);
  k.box(cooler,surface.steel,0,.25,-.67,2.06,.49,.07);
  for(const x of [-.99,.99])k.box(cooler,surface.steel,x,.16,-.11,.06,.31,1.05);
  const spout=group(plate,'Cawan pengisi');
  k.wall(spout,0,.12,0,.086,.065,.16,true,surface.bright);k.cyl(spout,surface.bright,0,.035,0,.065,.014);
  const pour=k.cyl(spout,liquid,.056,-.07,0,.013,.17);
  return motion(mouldLesson,root,{prepare:[0,.07,0],fill:[0,.15,.02],cool:[0,0,.02],open:[0,.08,.02],inspect:[0,.03,.03],result:[0,.03,.03]},(step,t,cut,example)=>{
    const prep=step==='prepare',fill=step==='fill',cool=step==='cool',open=step==='open',inspection=step==='inspect',result=step==='result';
    const released=inspection||result,demoDefect=result&&example==='deviation';
    const spread=prep?.085*(1-t):open?.135*ramp(t,.06,.58):0;
    cooler.visible=cool;
    plate.position.set(0,cool?.13*(1-ramp(t,.10,.48)):0,cool?.37*(1-ramp(t,.08,.52)):0);
    sections.forEach((g,i)=>{
      const row=Math.floor(i/2),dir=i%2?1:-1;
      g.position.z=(row-.5)*.54+dir*spread;
      g.visible=!released&&(!cut||dir<0||prep);
    });
    const active=Math.min(CAST_CAVITIES-1,Math.floor(clamp(t)*CAST_CAVITIES));
    spout.visible=fill;spout.position.set(pieces[active].x-.055,ceiling+.16,pieces[active].z);pour.visible=fill;
    pieces.forEach(({unit,body,tip,top,x,z},i)=>{
      const amount=fill?clamp(t*CAST_CAVITIES-i):prep?0:1;
      const show=amount>.001&&(!released||i===0||i===9);
      unit.visible=show;
      // The result view juxtaposes two illustrative forms, not defects assigned to recorded cavity IDs.
      const low=demoDefect&&i===0,broken=demoDefect&&i===9;
      body.geometry=low?shortGeo:broken?damagedGeo:intactGeo;
      body.material=fill||cool&&t<.5?liquid:cooled;
      const lift=open?.40*ramp(t,.51,1):0;
      unit.position.set(released?(i===0?-.40:.40):x,released?.05:lift,z*(released?.15:1));
      unit.rotation.z=released?(i===0?-.87:.87):0;
      const size=released?1.85:1;unit.scale.setScalar(size);
      body.position.y=floor*(1-amount);body.scale.set(.925,Math.max(.001,amount),.925);
      top.visible=fill&&amount<1;top.position.y=lerp(floor,ceiling,amount);
      top.scale.x=top.scale.z=.86*profile[Math.min(profile.length-1,Math.floor(amount*profile.length))].x||.001;
      tip.visible=broken;tip.position.set(.061,-.11,.075);tip.rotation.z=.39;
    });
  });
}
function powderData(variant:number) {
  const masses=variant===1?variedMasses:equalMasses;
  const total=masses.reduce((sum,mass)=>sum+mass,0);
  return {
    source:'Contoh pendidikan 05-04E-06 untuk D-PORTION-LEARNER/2. Urutan P01–P10 di sini adalah etiket contoh. Pada operasi, setiap etiket mengikuti ID lot dan ID percobaan.',
    rows:[
      {label:'Massa pulvis pada contoh',value:'50 g'},
      {label:'Target massa per porsi',value:'5 g'},
      {label:'P01 sampai P10 (g, berurutan)',value:masses.join(' · ')},
      {label:'Total sepuluh porsi',value:total+' g'},
      {label:'Sisa belum dialokasikan pada contoh',value:(50-total)+' g'},
      {label:'Rentang bobot antarunit',value:Math.min(...masses)+'–'+Math.max(...masses)+' g'},
      {label:'Kehilangan',value:'Lembar ini tidak memiliki pengukuran kehilangan tersendiri.'},
      {label:'Interpretasi',value:'Simpulkan variasi bobot dari massa tiap porsi. Penetapan keseragaman kandungan memerlukan pengujian kadar per unit yang sesuai.'},
    ],
  };
}
function castingData(variant:number,mould:boolean) {
  const suppository=variant===0;
  // These are inputs for a worked example, matching the standalone S13 operation fixture.
  const weighed=20,opening=1;
  const ref=castingCalibration(suppository,false);
  const data=castingDelivery(weighed,opening,Number(ref['Kebutuhan basis bersih model (g)']));
  const rows=[
    {label:'Profil contoh',value:suppository?'S13-SUP · MOLD-SUP · torpedo':'S13-OVU · MOLD-OVU · ovoid'},
    {label:'Basis model terpilih',value:ref['Basis terpilih']},
    {label:'Kalibrasi basis kosong',value:ref['Kalibrasi cetakan (g basis kosong/rongga)']+' g/rongga'},
    {label:'Kebutuhan basis bersih model',value:ref['Kebutuhan basis bersih model (g)']+' g'},
    {label:'Masukan contoh',value:weighed+' g basis · indeks pengisian '+opening},
    {label:'Distribusi basis hasil perhitungan',value:data['Basis di cetakan (g)']+' g ke cetakan · '+data['Sisa basis (g)']+' g sisa · '+data['Limpasan ke baki (g)']+' g limpasan'},
  ];
  if(mould)rows.push(
    {label:'Jumlah rongga terisi pada contoh',value:data['Rongga terisi']},
    {label:'Hasil massa model · rongga 1 dan 10',value:data['Rongga 1 (g)']+' g dan '+data['Rongga 10 (g)']+' g'},
    {label:'Penampakan pengisian menurut model',value:data['Penampakan isi model']},
    {label:'Kerusakan saat pelepasan',value:'Contoh bentuk ilustratif. Metode latihan tidak memberikan diagnosis kerusakan per unit.'},
  );
  else rows.push(
    {label:'Massa penanda inert untuk semua rongga',value:ref['Massa penanda inert total (g)']+' g'},
    {label:'Faktor penggantian latihan',value:ref['Faktor penggantian (g penanda/g basis)']+' g penanda/g basis'},
    {label:'Massa basis dengan cadangan model 5%',value:ref['Kebutuhan timbang dengan cadangan 5% (g)']+' g'},
    {label:'Penafsiran peleburan',value:'Amati wujud basis dan dispersi penanda. Nilai profil operasi adalah pembacaan simulasi; peraga tidak menentukan titik lebur atau kadar.'},
  );
  return {source:'Contoh perhitungan SIM-CAST-13.v2. Nilai berasal dari fungsi kalibrasi dan pengisian existing pada masukan contoh yang ditampilkan.',rows};
}

export const materialUnits:Record<string,DevelopmentUnit>={
  powder:{lesson:powderLesson,workflow:false,variants:['Pembagian rata 5 g','Porsi 4 g dan 6 g'],motion:powderMotion,data:powderData},
  melt:{lesson:meltLesson,workflow:false,variants:['Basis lemak keras · torpedo','Basis PEG · ovula'],motion:meltMotion,data:index=>castingData(index,false)},
  mould:{lesson:mouldLesson,workflow:false,variants:['Suppositoria torpedo','Ovula ovoid'],motion:mouldMotion,data:index=>castingData(index,true)},
};
