import type {PlayerNavigationPolicy,PlayerNavigationXZ as Point} from '../../components/navigation/PlayerController';
export type Area='command'|'documents'|'deviation'|'change'|'validation'|'audit'|'batch'|'foyer'|'corridor';
export type Bounds={x0:number;x1:number;z0:number;z1:number};
export const rooms:{id:Area;name:string;short:string;bounds:Bounds;color:string;at:[number,number];yaw:number}[]=[
 {id:'command',name:'QA Command Center',short:'Command Center',bounds:{x0:-13.5,x1:3.5,z0:5.5,z1:13.5},color:'#28c5d1',at:[-4,10.6],yaw:0},
 {id:'documents',name:'Document Control & Training',short:'Document Control',bounds:{x0:6,x1:13.5,z0:-.5,z1:5.5},color:'#4eabd8',at:[9.6,3.8],yaw:0},
 {id:'deviation',name:'Deviation & CAPA',short:'Deviation / CAPA',bounds:{x0:-5,x1:3.5,z0:-.5,z1:5.5},color:'#e6ad67',at:[-.8,1.1],yaw:Math.PI},
 {id:'change',name:'Change Control & Risk Management',short:'Change Control / QRM',bounds:{x0:-13.5,x1:-5,z0:-.5,z1:5.5},color:'#9aa9dc',at:[-9.4,1.1],yaw:Math.PI},
 {id:'validation',name:'Validation & Qualification',short:'Validation',bounds:{x0:-13.5,x1:-4.5,z0:-12.5,z1:-3.5},color:'#81c5b7',at:[-9,-5.7],yaw:0},
 {id:'audit',name:'Audit & Supplier Quality',short:'Audit / Supplier',bounds:{x0:-4.5,x1:4.5,z0:-12.5,z1:-3.5},color:'#72b1c9',at:[0,-5.7],yaw:0},
 {id:'batch',name:'Batch Record Review',short:'Batch Review • Restricted',bounds:{x0:4.5,x1:13.5,z0:-12.5,z1:-3.5},color:'#d3b488',at:[9,-5.7],yaw:0},
 {id:'foyer',name:'Reception / Orientation',short:'Reception',bounds:{x0:6,x1:13.5,z0:5.5,z1:13.5},color:'#28c5d1',at:[9,11.4],yaw:0},
];
export type Door={id:string;label:string;x:number;z:number;vertical:boolean;width:number};
export const doors:Door[]=[
 {id:'entry',label:'Factory Lobby',x:9,z:13.5,vertical:false,width:2.4},
 {id:'command',label:'QA Command Center',x:3.5,z:9.5,vertical:true,width:2.1},
 {id:'documents',label:'Document Control',x:6,z:2.6,vertical:true,width:1.8},
 {id:'deviation',label:'Deviation / CAPA',x:-.8,z:-.5,vertical:false,width:1.8},
 {id:'change',label:'Change Control / QRM',x:-9,z:-.5,vertical:false,width:1.8},
 {id:'validation',label:'Validation / Qualification',x:-9,z:-3.5,vertical:false,width:1.8},
 {id:'audit',label:'Audit / Supplier Quality',x:0,z:-3.5,vertical:false,width:1.8},
 {id:'batch',label:'Batch Review • Training access',x:9,z:-3.5,vertical:false,width:1.8},
];
export type DoorFrame={progress:number;target:boolean;clear:number};
export const frames:Record<string,DoorFrame>=Object.fromEntries(doors.map(d=>[d.id,{progress:0,target:false,clear:0}]));
export const segments:{x:number;z:number;w:number;d:number;glass?:boolean}[]=[];
function wall(x0:number,z0:number,x1:number,z1:number,door?:string,glass=false){
 const v=x0===x1,d=doors.find(x=>x.id===door);
 if(d){const c=v?d.z:d.x,r=d.width/2; if(v){wall(x0,z0,x1,c-r,undefined,glass);wall(x0,c+r,x1,z1,undefined,glass);}else{wall(x0,z0,c-r,z1,undefined,glass);wall(c+r,z0,x1,z1,undefined,glass);}return;}
 segments.push({x:(x0+x1)/2,z:(z0+z1)/2,w:v?.16:Math.abs(x1-x0),d:v?Math.abs(z1-z0):.16,glass});
}
wall(-13.5,-12.5,13.5,-12.5);wall(-13.5,-12.5,-13.5,13.5);wall(13.5,-12.5,13.5,13.5);
wall(-13.5,13.5,13.5,13.5,'entry',true);
wall(-13.5,-3.5,-4.5,-3.5,'validation',true);wall(-4.5,-3.5,4.5,-3.5,'audit',true);wall(4.5,-3.5,13.5,-3.5,'batch',true);
wall(-4.5,-12.5,-4.5,-3.5);wall(4.5,-12.5,4.5,-3.5);
wall(-13.5,-.5,-5,-.5,'change',true);wall(-5,-.5,3.5,-.5,'deviation',true);
wall(-5,-.5,-5,5.5);wall(-13.5,5.5,3.5,5.5);
wall(3.5,-.5,3.5,5.5);wall(3.5,5.5,3.5,13.5,'command',true);
wall(6,-.5,13.5,-.5);wall(6,-.5,6,5.5,'documents',true);wall(6,5.5,13.5,5.5);
export const furniture:Bounds[]=[
 {x0:-7.8,x1:-3,z0:7.5,z1:9.8}, // twin console
 {x0:-12.9,x1:-10.6,z0:7,z1:11.5},
 ...rooms.filter(r=>!['command','foyer'].includes(r.id)).map(r=>({x0:(r.bounds.x0+r.bounds.x1)/2-1.5,x1:(r.bounds.x0+r.bounds.x1)/2+1.5,z0:(r.bounds.z0+r.bounds.z1)/2-.6,z1:(r.bounds.z0+r.bounds.z1)/2+.6})),
 {x0:8,x1:11.2,z0:6.1,z1:7.5},
];
export function areaAt(p:Point):Area{return rooms.find(r=>p.x>r.bounds.x0&&p.x<r.bounds.x1&&p.z>r.bounds.z0&&p.z<r.bounds.z1)?.id??'corridor';}
export function occupied(d:Door,p:Point){return d.vertical?Math.abs(p.x-d.x)<.85&&Math.abs(p.z-d.z)<d.width/2+.45:Math.abs(p.z-d.z)<.85&&Math.abs(p.x-d.x)<d.width/2+.45;}
export function tickDoor(f:DoorFrame,near:boolean,delta:number){
 const dt=Math.max(0,Math.min(delta,1));if(near&&f.progress>.05&&!f.target)f.target=true;
 if(near||f.progress<.99||!f.target)f.clear=0;else f.clear+=dt;
 if(f.clear>=4){f.target=false;f.clear=0;}
 f.progress=Math.max(0,Math.min(1,f.progress+(f.target?1:-1)*Math.min(dt,.08)*1.5));
}
export function blocked(p:Point,r=.25){
 if(p.x<-13.5+r||p.x>13.5-r||p.z<-12.5+r||p.z>13.5-r)return true;
 if(segments.some(s=>Math.abs(p.x-s.x)<s.w/2+r&&Math.abs(p.z-s.z)<s.d/2+r))return true;
 if(furniture.some(s=>p.x>s.x0-r&&p.x<s.x1+r&&p.z>s.z0-r&&p.z<s.z1+r))return true;
 return doors.some(d=>frames[d.id].progress<.87&&(d.vertical?Math.abs(p.x-d.x)<.12+r&&Math.abs(p.z-d.z)<d.width/2+r:Math.abs(p.z-d.z)<.12+r&&Math.abs(p.x-d.x)<d.width/2+r));
}
export function clearPath(from:Point,to:Point){const n=Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.06);for(let i=1;i<=n;i++)if(blocked({x:from.x+(to.x-from.x)*i/n,z:from.z+(to.z-from.z)*i/n}))return false;return !blocked(to);}
export function constrain(from:Point,to:Point){let p={...from};const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.06));if(n>500)return p;for(let i=0;i<n;i++){const x=p.x+(to.x-from.x)/n,z=p.z+(to.z-from.z)/n;if(!blocked({x,z:p.z}))p.x=x;if(!blocked({x:p.x,z}))p.z=z;}return p;}
export function navigationPolicy(frozen:()=>boolean):PlayerNavigationPolicy{return {initializeBeforePaint:true,constrainMove:(from,to)=>frozen()?from:constrain(from,to),canRelocate:(from,to)=>!frozen()&&Math.hypot(to.x-from.x,to.z-from.z)<14&&clearPath(from,to)};}
export const stops:[number,number][]=[[9,11.6],[4.7,9.5],[1,9.5],[4.7,5],[4.7,2.6],[7.7,2.6],[4.7,-2],[-.8,-2],[-9,-2],[-9,-5.4],[0,-5.4],[9,-2],[9,-5.4],[-.8,1.2],[-9,1.2]];
