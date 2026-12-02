type Point3=[number,number,number];
export type LabZoneId='intake'|'prep'|'powder'|'physical'|'dissolution'|'analytical'|'review';
export type LabZone={id:LabZoneId;name:string;position:Point3;yaw:number;pitch:number;sign:[number,number];north:boolean};
export const analyticalBounds={minX:2,maxX:26,minZ:-14,maxZ:-4,height:3.96};
export const analyticalLayout={active:false};
export const labZones:LabZone[]=[
  {id:'intake',name:'Penerimaan sampel',position:[4.72,1.60,-7.37],yaw:-2.99,pitch:-.18,sign:[5.15,-4.32],north:true},
  {id:'prep',name:'Preparasi dan neraca',position:[11.18,1.60,-7.88],yaw:3.11,pitch:-.14,sign:[11.18,-4.32],north:true},
  {id:'powder',name:'Karakterisasi serbuk dan granul',position:[8.55,1.60,-9.60],yaw:0,pitch:-.135,sign:[8.55,-13.77],north:false},
  {id:'physical',name:'Uji fisik tablet dan kapsul',position:[16.18,1.60,-9.33],yaw:0,pitch:-.14,sign:[16.05,-13.77],north:false},
  {id:'dissolution',name:'Waktu hancur dan disolusi',position:[22.16,1.60,-9.68],yaw:-.07,pitch:-.13,sign:[22.30,-13.77],north:false},
  {id:'analytical',name:'Instrumentasi analitik',position:[23.12,1.60,-8.31],yaw:3.13,pitch:-.155,sign:[22.98,-4.32],north:true},
  {id:'review',name:'Interpretasi data dan LIMS',position:[16.65,1.60,-7.73],yaw:-3.09,pitch:-.13,sign:[16.83,-4.32],north:true},
];
export const labZone=(value:unknown)=>labZones.find(z=>z.id===value);
type Bench={id:string;x:number;z:number;w:number;d:number;side:'north'|'south';kind:'case'|'isolated'|'wet'|'desk'|'low'};
export const labBenches:Bench[]=[
  {id:'intake',x:5.08,z:-5.16,w:3.12,d:1.04,side:'north',kind:'case'},
  {id:'balance',x:10.1,z:-5.16,w:1.50,d:1.04,side:'north',kind:'isolated'},
  {id:'prep',x:12.69,z:-5.16,w:2.76,d:1.04,side:'north',kind:'case'},
  {id:'research-lims',x:16.95,z:-5.16,w:3.43,d:1.03,side:'north',kind:'desk'},
  {id:'chromatography',x:21.7,z:-5.16,w:2.96,d:1.32,side:'north',kind:'case'},
  {id:'optics',x:24.55,z:-5.16,w:1.91,d:1.04,side:'north',kind:'case'},
  {id:'flow',x:6.35,z:-12.84,w:1.87,d:1.10,side:'south',kind:'case'},
  {id:'tapping',x:8.55,z:-12.84,w:1.62,d:1.09,side:'south',kind:'isolated'},
  {id:'analytical-sieve',x:10.65,z:-12.84,w:1.68,d:1.12,side:'south',kind:'isolated'},
  {id:'tablet-ipc',x:14.50,z:-12.84,w:3.18,d:1.09,side:'south',kind:'case'},
  {id:'capsule-ipc',x:17.94,z:-12.84,w:2.90,d:1.09,side:'south',kind:'case'},
  {id:'basket-bath',x:20.98,z:-12.84,w:1.95,d:1.15,side:'south',kind:'wet'},
  {id:'dissolution',x:23.67,z:-12.84,w:2.92,d:1.34,side:'south',kind:'wet'},
];
export const labStorage={
  retain:{x:3.12,z:-5.02,w:.65,d:.78},
  consumables:{x:6.97,z:-5.0,w:.53,d:.70},
  cart:{x:3.08,z:-10.12,w:.57,d:.81},
  sink:{x:3.90,z:-12.81,w:1.43,d:.96},
  waste:{x:25.43,z:-8.95,w:.64,d:.80},
};
export const labScreens=[
  {x:8.67,z:-5.55,w:.09,d:2.44},{x:14.46,z:-5.55,w:.09,d:2.44},
  {x:19.64,z:-5.64,w:.09,d:2.62},{x:19.70,z:-12.61,w:.09,d:1.90},
];
export const labFixtures=[...labBenches,...Object.values(labStorage),...labScreens];
