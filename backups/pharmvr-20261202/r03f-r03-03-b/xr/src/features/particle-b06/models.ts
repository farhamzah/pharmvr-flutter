import * as T from 'three';
import {bentLine,fittings} from './fabrication';
import {builder} from '../tablet-b03/equipment';
import {names,type Method} from './study';
export const sites={wurster:[-18.5,-24.35],spray:[-13.0,-24.55],desk:[-16.0,-24.16]} as const;
export const labels={
 wurster:{vessel:'Product bowl dan ruang ekspansi',inside:'Partition dan distributor udara',nozzle:'Nozzle bawah',feed:'Reservoir, pompa dan selang',air:'Blower, filter dan sensor',panel:'HMI dan interlock',out:'Port sampling dan wadah'},
 spray:{vessel:'Drying chamber',inside:'Cyclone separator',nozzle:'Nozzle dua fluida searah',feed:'Umpan, agitator dan pompa',air:'Pemanas udara dan filter akhir',panel:'HMI dan sensor',out:'Kolektor serbuk'}
};
export type Part=keyof typeof labels.wurster;
export function machine(m:Method){
 const shop=builder();
 const {root,group,box,cyl,rod,ring,finish}=shop;root.name=names[m];
 const frame=group('frame'),v=group('vessel'),skin=group('shell',v),i=group('inside'),n=group('nozzle'),f=group('feed'),a=group('air'),p=group('panel'),o=group('out');
 const wet=m==='wurster',cx=wet?0:-.20;
 const steel=(g:T.Group,x:number,y:number,z:number,top:number,bot:number,h:number)=>cyl(g,'metal',x,y,z,top,bot,h,0,0,true);
 function pipe(g:T.Group,pts:number[][],rad:number,soft=false){bentLine(shop,g,pts,rad,soft);}
 function flange(g:T.Group,x:number,y:number,z:number,rad:number){ring(g,'bright',x,y,z,rad,.009);box(g,'dark',x+rad,y,z,.033,.037,.050);}
 if(wet){
  for(const x of [-.52,.53])for(const z of [-.42,-.16]){
   rod(frame,'metal',[x,.11,z],[x,.18,z],.021);cyl(frame,'rubber',x,.063,z,.045,.045,.03,0,Math.PI/2);
  }
  box(frame,'metal',.005,.158,-.30,1.13,.068,.28);
 }
 if(wet){
  box(frame,'base',.07,1.09,-.37,1.15,1.89,.16);


  box(frame,'metal',-.034,1.03,-.15,.64,.037,.33);
  steel(skin,0,.77,0,.216,.108,.31);steel(skin,0,1.115,0,.295,.216,.38);steel(skin,0,1.51,0,.296,.296,.41);
  cyl(skin,'base',0,1.745,0,.11,.296,.10);for(const [y,r] of [[.616,.108],[.927,.218],[1.305,.296],[1.715,.296]])flange(v,0,y,0,r);
  cyl(i,'dark',0,.72,0,.158,.158,.016);
  for(let j=0;j<22;j++){const angle=j*Math.PI*2/22;cyl(i,'bright',.118*Math.cos(angle),.731,.118*Math.sin(angle),.009,.009,.006);}
  cyl(i,'glass',0,.978,0,.103,.103,.38,0,0,true);flange(i,0,1.17,0,.105);
  cyl(n,'dark',0,.70,0,.017,.028,.15);cyl(n,'bright',0,.792,0,.007,.018,.046);
  for(const x of [-.15,0,.15]){cyl(a,'base',x,1.57,-.09,.048,.048,.24);for(let k=0;k<7;k++)ring(a,'bright',x,1.48+k*.031,-.09,.05);}
  cyl(a,'dark',-.39,.37,-.04,.118,.118,.18,Math.PI/2);pipe(a,[[-.39,.37,-.04],[-.22,.38,-.04],[0,.49,0],[0,.61,0]],.059);
  pipe(a,[[0,1.79,0],[0,1.95,0],[-.36,1.95,-.18],[-.36,2.12,-.18]],.055);
  pipe(o,[[.15,.82,.1],[.22,.79,.16],[.25,.72,.16]],.018);cyl(o,'glass',.25,.67,.16,.035,.035,.09);
 }else{
  // Sheet-metal lower guard, open at the front so the chamber outlet is visible.
  shop.add(new T.CylinderGeometry(.445,.448,.49,40,1,true,.91,Math.PI*2-1.82),cx,.349,0,'metal',frame);
  for(const sign of [-1,1])box(frame,'base',cx+sign*.40,1.21,-.18,.07,1.56,.22);

  for(const x of [-.49,.10])for(const y of [1.31,1.68])box(skin,'bright',x,y,.289,.055,.085,.04);
  steel(skin,cx,1.49,0,.42,.42,.62);steel(skin,cx,.92,0,.42,.075,.53);cyl(skin,'base',cx,1.845,0,.22,.42,.09);
  for(const [y,r] of [[.655,.077],[1.185,.42],[1.8,.42]])flange(v,cx,y,0,r);
  cyl(n,'bright',cx,1.85,0,.027,.021,.32);cyl(n,'dark',cx,1.678,0,.024,.012,.043);
  pipe(a,[[-.84,1.33,-.29],[-.84,1.99,-.29],[cx,1.99,-.08],[cx,1.88,0]],.075);box(a,'base',-.83,1.23,-.30,.24,.38,.23);
  pipe(i,[[cx,.657,0],[cx,.55,0],[.36,.55,0],[.44,1.36,0],[.60,1.36,0]],.046);
  steel(i,.65,1.27,0,.144,.144,.26);steel(i,.65,.995,0,.144,.034,.29);flange(i,.65,1.405,0,.145);
  steel(o,.65,.742,0,.082,.078,.19);cyl(o,'base',.65,.636,0,.08,.072,.025);flange(o,.65,.835,0,.075);
  pipe(a,[[.65,1.41,0],[.65,1.57,0],[.81,1.57,-.26],[.81,1.36,-.28]],.044);
  cyl(a,'base',.81,1.21,-.28,.096,.095,.3);for(let k=0;k<5;k++)ring(a,'bright',.81,1.11+k*.04,-.28,.096);
 }
 const fx=wet?-.61:-.80,fz=wet?.17:.29;
 box(f,'base',fx,.58,fz,.31,.067,.26);for(const x of [fx-.1,fx+.1])rod(f,'metal',[x,.12,fz],[x,.56,fz],.018);
 cyl(f,'metal',fx,.74,fz,.109,.098,.25);flange(f,fx,.869,fz,.11);box(f,'dark',fx,.961,fz,.07,.103,.079);
 rod(f,'bright',[fx,.926,fz],[fx,.656,fz],.008);box(f,'dark',fx+.10,.58,fz+.12,.12,.08,.06);
 pipe(f,[[fx,.64,fz],[fx+.10,.60,fz+.14],[fx+.13,.64,fz+.14],[fx+.13,wet?.59:2.02,-.12],[cx,wet?.64:2.02,0],[cx,wet?.69:1.92,0]],.009,true);
 const px=wet?.38:.99;pipe(p,[[px,1.30,-.06],[px,1.37,.15]],.026);
 fittings(shop,{frame,skin,v,f,o,p,a},wet);
 pipe(a,[[cx+.16,wet?.98:1.29,.16],[cx+.40,wet?.99:1.31,.14]],.009);
 finish();
 const flow=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({color:'#f6d798',roughness:.65}),wet?48:60);
 flow.name='Trajectoires pédagogiques';root.add(flow);flow.frustumCulled=false;
 const dummy=new T.Object3D(),color=new T.Color();
 function animate(t:number,cut:boolean,running:boolean){
  skin.visible=!cut;flow.visible=cut;
  if(!cut)return;
  for(let k=0;k<flow.count;k++){
   const u=(k/flow.count+t*.28)%1,ang=k*2.39996;let x,y,z,s;
   if(wet){const radius=u<.48?.047:.177+.018*Math.sin(u*14);x=radius*Math.cos(ang+u*2);z=radius*Math.sin(ang+u*2);
    y=u<.48?.76+u*1.20:1.335-(u-.48)*1.11;s=.010; color.set(u<.48?'#ead5a0':'#bf9657');}
   else if(k%3){x=cx+Math.cos(ang)*(.012+.27*u);z=Math.sin(ang)*(.012+.27*u);y=1.66-.95*u;s=.012-u*.006;color.set(u<.35?'#71bdd0':'#e3ba75');}
   else{x=.65+(.105-.067*u)*Math.cos(ang+u*11);z=(.105-.067*u)*Math.sin(ang+u*11);y=1.37-.66*u;s=.0065;color.set('#d3a665');}
   dummy.position.set(x,y,z);dummy.scale.setScalar(s*(running?1:.95));dummy.updateMatrix();flow.setMatrixAt(k,dummy.matrix);flow.setColorAt(k,color);
  }flow.instanceMatrix.needsUpdate=true;if(flow.instanceColor)flow.instanceColor.needsUpdate=true;
 }
 animate(0,false,false);return {root,animate,flow};
}
export function workstation(){
 const {root,box,cyl,finish}=builder();root.name='Préparation et prélèvements';
 box(root,'metal',0,.86,0,1.52,.045,.57);box(root,'base',-.43,.49,-.02,.57,.69,.46);
 for(const x of [-.60,.63])for(const z of [-.22,.22])box(root,'metal',x,.45,z,.035,.84,.035);
 for(const y of [.39,.60,.77]){box(root,'dark',-.43,y,.221,.53,.014,.012);rodHandle(y);}
 function rodHandle(y:number){box(root,'metal',-.43,y+.051,.233,.17,.016,.018);}
 box(root,'base',-.36,.929,.01,.30,.08,.22);cyl(root,'bright',-.36,.977,0,.083,.083,.015);
 box(root,'glass',-.36,1.06,-.10,.27,.2,.018);
 for(let j=0;j<4;j++){cyl(root,'glass',.15+j*.108,.971,0,.037,.037,.16);cyl(root,'dark',.15+j*.108,1.06,0,.038,.038,.018);}
 finish();return root;
}
