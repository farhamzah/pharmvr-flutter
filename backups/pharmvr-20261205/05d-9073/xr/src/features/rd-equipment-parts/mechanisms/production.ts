import {paint as c,tau,type Drawing} from './drawing';

export function blender(d:Drawing,key:string,s:number,t:number){
  const {ctx,shape,box,oval,stroke,label,arrow}=d;
  const theta=s===1?t*tau:s===2?Math.PI:0;
  stroke([[125,218],[170,218],[206,143]],c.line,9);stroke([[394,143],[429,218],[472,218]],c.line,9);
  ctx.save();ctx.translate(303,133);ctx.rotate(theta);
  if(key==='mixer')shape([[-95,-70],[-63,-88],[0,-25],[64,-88],[96,-69],[22,36],[-20,36]]);
  else if(key==='drum')box(-90,-65,180,130,c.shell,36);
  else shape([[-86,-68],[86,-68],[86,30],[26,71],[-22,71],[-86,30]]);
  const v=key==='mixer';
  for(let i=0;i<32;i++){const x=v?(i%2?1:-1)*(6+(i*11%35)):(i*17%113)-56;
    const y=v?15-Math.abs(x)+(i*3%11):12+(i*13%23);
    const a=s===1?theta*.5:0;oval(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),4,4,i%3===0?c.accent:c.powder);}
  ctx.restore();
  if(s===0){arrow(302,13,302,44);label('Muatan',397,37);}
  if(s===1){arrow(165,94,191,65);label('Putaran',113,96);}
  if(s===2){for(let i=0;i<9;i++)oval(304+i%3*4,210+((t+i/9)%1)*31,3,3);d.vessel(262,231,80,20,.12);}
}
export function capsules(d:Drawing,key:string,s:number,t:number){
  const {ctx,box,stroke,oval,label,arrow}=d;
  const x=302;stroke([[94,203],[508,203]],c.line,7);
  for(let i=0;i<5;i++)oval(156+i*73,204,13,5,c.line);
  const lift=s===0?35*t:s===1?35:35*(1-t);
  box(x-24,138,48,63,'#f9e7c8',18);box(x-28,118-lift,56,35,c.signal,15);
  if(s===0)arrow(370,143,370,99);
  if(s===1){d.shape([[112,47],[199,47],[168,96],[148,96]]);stroke([[158,96],[158,112],[279,112]],c.line,3);
    for(let i=0;i<13;i++)oval(278+((t+i/13)%1)*32,114+Math.pow((t+i/13)%1,2)*55,3,3);
    if(key==='aft'){box(333,62,32,18);stroke([[347,80],[347,99+12*Math.sin(t*tau)]],c.ink,5);}}
  if(s===2){arrow(365,92,365,128);arrow(364,174,447,174);}
  ctx.textAlign='center';label(key==='aft'?'Turret pengindeks':'Cincin kapsul',x,236);
}
export function coating(d:Drawing,key:string,s:number,t:number){
  const {ctx,oval,stroke,box,arrow,label}=d;
  oval(301,139,105,86,c.shell,c.ink);oval(301,139,91,72,'#f8fbf8',c.line);
  ctx.save();ctx.translate(301,139);ctx.rotate(t*tau);stroke([[0,-70],[0,-52]],c.line,7);ctx.restore();
  for(let i=0;i<16;i++){const a=.15+(i/16)*2.75+.08*Math.sin(t*tau+i);const x=301+Math.cos(a)*(58+i%3*7),y=145+Math.sin(a)*(29+i%4*6);oval(x,y,10,6,s===2?c.light:'#ead5b4',s>0?c.powder:'');}
  if(s===1){if(key==='sugar'){oval(159,57,26,10,c.light,c.ink);stroke([[135,56],[97,34]],c.line,5);}
    else {box(118,42,63,20);d.shape([[180,47],[205,53],[180,57]],c.line);}
    for(let i=0;i<22;i++){const f=(t+i/22)%1;oval(193+f*(76+i%5*9),58+f*(87+i%6*4),key==='sugar'?4:2.4,key==='sugar'?5:2.4,c.water);}
  }else if(s===2){for(let i=0;i<3;i++)arrow(470,80+i*24,396,106+i*17,c.water);}
  label(s===0?'Inti tablet':s===1?(key==='film'?'Semprotan suspensi':'Penambahan sirop'):'Aliran udara',302,242);
}
export function particleColumn(d:Drawing,key:string,s:number,t:number){
  const {shape,box,oval,stroke,arrow,label}=d;const wur=key==='wurster';
  shape([[196,62],[390,62],[377,157],[334,202],[246,202],[208,160]]);
  if(wur){stroke([[263,103],[263,177]],c.ink,5);stroke([[320,103],[320,177]],c.ink,5);
    for(let i=0;i<26;i++){const f=(t+i/26)%1;const x=290+Math.sin(f*tau)*(f>.5?61:17),y=177-91*(.5-.5*Math.cos(f*tau));oval(x,y,4,4,i%4?c.powder:c.light);}
    arrow(291,211,291,172,c.water);if(s>0)for(let i=0;i<12;i++){const f=(t+i/12)%1;oval(291+(i%5-2)*8*f,178-f*50,2,2,c.water);}
  }else{box(272,37,39,27);for(let i=0;i<28;i++){const f=(i/28+t)%1;oval(291+(i%7-3)*18*f,68+f*113,2+f*2,3,f<.45?c.water:c.powder);}
    stroke([[377,114],[432,114],[432,127]],c.line,7);shape([[416,123],[465,123],[458,149],[442,175],[426,149]]);
    d.vessel(421,186,40,29,.2);if(s===2){for(let i=0;i<6;i++)oval(440+i%2*3,176+((t+i/6)%1)*24,2,2);}}
  label(wur?['Udara dari bawah','Semprotan bawah','Sirkulasi partikel'][s]:['Umpan cair','Droplet dan pengeringan','Pemisahan siklon'][s],300,241);
}
export function bathOrMould(d:Drawing,key:string,s:number,t:number){
  const {ctx,box,oval,stroke,arrow,label}=d;
  if(key==='bath'){d.vessel(199,74,203,116,.57);box(184,197,233,18,'#d7aaa0');
    stroke([[301,42],[301,150]],c.line,5);stroke([[301-37*Math.cos(t*tau),150],[301+37*Math.cos(t*tau),150]],c.signal,6);
    if(s===0)for(let i=0;i<3;i++)arrow(245+i*56,187,245+i*56,156,'#b25c44');if(s===2){arrow(419,152,459,164);d.vessel(463,155,43,45,.35);}
  }else{const gap=s===0?(1-t)*18:s===2?t*25:0;box(139-gap,91,160,97);box(301+gap,91,160,97);
    for(let i=0;i<4;i++){let x=181+i*78;ctx.beginPath();if(key==='ovula')ctx.ellipse(x,138,16,28,0,0,tau);
      else{ctx.moveTo(x-14,125);ctx.quadraticCurveTo(x-14,105,x,105);ctx.quadraticCurveTo(x+15,105,x+15,125);ctx.lineTo(x+11,147);ctx.quadraticCurveTo(x+5,160,x,169);ctx.quadraticCurveTo(x-15,151,x-14,125);}
      ctx.fillStyle=s===0?c.paper:s===1&&t<(i+1)/5?c.paper:c.light;ctx.fill();ctx.strokeStyle=c.ink;ctx.lineWidth=2;ctx.stroke();}
    if(s===1)arrow(168+Math.floor(t*4)*78,45,168+Math.floor(t*4)*78,85);}
  label(key==='bath'?['Pemanasan basis','Pengadukan','Transfer basis'][s]:key==='ovula'?'Rongga ovoid':'Rongga torpedo',300,239);
}
