export type B07ZoneId='prep'|'wet'|'dry'|'tablet'|'capsule'|'coating'|'particle'|'sampling';
export type B07Zone={id:B07ZoneId;name:string;position:[number,number,number];yaw:number;pitch:number};
export const b07Zones:B07Zone[]=[
  {id:'prep',name:'Trial Preparation',position:[-5.85,1.60,-17.95],yaw:.30,pitch:-.15},
  {id:'wet',name:'Wet Granulation',position:[-10.15,1.62,-20.60],yaw:2.58,pitch:-.12},
  {id:'dry',name:'Dry Granulation',position:[-21.65,1.60,-23.10],yaw:1.12,pitch:-.12},
  {id:'tablet',name:'Final Blending & Tablet Development',position:[-25.80,1.60,-25.07],yaw:1.10,pitch:-.12},
  {id:'capsule',name:'Capsule Development',position:[-22.70,1.60,-16.75],yaw:.09,pitch:-.13},
  {id:'coating',name:'Film & Sugar Coating',position:[-17.55,1.60,-25.30],yaw:-.23,pitch:-.13},
  {id:'particle',name:'Particle Engineering & Microencapsulation',position:[-14.90,1.60,-23.00],yaw:.49,pitch:-.15},
  {id:'sampling',name:'Sampling, Cleaning & Documentation',position:[-17.48,1.60,-20.48],yaw:.10,pitch:-.23},
];
export type B07Box={x:number;z:number;w:number;d:number};
type Machine={id:string;name:string;zone:B07ZoneId;anchor:[number,number];extent:[number,number,number,number];height:number};
// Static hardware extents, rounded outwards to a centimetre. The 'press' model is a premix receiver, not a second press.
export const b07Hardware:Machine[]=[
  {id:'hsg',name:'HSG',zone:'wet',anchor:[-9,-16],extent:[-9.55,-8.3,-16.35,-15.65],height:1.24},
  {id:'fbd',name:'FBD',zone:'wet',anchor:[-14.2,-18.2],extent:[-14.68,-13.44,-18.58,-17.89],height:1.82},
  {id:'hw',name:'Hammer mill',zone:'dry',anchor:[-25.9,-22.45],extent:[-26.41,-25.39,-22.79,-22.11],height:1.42},
  {id:'cw',name:'Conical mill',zone:'wet',anchor:[-17.5,-16.7],extent:[-17.96,-17.04,-17.04,-16.36],height:1.46},
  {id:'as',name:'Analytical sieve shaker',zone:'sampling',anchor:[-29.2,-22.45],extent:[-29.66,-28.74,-22.83,-22.07],height:1.53},
  {id:'bt',name:'Roller compactor',zone:'dry',anchor:[-23.4,-25.9],extent:[-24,-22.8,-26.52,-25.28],height:1.46},
  {id:'press',name:'Penerima premiks kempa langsung',zone:'tablet',anchor:[-27,-25.2],extent:[-27.41,-26.59,-25.5,-24.9],height:1.09},
  {id:'lm',name:'Laboratory blender',zone:'tablet',anchor:[-28,-16.6],extent:[-28.47,-27.53,-16.94,-16.23],height:1.54},
  {id:'xl',name:'Tablet press',zone:'tablet',anchor:[-28,-27.1],extent:[-28.66,-27.34,-27.44,-26.73],height:1.93},
  {id:'sa',name:'Semi-automatic capsule filler',zone:'capsule',anchor:[-24,-18.8],extent:[-24.67,-23.32,-19.2,-18.32],height:1.62},
  {id:'aft',name:'Automatic capsule filler',zone:'capsule',anchor:[-21.8,-19.6],extent:[-22.24,-21.23,-20.02,-19.14],height:1.80},
  {id:'film',name:'Film coater',zone:'coating',anchor:[-18.65,-27.7],extent:[-19.58,-17.82,-28.15,-27.16],height:2.08},
  {id:'sugar',name:'Sugar coating pan',zone:'coating',anchor:[-15.8,-27.7],extent:[-16.24,-15.36,-28.02,-27.38],height:1.53},
  {id:'wurster',name:'Fluid-bed Wurster',zone:'particle',anchor:[-18.5,-24.35],extent:[-19.27,-17.85,-24.82,-23.99],height:2.12},
  {id:'spray',name:'Spray dryer',zone:'particle',anchor:[-13,-24.55],extent:[-13.96,-11.84,-25,-24.07],height:2.06},
];
export const b07Support={
  tooling:{x:-30.52,z:-25.76,w:.49,d:1.55},
  materialDock:{x:-7.97,z:-20.04,w:.60,d:.75},
  dirtyReturn:{x:-19.98,z:-14.65,w:.40,d:.59},
};
export const b07BenchBoxes:B07Box[]=[
  {x:-16,z:-24.16,w:1.52,d:.57},{x:-13.3,z:-28.15,w:1.55,d:.65},
  {x:-25.8,z:-18.7,w:1.4,d:.65},{x:-29.5,z:-19.05,w:.66,d:1.9},
];
export const b07FloorBoxes:B07Box[]=[
  ...b07Hardware.map(({extent:[x0,x1,z0,z1]})=>({x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0})),
  ...b07BenchBoxes,...Object.values(b07Support),
];
