import {paint as c,tau,type Drawing} from './drawing';

export function weighing(d:Drawing,key:string,s:number,t:number){
  const {box,oval,stroke,label,arrow}=d;
  box(197,164,206,49);box(265,179,69,20,c.ink,3);stroke([[250,154],[350,154]],c.line,6);
  oval(301,146,62,9,c.paper,c.ink);d.vessel(271,118,60,25,0);
  if(s>0){d.grains(279,129,42,8,12);if(s===1)for(let i=0;i<7;i++)oval(297+i%3*4,70+(t+i/7)%1*53,3,3);}
  if(key==='lod'){box(231,54,137,23);if(s>0)for(let i=0;i<4;i++){const x=250+i*32;arrow(x,84,x,111,'#b65a38');}
    if(s===2){for(let i=0;i<8;i++)oval(280+i%4*14,119-((t+i/8)%1)*34,2.5,3,c.water);}
  }else if(key!=='precision'){stroke([[214,148],[214,55],[388,55],[388,148]],c.line,3);stroke([[348+15*(s===1?1-t:0),65],[348+15*(s===1?1-t:0),142]],'#93b4b4',2);}
  if(s===2)stroke([[272,189],[278,189],[282,185],[288,191],[295,188],[325,188]],'#b5eedb',2);
  label(key==='lod'?['Massa awal','Pemanasan','Kehilangan massa'][s]:['Wadah dan tara','Bahan pada piringan','Massa neto'][s],300,243);
}
export function powders(d:Drawing,key:string,s:number,t:number){
  const {shape,box,oval,stroke,arrow,label}=d;
  if(key==='flow'){shape([[216,60],[389,60],[316,137],[316,153],[288,153],[288,137]]);
    d.grains(258,72,87,22,19);stroke([[280+(s?37:0),153],[322+(s?37:0),153]],c.signal,5);
    if(s>0)for(let i=0;i<13;i++)oval(300+i%3*3,155+((t+i/13)%1)*44,3,3);
    shape([[250,208],[302,208-(s===0?0:19+t*8)],[354,208]],c.light,c.powder);stroke([[221,210],[382,210]],c.line,6);
  }else if(key==='density'){const dy=s===1?Math.abs(Math.sin(t*tau*3))*8:0,y=69-dy;
    d.vessel(267,y,67,123,0);const level=s===0?48:s===1?48+t*19:67;
    d.grains(272,y+level,52,117-level,85,c.powder,2.7);for(let i=0;i<7;i++)stroke([[319,y+13+i*16],[330,y+13+i*16]],c.ink,2);
    box(248,193-dy,105,12);box(224,212,151,16);if(s===1)arrow(382,165,382,112);
  }else{const dx=s===1?5*Math.sin(t*tau*4):0;
    for(let level=0;level<3;level++){const y=82+level*38;box(206+dx,y,190,31,level===2?'#e5ece9':c.paper,3);
      if(level<2)for(let j=0;j<16;j++)stroke([[210+dx+j*12,y+25],[219+dx+j*12,y+25]],c.line,2);
      const visible=s===0?level===0:true;if(visible)d.grains(221+dx,y+9,158,12,16-level*2,level===2?c.light:c.powder,5-level);}
    if(s===1){arrow(163,117,201,117);arrow(440,152,407,152);}box(190,198,226,15);}
  label(key==='flow'?['Serbuk dalam corong','Bukaan dan aliran','Tumpukan serbuk'][s]:key==='density'?['Volume curah','Ketukan mekanis','Volume setelah ketukan'][s]:['Susunan ayakan','Getaran dan lintasan','Fraksi tertahan dan pan'][s],300,242);
}
export function tabletTests(d:Drawing,key:string,s:number,t:number){
  const {ctx,box,oval,stroke,label,arrow}=d;
  if(key==='visual'){d.vessel(189,145,222,41,0);for(let i=0;i<4;i++)oval(229+i*47,161,15,8,c.light,c.powder);
    if(s>0){d.shape([[201,69],[226,59],[245,75],[222,87]]);d.shape([[223,88],[245,76],[315,145],[246,149]],'#f4e3ae','#e2c579');}
    if(s===2){const x=301+25*Math.sin(t*tau);oval(x,127,27,27,'#d7e8e4',c.ink);oval(x,136,15,7,c.light,c.powder);stroke([[x+19,147],[x+41,170]],c.ink,6);}
  }else if(key==='dimensions'||key==='breaking'){const hard=key==='breaking';const dx=(s===0?0:s===1?t:1)*65;
    stroke([[151,192],[449,192]],c.line,7);box(202,95,16,89);box(375-dx,95,16,89, c.shell);stroke([[390-dx,143],[458,143]],c.line,7);
    if(hard&&s===2){d.shape([[250,140],[280,128],[292,140],[282,151],[292,160],[251,158]],c.light,c.powder);d.shape([[299,128],[317,139],[318,155],[298,163],[289,151],[298,141]],c.light,c.powder);}
    else oval(270,145,49,15,c.light,c.powder);
    if(s===1)arrow(414,77,365,77);
    if(!hard)for(let i=0;i<20;i++)stroke([[177+i*13,187],[177+i*13,186-(i%5===0?10:5)]],c.ink,1.7);
  }else if(key==='friability'){oval(304,132,83,83,c.shell,c.ink);
    const a=t*tau;stroke([[304+Math.cos(a)*78,132+Math.sin(a)*78],[304+Math.cos(a-.24)*35,132+Math.sin(a-.24)*35]],c.line,7);
    for(let i=0;i<10;i++){const f=(t+i/10)%1;const lift=s===1?Math.max(0,Math.sin(f*tau))*42:0;oval(260+i%5*20,170+(i%2)*8-lift,9,5,c.light,c.powder);}
    if(s===2)d.grains(265,186,60,9,14,c.powder,2);
  }else{d.vessel(135,157,114,26,0);d.vessel(351,157,114,26,0);const shift=s===0?0:s===1?t*55:55;
    box(173+shift,110,28,46,'#f5debd',12);box(170-shift*.46,94-shift*.33,34,29,c.signal,10);
    if(s>0)for(let i=0;i<12;i++){const f=(t+i/12)%1;oval(236+f*161,140-23*Math.sin(f*Math.PI)+f*26,3,3);}
    if(s===2)d.grains(373,162,58,10,14);}
  const captions:Record<string,string[]>={visual:['Baki sampel','Pencahayaan','Pengamatan permukaan'],dimensions:['Rahang acuan','Sentuhan rahang geser','Dimensi sepanjang sumbu ukur'],breaking:['Posisi unit','Beban bertambah','Unit mengalami patah'],friability:['Tablet awal','Terangkat dan jatuh','Pemeriksaan sesudah putaran'],capsule:['Kapsul utuh','Pemisahan isi','Massa isi dari selisih']};
  ctx.lineCap='round';label(captions[key][s],300,242);
}
export function liquids(d:Drawing,key:string,s:number,t:number){
  const {box,oval,stroke,arrow,label}=d;const dis=key==='disintegration';
  d.vessel(198,74,204,132,.7);
  if(dis){const dy=s===1?14*Math.sin(t*tau):0;box(233,79+dy,133,9);
    for(let i=0;i<4;i++){d.vessel(239+i*32,89+dy,23,64,0);stroke([[241+i*32,150+dy],[260+i*32,150+dy]],c.line,2);
      if(s<2)oval(250+i*32,142+dy,7,4,c.light,c.powder);else for(let j=0;j<3;j++)oval(246+i*32+j*3,151+((t+j/3)%1)*35,2,2);}
    if(s===1)arrow(420,156,420,99);
  }else{stroke([[302,45],[302,164]],c.line,5);const span=10+26*Math.abs(Math.cos(t*tau));d.shape([[302-span,158],[302+span,158],[302+span*.68,169],[302-span*.68,169]],c.line);
    oval(302,195,Math.max(3,18-(s===0?0:s===1?t*9:13)),6,c.light,c.powder);
    if(s>0)for(let i=0;i<24;i++){const a=t*tau+i*.7;oval(301+Math.sin(a)*(19+i*2.5),189-i*2.7+Math.cos(a)*4,2,2,c.powder);}
    if(s===2){stroke([[361,144],[361,60],[415,60]],c.signal,3);arrow(390,60,422,60);d.vial(447,86);}}
  label(dis?['Unit di dalam keranjang','Gerak naik dan turun','Pengamatan sisa pada kasa'][s]:['Tablet dan medium','Zat terlarut menyebar','Pengambilan alikuot'][s],300,240);
}
function signalPlot(d:Drawing,x:number,y:number,w:number,h:number,fn:(u:number)=>number,progress:number){
  d.stroke([[x,y-h],[x,y],[x+w,y]],c.line,2);
  const points:[number,number][]=[];for(let i=0;i<=Math.max(1,Math.round(80*progress));i++){const u=i/80;points.push([x+u*w,y-h*fn(u)]);}d.stroke(points,c.signal,3);
}
export function optics(d:Drawing,key:string,s:number,t:number){
  const {box,oval,shape,stroke,label,arrow}=d;
  if(key==='hplc'){d.vessel(69,79,56,57,.57);box(146,99,43,35);stroke([[99,113],[99,145],[152,145],[152,117]],c.line,3);box(225,98,145,38,c.paper);
    stroke([[188,117],[224,117]],c.line,4);stroke([[370,117],[406,117]],c.line,4);box(407,101,42,32);
    // Both bands enter together. Their different travel times lead to distinct detector peaks.
    for(const [arrival,colour,lane] of [[.48,c.powder,-4],[.78,c.accent,4]] as const){
      for(let i=0;i<7;i++){const x=225+196*(t/arrival)+(i-3)*2;
        if(x<220||x>429)continue;oval(x,117+(x<370?lane:0),2.7,2.7,colour);}
    }
    if(s===2){signalPlot(d,436,191,98,54,u=>.06+.78*Math.exp(-Math.pow((u-.48)/.06,2))+.6*Math.exp(-Math.pow((u-.78)/.075,2)),t);
      label('Waktu',491,206,13);}
    label('Pompa',166,166);label('Kolom',296,166);label('Detektor',430,77);
  }else if(key==='uv'){box(98,100,59,43);box(394,98,73,47);d.vessel(265,76,52,91,.66);const strength=s===0?1:.50;
    for(let j=0;j<4;j++){const y=107+j*7;stroke([[159,y],[265,y]],c.powder,2);stroke([[317,y],[390,y]],'rgba(153,96,27,'+strength+')',2);}
    const pos=(t*238)%238;oval(157+pos,117,4,4,pos<158?c.powder:c.light);label('Sumber',128,172);label('Kuvet',289,194);label('Detektor',429,172);
    if(s===2){stroke([[478,151],[534,151]],c.line,2);
      box(484,105,14,46,c.shell,2);box(514,128,14,23,c.signal,2);
      label('I₀',491,169,15);label('I',521,169,15);}
  }else if(key==='dsc'){box(114,116,229,64);oval(181,117,32,9,c.shell,c.ink);oval(275,117,32,9,c.shell,c.ink);
    d.grains(167,110,28,6,8,c.powder,2);label('Sampel',181,82);label('Referensi',276,82);
    if(s>0)for(let i=0;i<3;i++)arrow(157+i*70,207,157+i*70,183,'#b76042');
    if(s===2){signalPlot(d,375,154,139,69,u=>.17+.7*Math.exp(-Math.pow((u-.54)/.13,2)),.15+.85*t);label('Suhu',445,172,15);}
  }else{shape([[133,149],[386,149],[367,186],[155,186]],'#c9e0dc');const route=[[151,175],[204,151],[259,180],[312,151],[367,174]] as const;stroke(route,c.signal,4);
    if(s>0){box(189,132,137,14,c.light);stroke([[259,64],[259,110]],c.line,7);box(240,112,38,14);}
    const f=t*4,i=Math.min(3,Math.floor(f)),p=f-i;oval(route[i][0]+(route[i+1][0]-route[i][0])*p,route[i][1]+(route[i+1][1]-route[i][1])*p,5,5,c.powder);
    if(s===2){signalPlot(d,405,169,106,72,u=>.15+.64*Math.exp(-Math.pow((u-.26)/.07,2))+.49*Math.exp(-Math.pow((u-.65)/.1,2)),.15+.85*t);label('Bilangan gelombang',462,188,13);}}
  label(key==='hplc'?'Pemisahan dalam aliran':key==='uv'?(s===0?'Lintasan cahaya pada blanko':'Cahaya melewati sampel'):key==='dsc'?'Respons termal relatif':'Interaksi sampel di permukaan kristal',300,237);
}
