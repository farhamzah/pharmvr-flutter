export type DevId='design'|'preform'|'formula'|'review';
export type DevStation='design'|'risk'|'doe'|'preform'|'dsc'|'ftir'|'powder'|'mould'|'review';
export type DevArea='design'|'pre'|'formulation'|'review';
export type DevSurface={id:string;room:DevId;x:number;z:number;w:number;d:number;h:number;kind:'wet'|'desk'|'island'|'cabinet';facing?:number};
export type DevZone={id:DevId;area:DevArea;name:string;number:string;position:[number,number,number];yaw:number;pitch:number;bounds:[number,number,number,number]};
export const devZones:DevZone[]=[
 {id:'design',area:'design',name:'Formulation Design & QbD',number:'01',position:[-3.60,1.60,3.85],yaw:.52,pitch:-.085,bounds:[-11,-2,-4,6]},
 {id:'preform',area:'pre',name:'Preformulation & Characterization',number:'02',position:[3.55,1.60,3.95],yaw:-.54,pitch:-.085,bounds:[2,11,-4,6]},
 {id:'formula',area:'formulation',name:'Formulation Laboratory',number:'03',position:[-3.60,1.60,-6.05],yaw:.52,pitch:-.105,bounds:[-11,-2,-14,-4]},
 {id:'review',area:'review',name:'Development Review & Tech Transfer',number:'07',position:[3.44,1.60,-26.80],yaw:.49,pitch:-.06,bounds:[-11,11,-34,-25]},
];
export const devZone=(id:unknown)=>devZones.find(z=>z.id===id);
export const devArea=(area:unknown)=>devZones.find(z=>z.area===area);
export const devSurfaces:DevSurface[]=[
 {id:'formulator',room:'design',x:-6.55,z:-2.96,w:6.58,d:1.06,h:.76,kind:'desk'},
 {id:'project-table',room:'design',x:-7.70,z:1.14,w:2.56,d:1.28,h:.76,kind:'island'},
 {id:'source-library',room:'design',x:-10.42,z:2.24,w:.70,d:2.78,h:1.48,kind:'cabinet',facing:Math.PI/2},
 {id:'characterization',room:'preform',x:6.63,z:-2.96,w:7.18,d:1.16,h:.93,kind:'wet'},
 {id:'intake',room:'preform',x:8.66,z:.89,w:2.33,d:1.04,h:.93,kind:'wet'},
 {id:'archive',room:'preform',x:10.43,z:3.32,w:.67,d:2.80,h:1.49,kind:'cabinet',facing:-Math.PI/2},
 {id:'dispensing',room:'formula',x:-8.52,z:-12.96,w:3.76,d:1.16,h:.93,kind:'wet'},
 {id:'casting',room:'formula',x:-4.47,z:-12.96,w:3.62,d:1.16,h:.93,kind:'wet'},
 {id:'dose-table',room:'formula',x:-8.35,z:-9.65,w:2.55,d:1.14,h:.93,kind:'island'},
 {id:'clean-stock',room:'formula',x:-10.43,z:-6.86,w:.70,d:2.36,h:1.36,kind:'cabinet',facing:Math.PI/2},
 {id:'review-table',room:'review',x:.22,z:-30.31,w:4.12,d:1.37,h:.76,kind:'desk'},
 {id:'review-archive',room:'review',x:4.65,z:-33.31,w:2.7,d:.69,h:1.14,kind:'cabinet'},
];
export type DevInstrument={id:string;room:DevId;station:DevStation;name:string;x:number;z:number;y:number;turn?:number};
export const devInstruments:DevInstrument[]=[
 {id:'brief',room:'design',station:'design',name:'Proyek, formula berversi dan ELN',x:-8.64,z:-2.98,y:.76},
 {id:'risk',room:'design',station:'risk',name:'Matriks risiko pengembangan',x:-6.64,z:-2.99,y:.76},
 {id:'doe',room:'design',station:'doe',name:'Desain dan bandingkan eksperimen',x:-4.46,z:-2.98,y:.76},
 {id:'identity',room:'preform',station:'preform',name:'Penerimaan dan pembanding',x:8.55,z:.87,y:.93},
 {id:'dsc',room:'preform',station:'dsc',name:'DSC, pan sampel dan referensi',x:5.06,z:-2.92,y:.93},
 {id:'ftir',room:'preform',station:'ftir',name:'ATR-FTIR, kristal dan lengan tekan',x:7.38,z:-2.92,y:.93},
 {id:'compatibility',room:'preform',station:'preform',name:'Pembanding API, eksipien dan kemasan',x:9.15,z:-2.98,y:.93},
 {id:'balance',room:'formula',station:'powder',name:'Neraca dan ruang timbang',x:-9.15,z:-12.92,y:.93},
 {id:'mixer',room:'formula',station:'powder',name:'Pencampur padatan skala meja',x:-7.72,z:-12.96,y:.93},
 {id:'dose',room:'formula',station:'powder',name:'Pembagian pulvis dan pulveres',x:-8.43,z:-9.67,y:.93},
 {id:'bath',room:'formula',station:'mould',name:'Peleburan dan pencampuran basis',x:-5.53,z:-12.95,y:.93},
 {id:'mould',room:'formula',station:'mould',name:'Cetakan torpedo suppositoria · 10 rongga',x:-4.58,z:-12.73,y:.93},
 {id:'ovula',room:'formula',station:'mould',name:'Cetakan oval ovula · 10 rongga',x:-3.98,z:-12.77,y:.93},
 {id:'chiller',room:'formula',station:'mould',name:'Mini chiller dan rak pendingin',x:-3.32,z:-12.99,y:.93},
 {id:'review',room:'review',station:'review',name:'Panel review rancangan dan hasil',x:.2,z:-30.30,y:.76},
];
export const devSeats=[
 {room:'design',x:-7.88,z:2.16,side:1},{room:'design',x:-7.60,z:.10,side:-1},
 {room:'design',x:-4.46,z:-1.88,side:1},{room:'design',x:-8.63,z:-1.88,side:1},
 {room:'review',x:-.96,z:-29.14,side:1},{room:'review',x:1.35,z:-29.14,side:1},
 {room:'review',x:-.96,z:-31.49,side:-1},{room:'review',x:1.35,z:-31.49,side:-1},
];
export const devFixtures=[...devSurfaces,...devSeats.map(s=>({...s,w:.44,d:.46}))];
export function devView(id:unknown,part:unknown){
 const zone=devZone(id),item=devInstruments.find(i=>i.id===part&&i.room===zone?.id);
 if(!zone||!item)return zone;
 const close={...zone,position:[item.x,1.55,item.z+1.18] as [number,number,number],yaw:0,pitch:-.25};
 if(item.room==='design'||item.room==='review'){close.position[0]+=.56;close.position[2]+=.34;close.yaw=.34;close.pitch=-.11;}
 return close;
}

