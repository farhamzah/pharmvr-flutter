import * as T from 'three';
import {builder} from '../tablet-b03/equipment';
import type {Method,Run} from './study';
import {totals} from './study';
export const sites={film:[-18.65,-27.7],sugar:[-15.8,-27.7]} as const;
export const names={film:'Bohle BFC 5',sugar:'Shakti SLC 8″'};
export const parts={film:{drum:'Drum perforasi dan baffle',gun:'Lengan nozzle dan atomisasi',feed:'Tangki, agitator dan pompa',air:'Inlet, exhaust dan sensor bed',control:'HMI dan interlock',out:'Port pengeluaran dan sampling'},sugar:{drum:'Pan terbuka dan penggerak',gun:'Sendok takar dan penambahan fase',feed:'Wadah sirup dan pemoles',air:'Pipa pengeringan dan ekstraksi',control:'Panel penggerak pan',out:'Baki sampling dan pengeluaran'}};
export type Part=keyof typeof parts.film;
const ss=new T.MeshStandardMaterial({color:0xafbec3,metalness:.78,roughness:.29,side:T.DoubleSide});
const powder=new T.MeshStandardMaterial({color:0xf0e2bd,roughness:.73});
const sight=new T.MeshStandardMaterial({color:0x8bb9bf,transparent:true,opacity:.24,depthWrite:false,roughness:.17,side:T.DoubleSide});
function lathe(parent:T.Group,points:number[][]){
 const mesh=new T.Mesh(new T.LatheGeometry(points.map(([rad,z])=>new T.Vector2(rad,z)),64),ss);mesh.rotation.x=Math.PI/2;parent.add(mesh);return mesh;
}
export function buildMachine(method:Method){
 const b=builder(),{root,group,box,cyl,rod,screen}=b;root.name=names[method];
 const frame=group('frame'),drum=group('drum'),guard=group('guard'),gun=group('gun'),feed=group('feed'),air=group('air'),control=group('control'),out=group('out');
 const film=method==='film',R=film?.30:.102;
 for(const x of [-.37,.37])for(const z of [-.27,.27]){cyl(frame,'dark',x,.063,z,.047,.047,.08);box(frame,'metal',x,.125,z,.035,.09,.035);}
 if(film){
  box(frame,'dark',0,.68,-.16,.89,1.12,.57);box(frame,'metal',-.428,.99,-.02,.056,1.67,.83);
  box(frame,'metal',.428,.99,-.02,.056,1.67,.83);box(frame,'dark',0,1.78,-.03,.86,.085,.77);
  box(frame,'dark',0,.54,.226,.82,.76,.08);box(frame,'base',0,1.32,-.29,.79,.86,.056);
  drum.position.set(0,1.25,.08);lathe(drum,[[.04,-.32],[.29,-.27],[R,-.20],[R,.17],[.27,.22],[.216,.224]]);
  // Batched small dark recesses depict the perforated liner inside a rotating drum.
  for(let row=0;row<6;row++)for(let n=0;n<32;n++){const a=(n+row*.5)*Math.PI/16;box(drum,'dark',.289*Math.cos(a),.289*Math.sin(a),-.16+.054*row,.015,.014,.015);}
  for(let i=0;i<4;i++){const a=i*Math.PI/2;rod(drum,'bright',[.242*Math.cos(a),.242*Math.sin(a),-.18],[.22*Math.cos(a+.42),.22*Math.sin(a+.42),.17],.018);}
  box(guard,'dark',0,1.705,.32,.82,.115,.045);for(const x of [-.366,.366])box(guard,'dark',x,1.33,.32,.08,.69,.045);
  const window=new T.Mesh(new T.CircleGeometry(.309,48),sight);window.position.set(0,1.27,.345);guard.add(window);
  box(guard,'dark',-.35,1.20,.383,.031,.17,.035);
  rod(gun,'bright',[.32,1.62,.22],[.04,1.46,.04],.018);for(const x of [-.085,.04]){cyl(gun,'metal',x,1.444,.035,.022,.016,.062);cyl(gun,'dark',x,1.403,.035,.012,.008,.024);}
  rod(air,'metal',[-.39,1.63,-.26],[-.65,1.63,-.26],.065);rod(air,'metal',[-.65,1.63,-.26],[-.65,2.08,-.26],.065);
  rod(air,'bright',[-.38,1.37,.15],[-.14,1.14,.1],.008);
  rod(control,'metal',[.40,1.43,-.19],[.62,1.59,.16],.035);screen(control,.65,1.61,.18,.36);
  cyl(feed,'metal',-.78,.71,.07,.14,.12,.31);cyl(feed,'bright',-.78,.871,.07,.147,.147,.014);
  box(feed,'dark',-.78,1.03,.07,.086,.12,.09);rod(feed,'bright',[-.78,.99,.07],[-.78,.65,.07],.009);
  box(feed,'base',-.65,.57,.20,.17,.11,.15);cyl(feed,'dark',-.65,.59,.286,.038,.038,.028,Math.PI/2);
  rod(feed,'rubber',[-.72,.60,.12],[-.65,.59,.28],.012);rod(feed,'rubber',[-.65,.59,.28],[-.55,1.55,.20],.008);
  rod(feed,'rubber',[-.55,1.55,.20],[.04,1.47,.04],.008);
  for(const x of [-.87,-.69])rod(feed,'metal',[x,.13,.07],[x,.58,.07],.016);
 }else{
  box(frame,'base',0,.56,0,.83,.84,.54);box(frame,'metal',0,.99,0,.88,.04,.57);
  for(const x of [-.27,.27]){box(frame,'bright',x,.48,.275,.21,.12,.008);for(let i=0;i<5;i++)box(frame,'dark',x,.44+i*.016,.282,.17,.004,.004);}
  box(frame,'metal',-.13,1.17,-.15,.25,.32,.19);cyl(frame,'dark',-.13,1.21,-.025,.053,.053,.14,Math.PI/2);
  drum.position.set(-.13,1.24,.045);drum.rotation.x=-.38;lathe(drum,[[.012,-.08],[.065,-.065],[.097,-.025],[R,.025],[.092,.067],[.070,.088],[.068,.087]]);
  box(control,'base',.28,1.19,0,.24,.36,.12,-.12);box(control,'display',.28,1.28,.083,.15,.055,.008);
  for(let i=0;i<6;i++)cyl(control,i===4?'red':i%2?'dark':'light',.237+i%2*.075,1.217-Math.floor(i/2)*.052,.073,.013,.013,.013,Math.PI/2);
  rod(air,'bright',[-.35,1.01,-.16],[-.35,1.51,-.16],.022);rod(air,'bright',[-.35,1.51,-.16],[-.13,1.51,-.04],.022);rod(air,'bright',[-.13,1.51,-.04],[-.13,1.37,.056],.022);
  cyl(feed,'bright',-.31,1.054,.205,.043,.038,.09);rod(gun,'metal',[-.26,1.04,.20],[-.16,1.17,.22],.006);cyl(gun,'metal',-.16,1.17,.22,.023,.014,.014);
 }
 box(out,'bright',film?.10:.16,film?.78:1.02,film?.42:.20,film?.29:.16,.024,film?.23:.12);
 b.finish();
 const beads=new T.InstancedMesh(new T.SphereGeometry(1,10,7),powder.clone(),film?50:25);
 beads.name='Inti dan lapisan';root.add(beads);beads.frustumCulled=false;
 const spray=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0x77cad7,size:.009,transparent:true,opacity:.65}));
 const points=Float32Array.from({length:108},(_,i)=>{const n=Math.floor(i/3),v=(n%9)/9,a=n*2.399;return i%3===0?.025+Math.cos(a)*v*.11:i%3===1?1.39-v*.23:.07+Math.sin(a)*v*.06;});spray.geometry.setAttribute('position',new T.BufferAttribute(points,3));root.add(spray);
 return {root,drum,guard,beads,spray,method};
}
const proxy=new T.Object3D(),color=new T.Color();
export function pose(m:ReturnType<typeof buildMachine>,t:number,r:Run|undefined,cut:boolean){
 const film=m.method==='film',angle=t*.9,rad=film?.21:.073;
 m.guard.visible=!cut;m.drum.rotation.z=angle;m.spray.visible=film&&r?.phase==='wet';
 const applied=r?.history.filter(h=>h.deposited>0).length??0;
 const palette=film?[0xe8d6a6,0xe3ae7f,0xc37961]:[0xe9d6ae,0xe7d5b2,0xece0ce,0xf2e8d7,0xb27495,0x994c78];
 color.setHex(palette[Math.min(applied,palette.length-1)]);const mat=m.beads.material as T.MeshStandardMaterial;mat.color.copy(color);
 mat.roughness=!film&&applied===5?.18:applied===3?.42:.74;
 const weight=r?totals(r).weightGain:0,scale=Math.cbrt(1+weight/100),tab=(film?.023:.009)*scale;
 for(let i=0;i<m.beads.count;i++){const a=i*2.399+angle*.8,ri=Math.sqrt((i+.5)/m.beads.count)*rad;
  proxy.position.set((film?0:-.13)+ri*Math.cos(a),(film?1.15:1.22)+ri*Math.sin(a)*.33,(film?.19:.12)+ri*Math.sin(a)*.36);
  proxy.rotation.set(.4,a*.65,a*.3);proxy.scale.set(tab,tab*(film?.43:Math.min(.78,.43+applied*.075)),tab*.82);
  proxy.updateMatrix();m.beads.setMatrixAt(i,proxy.matrix);}
 m.beads.instanceMatrix.needsUpdate=true;
}
export function bench(){const b=builder(),g=b.group('Preparasi dan IPC');for(const x of [-.64,.64])for(const z of [-.25,.25])b.box(g,'metal',x,.45,z,.04,.88,.04);
 b.box(g,'bright',0,.91,0,1.5,.055,.64);b.box(g,'base',.48,.54,0,.44,.68,.55);
 for(let i=0;i<4;i++){b.box(g,'dark',.48,.31+i*.13,.28,.27,.012,.013);b.cyl(g,'glass',.03+i*.083,1.002,.12,.034,.034,.12);b.cyl(g,'bright',.03+i*.083,1.066,.12,.036,.036,.01);}
 b.box(g,'base',-.43,.966,.08,.3,.05,.22);b.cyl(g,'bright',-.43,1.004,.08,.084,.084,.013);b.box(g,'display',-.42,.96,.20,.08,.016,.005);
 b.cyl(g,'metal',-.04,1.03,-.12,.07,.065,.18);b.rod(g,'bright',[-.14,.95,-.17],[-.14,1.36,-.17],.012);b.box(g,'dark',-.05,1.35,-.14,.17,.048,.06);b.rod(g,'bright',[-.04,1.35,-.12],[-.04,1.01,-.12],.007);b.finish();return b.root;}

