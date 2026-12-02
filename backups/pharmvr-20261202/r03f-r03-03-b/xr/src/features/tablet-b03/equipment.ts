import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type Machine='lm'|'xl';
export const positions={lm:[-28,-16.6],xl:[-28,-27.1]} as const;
const finishes={metal:[0xc8c9cb,.83,.245],bright:[0xefeeeb,.96,.16],dark:[0x47484d,.72,.34],base:[0xd8d4cc,.27,.38],
  rubber:[0x292a2c,.04,.77],display:[0x172737,.10,.24],light:[0xb6cde1,.05,.22],red:[0xbb4b38,.2,.35],powder:[0xd6ab69,.05,.82],glass:[0xcddeef,.1,.18]} as const;
type Finish=keyof typeof finishes;
const materials=Object.fromEntries(Object.entries(finishes).map(([k,[color,metalness,roughness]])=>[k,
  new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...(k==='glass'?{transparent:true,opacity:.16,depthWrite:false}:{})})])) as Record<string,T.MeshStandardMaterial>;
export const parts={
 lm:{frame:'Rangka dan roda pengunci',motor:'Penggerak satu sumbu',fork:'Garpu dan selongsong angkat',lock:'Pengunci wadah',bin:'Wadah MCL',baffle:'Elemen pembalik campuran',port:'Tutup dan port sampel',guard:'Pelindung putar',hmi:'HMI'},
 xl:{frame:'Kabinet dan penggerak',hmi:'HMI',hopper:'Hopper',feeder:'Feeder',turret:'Turret dan die',punch:'Punch atas dan bawah',cam:'Cam track dan fill depth',pre:'Rol prakompresi',main:'Rol kompresi utama',eject:'Cam ejeksi',chute:'Discharge chute',guard:'Guard dan interlock',sample:'Baki pengambilan sampel'}
};
export function builder(){
 const root=new T.Group(),buckets=new Map<T.Object3D,Map<Finish,T.BufferGeometry[]>>();
 function group(name:string,parent:T.Object3D=root){const g=new T.Group();g.name=name;parent.add(g);return g;}
 function add(g:T.BufferGeometry,x:number,y:number,z:number,m:Finish,parent:T.Object3D,rx=0,ry=0,rz=0){
   g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));
   const v=g.index?g.toNonIndexed():g;if(v!==g)g.dispose();v.deleteAttribute('uv');let map=buckets.get(parent);
   if(!map){map=new Map();buckets.set(parent,map);}const list=map.get(m)||[];list.push(v);map.set(m,list);
 }
 const box=(p:T.Object3D,m:Finish,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0,rz=0)=>add(new T.BoxGeometry(w,h,d),x,y,z,m,p,rx,ry,rz);
 const cyl=(p:T.Object3D,m:Finish,x:number,y:number,z:number,rt:number,rb:number,h:number,rx=0,rz=0,open=false)=>add(new T.CylinderGeometry(rt,rb,h,24,1,open),x,y,z,m,p,rx,0,rz);
 function rod(p:T.Object3D,m:Finish,a:number[],b:number[],radius:number){
   const s=new T.Vector3(...a),e=new T.Vector3(...b),v=e.clone().sub(s),pos=s.add(e).multiplyScalar(.5);
   const g=new T.CylinderGeometry(radius,radius,v.length(),10);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));add(g,pos.x,pos.y,pos.z,m,p);
 }
 function ring(p:T.Object3D,m:Finish,x:number,y:number,z:number,r:number,t=.003){add(new T.TorusGeometry(r,t,6,32),x,y,z,m,p,Math.PI/2);}
 function screen(p:T.Object3D,x:number,y:number,z:number,w:number){box(p,'dark',x,y,z,w,.23,.035);box(p,'display',x,y,z+.021,w*.91,.19,.006);for(let i=0;i<4;i++)box(p,'light',x-w*.12,y+.045-i*.025,z+.026,w*(.48-.067*i),.006,.003);cyl(p,'red',x+w*.31,y-.153,z+.015,.019,.019,.032,Math.PI/2);}
 function finish(){for(const [p,map] of buckets)for(const [m,list] of map){const merged=mergeGeometries(list);list.forEach(b=>b.dispose());if(!merged)throw Error('Géométrie');p.add(new T.Mesh(merged,materials[m]));}}
 return {root,group,box,cyl,rod,ring,screen,finish,add};
}
export function equipment(id:Machine,tooling:'B'|'D'='B',batchPunches=false){
 const {root,group,box,cyl,ring,rod,screen,finish,add}=builder();
 const rotor=group('rotation'),punches:T.Group[]=[],guard=group('guard'),product=group('material');
 const rollerWheels:{group:T.Group;angle:number}[]=[]; const tablet=id==='xl'?group('Tablet pada jalur ejeksi'):null;
 root.name=id==='lm'?'LM 40 • MCL 5 L':'XL 100 Pro • skala pengembangan';
 if(id==='lm'){
  const frame=group('frame'),motor=group('motor'),hmi=group('hmi');
  for(const x of [-.42,.42])for(const z of [-.31,.31]){
    box(frame,'metal',x,.42,z,.043,.67,.043);cyl(frame,'rubber',x,.064,z,.048,.048,.035,Math.PI/2);
    box(frame,'bright',x,.115,z,.067,.035,.05);box(frame,'dark',x,.069,z+.034,.062,.014,.046);
    rod(frame,'metal',[x,.73,z],[x,1.36,z],.017);
    rod(frame,'metal',[x,1.36,z],[x*.68,1.52,z],.018);
  }
  for(const y of [.19,.72,1.52])for(const z of [-.31,.31])box(frame,'bright',0,y,z,y===1.52?.58:.88,.035,.035);
  for(const x of [-.42,.42])for(const y of [.19,.72])box(frame,'metal',x,y,0,.039,.036,.65);
  box(motor,'base',.24,1.02,-.15,.31,.52,.27);cyl(motor,'dark',.115,1.06,.004,.077,.077,.18,0,Math.PI/2);
  rotor.position.set(-.09,1.06,.013);const bin=group('bin',rotor),fork=group('fork',rotor),lock=group('lock',rotor),baffle=group('baffle',rotor),port=group('port',rotor);
  for(const z of [-.118,.118]){box(fork,'metal',.065,-.06,z,.43,.024,.023);box(bin,'dark',.01,-.059,z,.20,.035,.035);
   cyl(lock,'bright',-.066,-.053,z,.014,.014,.062,Math.PI/2);box(lock,'red',-.087,-.018,z,.058,.013,.018,0,0,.6);}
  cyl(bin,'metal',0,.034,0,.099,.099,.112,0,0,true);cyl(bin,'metal',0,-.06,0,.099,.022,.075,0,0,true);
  ring(bin,'bright',0,.09,0,.101);cyl(port,'bright',0,.095,0,.100,.100,.011);cyl(port,'dark',.025,.107,0,.02,.024,.014);
  cyl(port,'metal',0,-.116,0,.023,.023,.04);box(port,'dark',.035,-.124,0,.071,.01,.01);
  for(const a of [-.85,.85])box(baffle,'bright',a*.057,.017,0,.012,.097,.082,.18,0,a*.38);
  cyl(product,'powder',0,-.018,0,.085,.062,.041);rotor.add(product);
  box(guard,'glass',0,1.10,.322,.85,.62,.006);box(guard,'glass',-.427,1.11,0,.006,.62,.61);box(guard,'dark',.31,.88,.33,.075,.023,.026);
  screen(hmi,.245,1.25,.045,.235);
 }else{
  const frame=group('frame'),hmi=group('hmi'),hopper=group('hopper'),feed=group('feeder'),turret=group('turret',rotor);
  box(frame,'base',0,.48,0,1.28,.81,.64);box(frame,'dark',0,.11,0,1.22,.10,.58);box(frame,'metal',0,.916,0,1.31,.065,.67);
  box(frame,'base',-.38,1.30,-.03,.50,.76,.55);box(frame,'metal',.245,1.29,-.23,.61,.74,.12);
  for(const x of [-.51,.51])for(const z of [-.247,.247])cyl(frame,'rubber',x,.044,z,.046,.054,.075);
  for(const x of [-.36,.28]){box(frame,'dark',x,.47,.324,.54,.62,.009);box(frame,'base',x,.47,.332,.53,.605,.009);box(frame,'dark',x+.196,.52,.343,.019,.095,.012);}
  for(let i=0;i<9;i++)box(frame,'dark',-.41+i*.025,.228,.341,.012,.06,.006);
  screen(hmi,-.37,1.465,.263,.39);box(hmi,'metal',-.37,1.255,.26,.395,.072,.025);
  cyl(hopper,'metal',.10,1.834,-.13,.107,.028,.19,0,0,true);ring(hopper,'bright',.10,1.93,-.13,.109);
  cyl(hopper,'bright',.1,1.72,-.13,.03,.03,.055);rod(hopper,'metal',[.1,1.711,-.13],[.15,1.238,-.08],.024);
  const x=.275,z=.045,y=1.215;rotor.position.set(x,y,z);
  const stations=tooling==='D'?8:10;
  function boredPlate(radius:number,bore:number,count:number,thickness:number){
   const plate=new T.Shape();plate.absarc(0,0,radius,0,Math.PI*2,false);
   for(let i=0;i<count;i++){
    const a=2*Math.PI*i/count,hole=new T.Path();
    hole.absarc(count===1?0:.091*Math.sin(a),count===1?0:-.091*Math.cos(a),bore,0,Math.PI*2,true);
    plate.holes.push(hole);
   }
   return new T.ExtrudeGeometry(plate,{depth:thickness,bevelEnabled:false,curveSegments:16}).rotateX(-Math.PI/2);
  }
  cyl(turret,'metal',0,.025,0,.052,.052,.215);
  add(boredPlate(.126,.018,stations,.039),0,-.0195,0,'metal',turret);
  add(boredPlate(.124,.010,stations,.046),0,-.105,0,'dark',turret);
  add(boredPlate(.124,.010,stations,.037),0,.1155,0,'metal',turret);
  for(let i=0;i<stations;i++){
   const a=2*Math.PI*i/stations,px=.091*Math.sin(a),pz=.091*Math.cos(a);
   const die=group('die',turret);die.userData.station=i;
   add(boredPlate(.0178,.0095,1,.041),px,-.0195,pz,'bright',die);
   for(const upper of [true,false]){const g=group('punch',rotor);g.position.set(px,upper?.081:-.054,pz);
    g.userData.pressPart=upper?'upper':'lower';
    cyl(g,'bright',0,0,0,.009,.009,.075);cyl(g,'metal',0,upper?.036:-.036,0,.017,.013,.016);
    cyl(g,'bright',0,upper?-.042:.042,0,.0084,.0084,.017);punches.push(g);}
  }
  for(const [label,a,r] of [['pre',1.20,.035],['main',2.75,.049]] as const){
   const p=group(label),px=x+.097*Math.sin(a),pz=z+.097*Math.cos(a);
   for(const [index,sy] of [y+.149,y-.139].entries()){
    const bearing=group('Bantalan '+label,p);bearing.position.set(px,sy,pz);bearing.rotation.y=a-Math.PI/2;
    cyl(bearing,'metal',0,0,0,r,r,.05,0,Math.PI/2);cyl(bearing,'dark',.029,0,0,.014,.014,.013,0,Math.PI/2);
    const wheel=group('Indeks rol',bearing);wheel.position.x=.0265;box(wheel,'dark',0,.58*r,0,.003,.48*r,.004);rollerWheels.push({group:wheel,angle:index?-1:1});
    for(const side of [-1,1])box(bearing,'dark',side*.037,0,-.016,.013,r*1.46,.032);
   }
  }
  for(const [label,offset,base] of [['cam',0,.064],['eject',3.7,-.098]] as const){
   const p=group(label);for(let i=0;i<13;i++){const a=offset+i*.105,b=a+.105;rod(p,'bright',[x+.123*Math.sin(a),y+base+.025*Math.sin(i/13*Math.PI),z+.123*Math.cos(a)],[x+.123*Math.sin(b),y+base+.025*Math.sin((i+1)/13*Math.PI),z+.123*Math.cos(b)],.007);}
  }
  if(tablet){cyl(tablet,'powder',0,0,0,.011,.011,.006);tablet.visible=false;}
  const scraper=group('eject');box(scraper,'bright',x+.015,y+.029,z+.114,.067,.007,.019,0,-.42,0);
  for(const side of [-1,1]){box(guard,'dark',side<0?-.056:.614,1.304,.306,.014,.675,.012);}
  for(const yy of [1.065,1.57]){cyl(guard,'metal',-.057,yy,.318,.012,.012,.055);box(guard,'dark',-.045,yy,.307,.025,.041,.012);}
  cyl(hopper,'bright',.10,1.759,-.13,.040,.040,.010);box(hopper,'dark',.145,1.751,-.13,.054,.009,.018);
  const feedX=x-.107,feedZ=z-.066;
  box(feed,'metal',feedX,y+.023,feedZ,.084,.008,.106);
  add(new T.CylinderGeometry(.039,.039,.031,24,1,true,.70,4.90),feedX,y+.041,feedZ,'metal',feed);
  cyl(feed,'dark',feedX,y+.042,feedZ,.008,.008,.022);
  for(let i=0;i<5;i++){
   const a=i*2*Math.PI/5;
   box(feed,'bright',feedX+.019*Math.cos(a),y+.040,feedZ+.019*Math.sin(a),.030,.013,.003,0,-a);
  }
  cyl(group('feed-cover',feed),'metal',feedX,y+.061,feedZ,.040,.040,.004);
  const ch=group('chute');box(ch,'metal',x+.012,1.092,.232,.094,.012,.28,-.48);
  for(const dx of [-.047,.047])box(ch,'bright',x+.012+dx,1.106,.23,.004,.032,.28,-.48);
  const tray=group('sample');box(tray,'metal',.27,.939,.25,.226,.013,.128);
  for(const dx of [-.108,.108])box(tray,'bright',.27+dx,.951,.25,.005,.028,.128);
  for(let i=0;i<6;i++)cyl(product,'powder',.212+(i%3)*.034,.953,.23+Math.floor(i/3)*.031,.013,.013,.006);
  for(const side of [-.07,.626]){box(frame,'bright',side,1.301,.296,.014,.72,.014);box(frame,'bright',side,1.30,-.263,.014,.72,.014);}
  box(guard,'glass',.276,1.302,.304,.704,.691,.007);box(guard,'glass',.63,1.30,.016,.006,.688,.558);
  box(guard,'dark',.56,1.26,.319,.014,.092,.024);box(guard,'red',.595,1.015,.304,.02,.025,.012);
 }
 product.visible=false;finish();
 const instances:{mesh:T.InstancedMesh;parity:number}[]=[];
 if(batchPunches&&punches.length){
   const grouped=new T.Group();grouped.name='punch';rotor.add(grouped);
   for(const parity of [0,1]){
     const heads=punches.filter((_,i)=>i%2===parity);
     for(const item of heads[0].children){
       const template=item as T.Mesh;
       const mesh=new T.InstancedMesh(template.geometry,template.material,heads.length);
       mesh.userData.pressPart=parity===0?'upper':'lower';
       mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
       heads.forEach((g,i)=>{g.updateMatrix();mesh.setMatrixAt(i,g.matrix);});
       grouped.add(mesh);instances.push({mesh,parity});
     }
     for(const g of heads){if(g!==heads[0])g.traverse(obj=>{if(obj instanceof T.Mesh)obj.geometry.dispose();});rotor.remove(g);}
   }
 }
 return {root,rotor,guard,product,punches,instances,rollerWheels,tablet};
}
export function animate(model:ReturnType<typeof equipment>,id:Machine,angle:number){
 if(id==='lm'){model.rotor.rotation.x=angle;return;}
 model.rotor.rotation.y=angle;
 for(const wheel of model.rollerWheels)wheel.group.rotation.x=-angle*2.3*wheel.angle;
 if(model.tablet){const t=(angle*model.punches.length/(4*Math.PI))%1;
  model.tablet.position.set(.285+.02*Math.sin(t*Math.PI),1.225-.265*t,.15+.13*t);model.tablet.rotation.x=t*.5;}
 model.punches.forEach((p,i)=>{const a=angle+Math.floor(i/2)*4*Math.PI/model.punches.length;
   const peak=(centre:number,sharpness:number)=>((1+Math.cos(a-centre))/2)**sharpness;
   const compression=.017*peak(1.20,15)+.043*peak(2.75,15);
   p.position.y=i%2===0?.091-compression:-.064+compression*.48+.038*peak(4.25,12);
   if(model.instances.length){p.updateMatrix();for(const part of model.instances)if(part.parity===i%2)part.mesh.setMatrixAt(Math.floor(i/2),p.matrix);}
 });
 for(const {mesh} of model.instances)mesh.instanceMatrix.needsUpdate=true;
}
export function fitout(){
 const {root,group,box,cyl,finish}=builder();const p=group('Neraca, kabinet tooling, baki IPC dan jurnal');
 for(const x of [-.85,.85])for(const z of [-.31,.31])box(p,'metal',x,.44,z,.035,.84,.035);
 box(p,'base',0,.885,0,1.84,.053,.74);box(p,'metal',0,.27,0,1.76,.028,.64);
 box(p,'base',-.48,.95,.045,.36,.07,.27);cyl(p,'bright',-.48,1.001,.045,.092,.092,.017);
 box(p,'display',-.47,.945,.185,.13,.027,.006);
 box(p,'base',.6,1.18,-.08,.42,.55,.33);for(let i=0;i<3;i++){box(p,'dark',.6,1+i*.133,.092,.38,.01,.01);box(p,'bright',.6,1.061+i*.133,.107,.11,.015,.018);}
 box(p,'dark',.04,1.17,-.14,.40,.25,.028);box(p,'display',.04,1.17,-.121,.365,.209,.01);box(p,'metal',.04,1.006,-.15,.044,.13,.031);
 for(let i=0;i<3;i++){cyl(p,'glass',-.21+.083*i,.984,.185,.032,.032,.126);cyl(p,'dark',-.21+.083*i,1.052,.185,.032,.032,.014);}
 finish();return root;
}

