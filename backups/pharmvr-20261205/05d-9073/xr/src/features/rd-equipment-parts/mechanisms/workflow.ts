import {paint as c,tau,type Drawing} from './drawing';

const documents:Record<string,readonly [string,string,string]>={
  intake:['Label sampel','Permintaan uji','Antrean uji'],lims:['Hasil uji','Metode / satuan','Asal sampel'],
  brief:['Tujuan mutu','Rancangan','Versi formula'],risk:['Penyebab','Dampak mutu','Pengendalian'],
  doe:['Faktor','Kombinasi','Respons'],review:['Berkas bukti','Tujuan','Tindak lanjut'],
  monitor:['Periode','Tren kondisi','Log studi'],sender:['Dokumen','Versi','Paket transfer'],
  receiver:['Sampel','Persyaratan','Temuan'],pull:['Jadwal','Vial sampel','Catatan tarik'],
  identity:['Vial sampel','Asal / identitas','Pembanding'],receiving:['Baki masuk','Label cocok','Baki diperiksa'],
};
function symbol(d:Drawing,key:string,i:number,x:number,active:boolean,t:number){
  const {box,stroke,oval}=d,y=120;
  if((key==='receiver'&&i===0)||(key==='pull'&&i===1)||(key==='identity'&&i!==1)||(key==='receiving'&&i!==1)){
    d.vial(x-16,y+3,c.water);d.vial(x+16,y+3,c.light);stroke([[x-39,y+23],[x+39,y+23]],c.line,4);return;}
  if(key==='risk'&&i===1||key==='doe'&&i===1){for(let a=0;a<3;a++)for(let b=0;b<3;b++)box(x-31+a*22,y-26+b*17,19,15,a+b===Math.floor(t*4)?c.light:c.shell,2);return;}
  if(key==='monitor'&&i===1||key==='doe'&&i===2){stroke([[x-32,y-23],[x-32,y+19],[x+34,y+19]],c.line,2);stroke([[x-30,y+12],[x-16,y+2],[x-4,y+6],[x+9,y-12],[x+22,y-4],[x+31,y-15]],c.signal,3);return;}
  if(key==='sender'&&i===2){box(x-33,y-20,66,46,c.light,4);stroke([[x-33,y-18],[x,y+3],[x+33,y-18]],c.powder,3);return;}
  if(key==='intake'&&i===0||key==='lims'&&i===2){box(x-30,y-19,60,38,c.paper,6);for(let j=0;j<9;j++)stroke([[x-19+j*5,y-9],[x-19+j*5,y+8]],c.ink,j%3+1);return;}
  if(key==='pull'&&i===0||key==='monitor'&&i===0){box(x-30,y-23,60,48,c.paper);stroke([[x-30,y-10],[x+30,y-10]],c.line,3);for(let j=0;j<6;j++)oval(x-16+j%3*16,y+1+Math.floor(j/3)*11,3,3,c.signal);return;}
  d.page(x-28,y-25,56,50,active);
}
export function workflow(d:Drawing,key:string,s:number,t:number){
  const labels=documents[key];if(!labels)return;
  for(let i=0;i<3;i++){const x=113+i*187;d.box(x-65,75,130,92,i===s?'#d9ebe2':'#f8faf7',13);symbol(d,key,i,x,i===s,t);d.label(labels[i],x,195,18);}
  if(s===0){const x=76+74*t;d.stroke([[x,84],[x,152]],'#b17836',2);}
  for(let i=0;i<2;i++){const a=181+i*187;d.arrow(a,120,a+50,120,i<s?c.signal:c.line);if(s===i+1)d.oval(a+t*43,120,5,5,c.powder);}
}
export function support(d:Drawing,key:string,s:number,t:number){
  const {box,oval,stroke,shape,label,arrow,vial}=d;
  if(key==='retain'){for(let i=0;i<3;i++){const x=169+i*87;box(x,83,79,96,i===s?'#d8e9de':c.shell);box(x+21,145,37,13,c.paper,2);stroke([[x+27,151],[x+50,151]],c.ink,2);}
    vial(187+Math.round(t*46)+(s===2?87:0),124,c.light);label('Sampel dan lokasi simpan',299,230);
  }else if(key==='compatibility'){for(let i=0;i<3;i++){const x=162+i*138;vial(x,142,[c.powder,c.water,c.accent][i]);label(['Bahan','Pendamping','Campuran'][i],x,196,17);}
    const x=s===0?145+155*t:s===1?289+140*t:435;stroke([[x-16,172],[x+16,172]],c.signal,4);if(s===2){oval(448,111,22,22,'#d5eadf',c.ink);stroke([[465,128],[482,146]],c.ink,5);}
  }else if(key==='dose'){shape([[114,126],[237,126],[221,167],[199,182],[159,182],[131,164]]);stroke([[203+8*Math.sin(t*tau),128],[240+8*Math.sin(t*tau),71]],c.line,12);d.grains(148,133,60,15,12);
    for(let i=0;i<3;i++){const x=305+i*63;shape([[x-25,153],[x+5,136],[x+31,155],[x,172]],c.paper);if(s>0&&(s===2||i<=t*3))d.grains(x-10,150,24,7,8);}
    label(['Pencampuran serbuk','Pembagian pada kertas','Pemeriksaan porsi'][s],300,231);
  }else if(key==='press'){d.vessel(107,117,122,54,0);d.grains(117,143,96,20,22);d.vessel(366,117,122,54,0);
    if(s>0){for(let i=0;i<20;i++){const f=(t+i/20)%1;oval(216+f*182,129-41*Math.sin(f*Math.PI)+f*14,3,3);}d.grains(378,150,93,13,14);}
    label('Sumber',170,201);label('Penerima',426,201);
  }else{box(209,49,185,157);box(221,61,139,134,'#edf5f3');for(let i=0;i<2;i++){stroke([[225,109+i*55],[355,109+i*55]],c.line,4);for(let j=0;j<3;j++)box(238+j*39,86+i*55,23,20,i?c.light:c.shell,3);}
    box(367,70,18,21,c.signal,2);if(s>0){for(let i=0;i<3;i++){const x=227+i*42;arrow(x,135,x+12+t*6,124,c.water);}}
    if(s===2){stroke([[390,97],[423,97]],c.line,2);label(key==='chiller'?'Suhu ruang':'Suhu / RH',463,97,17);}
    label(key==='chiller'?'Pendinginan cetakan':'Lingkungan penyimpanan',299,239);
  }
}
