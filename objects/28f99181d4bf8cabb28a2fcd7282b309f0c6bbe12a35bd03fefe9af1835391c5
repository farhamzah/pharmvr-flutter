import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {builder} from '../tablet-b03/equipment';
type Shop=ReturnType<typeof builder>;
type Nodes=Record<'frame'|'skin'|'v'|'f'|'o'|'p'|'a',T.Group>;

export function bentLine(shop:Shop,g:T.Group,points:number[][],radius:number,hose:boolean){
 const pts=points.map(p=>new T.Vector3(...p)),path=new T.CurvePath<T.Vector3>();let from=pts[0];
 for(let j=1;j<pts.length-1;j++){
  const at=pts[j],left=pts[j-1].clone().sub(at),right=pts[j+1].clone().sub(at);
  const d=Math.min(left.length()*.38,right.length()*.38,radius*(hose?7:2.0));
  const entry=at.clone().add(left.normalize().multiplyScalar(d)),exit=at.clone().add(right.normalize().multiplyScalar(d));
  path.add(new T.LineCurve3(from,entry));path.add(new T.QuadraticBezierCurve3(entry,at,exit));from=exit;
 }
 path.add(new T.LineCurve3(from,pts[pts.length-1]));
 // Sample each bend explicitly so short elbows retain their radius next to long risers.
 const vertices:T.Vector3[]=[];
 for(const segment of path.curves){const samples=segment.getPoints(segment instanceof T.LineCurve3?1:7);vertices.push(...(vertices.length?samples.slice(1):samples));}
 const curve=new T.CatmullRomCurve3(vertices,false,'centripetal');
 shop.add(new T.TubeGeometry(curve,Math.max(36,vertices.length*4),radius,12,false),0,0,0,hose?'rubber':'bright',g);
}

export function fittings(shop:Shop,n:Nodes,wet:boolean){
 const {add,box,cyl,ring,rod}=shop,{frame,skin,v,f,o,p,a}=n;
 const rounded=(g:T.Group,finish:'metal'|'base'|'dark',x:number,y:number,z:number,w:number,h:number,d:number,r:number)=>
  add(new RoundedBoxGeometry(w,h,d,1,r),x,y,z,finish,g);
 const face=(g:T.Group,finish:'dark'|'bright'|'display'|'base'|'metal'|'rubber',x:number,y:number,z:number,r:number,h:number)=>
  cyl(g,finish,x,y,z,r,r,h,Math.PI/2);
 const dial=(g:T.Group,x:number,y:number,z:number,r:number,port=false)=>{
  face(g,'metal',x,y,z,r*1.13,.028);face(g,'rubber',x,y,z+.016,r,.009);face(g,port?'display':'base',x,y,z+.022,r*.87,.006);
  if(port){
   for(let k=0;k<6;k++){const t=k*Math.PI/3;face(g,'bright',x+r*Math.cos(t),y+r*Math.sin(t),z+.025,r*.079,.008);}
   box(g,'bright',x-r*.18,y+r*.22,z+.027,r*.61,.004,.002,0,0,-.25);
  }else{
   for(let k=0;k<9;k++){const t=.24+(Math.PI*1.34)*k/8;box(g,'dark',x+.67*r*Math.cos(t),y+.67*r*Math.sin(t),z+.027,.002,.009,.002,0,0,t-Math.PI/2);}
   rod(g,'dark',[x,y,z+.030],[x-r*.44,y+r*.33,z+.030],.002);face(g,'dark',x,y,z+.032,.004,.004);
  }
 };
 const latch=(g:T.Group,x:number,y:number,z:number)=>{
  rounded(g,'metal',x,y,z,.039,.090,.025,.004);face(g,'dark',x,y+.026,z+.020,.012,.014);
  rod(g,'bright',[x,y+.025,z+.027],[x,y-.035,z+.044],.007);
 };
 if(wet){
  rounded(frame,'metal',.455,1.08,-.10,.362,1.84,.40,.027);
  rounded(frame,'base',.455,1.085,.105,.334,1.797,.018,.007);
  box(frame,'red',.455,1.48,.117,.334,.015,.006);
  for(const y of [.27,.315,.36,.405,.45,.495])box(frame,'dark',.455,y,.116,.238,.009,.009);
  latch(frame,.575,.92,.114);
  // Drop-out bowl on a horseshoe trolley with swivel forks and wheel hubs.
  for(const x of [-.225,.225]){
   rod(frame,'metal',[x,.155,-.225],[x,.155,.225],.021);
   rod(frame,'metal',[x,.16,-.12],[x,.67,-.12],.019);
   rod(frame,'bright',[x,.67,-.12],[x*.70,.692,.05],.013);
   for(const z of [-.204,.205]){
    cyl(frame,'metal',x,.128,z,.023,.023,.045);rounded(frame,'dark',x,.098,z,.043,.041,.051,.005);
    cyl(frame,'rubber',x,.063,z+.012,.047,.047,.026,0,Math.PI/2);
    cyl(frame,'bright',x,.063,z+.012,.017,.017,.030,0,Math.PI/2);
   }
  }
  rod(frame,'bright',[-.225,.155,-.212],[.225,.155,-.212],.022);
  dial(skin,-.066,1.16,.237,.074,true);dial(skin,.107,1.48,.265,.029,true);
  for(const [y,r] of [[.93,.218],[1.303,.295],[1.712,.295]]){
   ring(v,'rubber',0,y-.011,0,r,.005);for(const sign of [-1,1])latch(v,sign*r*.91,y, r*.43);
  }
  dial(a,.111,1.58,-.252,.044);dial(a,-.055,1.58,-.252,.044);
  bentLine(shop,a,[[.17,1.17,.18],[.26,1.19,.23],[.28,1.33,.19],[.29,1.37,-.05]],.007,false);
  face(o,'dark',.254,.786,.176,.027,.020);
  box(o,'red',.26,.808,.191,.063,.009,.011,0,0,-.35);
 }else{
  // A drum carrier, two rear uprights and an enclosed controls pedestal leave the product path accessible.
  for(const x of [-.56,.16]){rounded(frame,'metal',x,.75,-.25,.069,1.26,.14,.013);rounded(frame,'dark',x,.12,-.24,.19,.08,.34,.012);}
  for(const x of [-.53,.12])for(const z of [-.31,.22])cyl(frame,'rubber',x,.060,z,.055,.059,.048);
  rounded(frame,'base',.96,1.05,-.205,.39,.97,.31,.025);rounded(frame,'base',.96,1.05,-.039,.363,.935,.019,.007);
  for(const x of [.82,1.10]){rod(frame,'metal',[x,.14,-.22],[x,.55,-.22],.019);cyl(frame,'rubber',x,.12,-.22,.039,.043,.017);}
  for(const y of [.68,.707,.734,.761])box(frame,'dark',.959,y,-.027,.235,.009,.009);
  latch(frame,1.105,.99,-.019);
  dial(skin,-.20,1.508,.421,.081,true);
  for(const x of [-.425,.025])for(const y of [1.245,1.715])latch(skin,x,y,.354);
  for(const s of [-1,1]){
   const x=-.20+s*.388;
   rod(skin,'bright',[x,1.20,.14],[x,1.70,.14],.011);face(skin,'dark',x,1.71,.14,.019,.037);
  }
  for(const [y,r] of [[1.19,.422],[1.80,.421]])ring(skin,'rubber',-.20,y-.012,0,r,.006);
  dial(a,-.765,1.40,-.149,.049);
  for(const sign of [-1,1])rod(o,'metal',[.65+sign*.12,.10,-.08],[.65+sign*.12,.80,-.08],.014);
  rod(o,'bright',[.52,.14,-.08],[.78,.14,-.08],.017);
  cyl(o,'bright',.65,.61,0,.075,.025,.067);cyl(o,'dark',.65,.558,0,.028,.028,.04);
  box(o,'red',.695,.563,.006,.086,.009,.014);
 }
 const px=wet?.38:.99;
 rounded(p,'dark',px,1.38,.165,.308,.25,.046,.014);
 // Static instrument face, drawn in geometry so it survives GLB export.
 box(p,'display',px,1.39,.190,.268,.182,.004);
 for(let j=0;j<3;j++){const x=px-.089+j*.088;box(p,'metal',x,1.395,.194,.034,.047,.003);cyl(p,'base',x,1.368,.194,.017,.004,.014);box(p,'light',x,1.435,.194,.044,.004,.003);}
 box(p,'bright',px,1.335,.194,.19,.003,.002);
 cyl(p,'base',px+.10,1.248,.191,.022,.022,.012,Math.PI/2);cyl(p,'red',px+.10,1.248,.203,.014,.014,.019,Math.PI/2);
 const fx=wet?-.61:-.80,fz=wet?.17:.29;
 dial(f,fx+.10,.583,fz+.158,.029,true);
 for(const s of [-1,1])latch(f,fx+s*.093,.854,fz+.054);
}
