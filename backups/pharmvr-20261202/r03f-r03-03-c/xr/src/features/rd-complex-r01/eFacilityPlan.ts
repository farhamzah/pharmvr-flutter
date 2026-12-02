export type EArea='stability'|'review';
export type EDesk='stability'|'transfer';
type Pose={position:[number,number,number];yaw:number;pitch:number};
export const eFootprints=[
 {id:'chamber',area:'stability',x:5.02,z:-22.53,w:.93,d:.92,h:1.41},
 {id:'monitor',area:'stability',x:7.15,z:-22.75,w:2.16,d:.87,h:.91},
 {id:'retain',area:'stability',x:9.46,z:-22.45,w:1.28,d:.70,h:1.85},
 {id:'pull',area:'stability',x:8.79,z:-17.21,w:2.46,d:1.05,h:.91},
 {id:'clean-cart',area:'stability',x:10.28,z:-19.65,w:.58,d:.74,h:.88},
 {id:'sender',area:'review',x:-3.62,z:-31.87,w:2.14,d:1.05,h:.76},
 {id:'receiver',area:'review',x:4.29,z:-30.87,w:2.30,d:1.07,h:.76},
] as const;
export const eView=(id:unknown,part?:unknown):Pose|undefined=>{
 if(id==='stability'){
  const b=eFootprints.find(f=>f.area==='stability'&&f.id===part);
  return b?{position:[b.x,1.55,b.z+1.73],yaw:0,pitch:b.id==='chamber'?-.19:-.13}:{position:[3.55,1.60,-15.96],yaw:-.48,pitch:-.09};
 }
 if(id==='transfer'){
  const b=eFootprints.find(f=>f.area==='review'&&f.id===part);
  return b?{position:[b.x,1.53,b.z+1.51],yaw:0,pitch:-.15}:{position:[3.44,1.60,-26.80],yaw:.49,pitch:-.06};
 }
};

