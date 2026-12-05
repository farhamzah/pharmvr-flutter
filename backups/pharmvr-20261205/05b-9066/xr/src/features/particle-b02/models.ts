import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type {Station} from './experiment';
export const site:Record<Station,[number,number]>={hw:[-25.9,-22.45],cw:[-17.5,-16.7],as:[-29.2,-22.45],bt:[-23.4,-25.9],hsg:[-9,-16],fbd:[-14.2,-18.2],press:[-27,-25.2]};
export const hsgInside={r:.15,h:.010/(Math.PI*.15**2)};
export const fbdInside={bottom:.088,top:.158,h:.30};
const colours={satin:'#bcbab8',trim:'#eeede9',frame:'#696971',base:'#c6c4be',rubber:'#292a2b',accent:'#374b66',screen:'#142f3e',lime:'#adc5dc',sample:'#cda56f',brass:'#b89c60',white:'#e6e1d7',red:'#c4503c'};
type Finish=keyof typeof colours;
type At=[number,number,number];
const materials=Object.fromEntries(Object.entries(colours).map(([k,c])=>[k,new T.MeshStandardMaterial({color:c,metalness:['satin','trim','frame','brass'].includes(k)?(k==='trim'?.97:.83):.16,roughness:k==='screen'?.19:k==='trim'?.16:k==='rubber'?.78:.32,side:T.DoubleSide})])) as Record<Finish,T.MeshStandardMaterial>;
export function makeStation(id:Station,forInspection=false){
 const root=new T.Group(),moving=new T.Group(),second=new T.Group(),cover=new T.Group(),material=new T.Group();
 const inspectionWall=new T.Group();inspectionWall.name='Paroi découpée';root.add(inspectionWall);
 const sieveWindow=id==='as'?new T.Group():null;
 if(sieveWindow){sieveWindow.name='Sisi depan susunan ayakan';moving.add(sieveWindow);}
 root.name='RND-B02.'+id;
 const tags=new Map<T.Group,Map<string,T.Group>>();
 function segment(name:string,parent=root){
  if(!forInspection)return parent;
  let children=tags.get(parent);if(!children){children=new Map();tags.set(parent,children);}
  let target=children.get(name);if(!target){target=new T.Group();target.name='Part.'+name;children.set(name,target);parent.add(target);}return target;
 }
 if(forInspection){
  if(id==='hsg'){moving.name='Part.impeller';second.name='Part.chopper';cover.name='Part.lid';}
  if(id==='hw'||id==='cw'){moving.name='Part.rotor';cover.name=id==='hw'?'Part.cover':'';}
  if(id==='as'){moving.name='Part.sieves';cover.name='Part.clamp';}
  if(id==='bt'){moving.name='Part.rollers';second.name='Part.rollers';}
 }
 type Bucket=Map<Finish,T.BufferGeometry[]>;const buckets=new Map<T.Group,Bucket>();
 function put(g:T.BufferGeometry,x:number,y:number,z:number,c:Finish,group=root,rot:At=[0,0,0]){
  g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(x,y,z);
  const bucket=buckets.get(group)??new Map();buckets.set(group,bucket);const list=bucket.get(c)??[];bucket.set(c,list);
  const geom=g.index?g.toNonIndexed():g;if(geom!==g)g.dispose();geom.deleteAttribute('uv');list.push(geom);
 }
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:Finish,g=root,rot:At=[0,0,0])=>put(new T.BoxGeometry(w,h,d),x,y,z,c,g,rot);
 const tube=(x:number,y:number,z:number,rt:number,rb:number,h:number,c:Finish,g=root,rot:At=[0,0,0],open=false)=>put(new T.CylinderGeometry(rt,rb,h,24,1,open),x,y,z,c,g,rot);
 const ring=(x:number,y:number,z:number,r:number,c:Finish,g=root)=>put(new T.TorusGeometry(r,.006,6,32),x,y,z,c,g,[Math.PI/2,0,0]);
 function table(w:number,d:number,h:number,heavy=false){
  box(0,h-.024,0,w,.048,d,'satin');box(0,.19,0,w-.07,.028,d-.07,'base');
  for(const x of [-w/2+.045,w/2-.045])for(const z of [-d/2+.045,d/2-.045]){
   box(x,h/2,z,heavy?.073:.044,h-.04,heavy?.073:.044,'frame');tube(x,.028,z,.041,.052,.046,'rubber');}
 }
 function controls(x:number,y:number,z:number,w=.22){
  const p=id==='press'?segment('controls'):root;box(x,y,z,w,.151,.073,'frame',p);box(x-.021,y+.013,z+.039,w*.63,.083,.008,'screen',p);
  box(x-.024,y+.038,z+.046,w*.52,.005,.004,'lime');
  for(let j=0;j<4;j++)box(x-w*.29+j*w*.075,y+.004,z+.047,w*.045,.009+j*.006,.003,'lime');
  tube(x+w*.35,y-.023,z+.042,.021,.021,.014,'brass',root,[Math.PI/2,0,0]);
  tube(x+w*.35,y-.023,z+.047,.015,.015,.015,'red',root,[Math.PI/2,0,0]);}
 // Split front wall follows the educational section switch. The untouched view keeps the complete rim and shell.
 function windowTube(x:number,y:number,z:number,rTop:number,rBottom:number,height:number,c:Finish,part:string){
  const front=Math.PI*.66;
  for(const [start,arc,parent] of [[front/2,2*Math.PI-front,root],[-front/2,front,inspectionWall]] as const)
   put(new T.CylinderGeometry(rTop,rBottom,height,24,1,true,start,arc),x,y,z,c,segment(part,parent));
 }
 function hopper(x:number,y:number,z:number,r:number,h:number){
  const p=segment('hopper');
  windowTube(x,y,z,r,.036,h,'satin','hopper');
  ring(x,y+h/2,z,r,'trim',p);
 }
 function clamp(x:number,y:number,z:number,r:number){ring(x,y,z,r,'trim');box(x+r,y,z,.027,.032,.064,'frame');}
 function receive(x:number,y:number,z:number,r:number,h:number){
  const tag=id==='hsg'?'discharge':'receiver',p=segment(tag);
  if(id==='press')tube(x,y,z,r,r*.93,h,'satin',p,[0,0,0],true);else windowTube(x,y,z,r,r*.93,h,'satin',tag);
  ring(x,y+h/2,z,r,'trim',p);tube(x,y-h*.45,z,r*.93,r*.93,.01,'frame',p);
 }
 if(id==='hw'||id==='cw'){
  const hw=id==='hw',h=hw?.55:.69;table(hw?.99:.89,.66,h);
  put(new RoundedBoxGeometry(.37,.47,.41,2,.024),-.19,h+.239,-.035,'base');box(-.19,h+.05,-.035,.41,.074,.47,'frame');controls(-.19,h+.32,.19);
  // Removable service panel and compression latches on the drive enclosure.
  box(-.19,h+.225,.173,.319,.372,.012,'satin');
  for(const dx of [-.131,.131])for(const dy of [.08,.365])tube(-.19+dx,h+dy,.183,.007,.007,.007,'trim',root,[Math.PI/2,0,0]);
  for(const dz of [-.14,.085])box(-.379,h+.242,dz,.009,.286,.012,'frame');
  for(let j=0;j<8;j++)box(-.381,h+.16+j*.017,-.032,.007,.006,.137,'rubber');
  for(const dx of [-.132,.132])tube(-.19+dx,h+.053,.17,.017,.017,.017,'trim',root,[Math.PI/2,0,0]);
  for(const side of [-1,1]){tube(.17+side*.131,h+.472,.122,.022,.022,.043,'satin',cover,[Math.PI/2,0,0]);box(.17+side*.145,h+.459,.147,.035,.011,.014,'frame',cover);}
  if(hw){
   tube(.17,h+.465,.129,.113,.113,.008,'frame',cover,[Math.PI/2,0,0]);
   tube(.17,h+.465,.135,.103,.103,.006,'satin',cover,[Math.PI/2,0,0]);
   tube(.17,h+.465,.142,.042,.042,.012,'trim',cover,[Math.PI/2,0,0]);
   for(const offset of [-.048,.048])tube(.17+offset,h+.376,.143,.011,.011,.036,'frame',cover,[Math.PI/2,0,0]);
   box(.17,h+.376,.165,.118,.014,.013,'trim',cover);
  }
  // Inlet ferrule, rolled rim and feed throat link the hopper to the removable head.
  tube(.17,h+(hw?.626:.602),0,.042,.040,hw?.060:.034,'satin');
  tube(.17,h+(hw?.858:.762),0,hw?.131:.15,hw?.130:.149,.023,'trim',root,[0,0,0],true);
  for(const dx of [-.065,.065]){tube(.17+dx,h+.10,.106,.012,.012,.018,'trim',root,[Math.PI/2,0,0]);}
  for(let i=0;i<6;i++)box(-.19,h+.14+i*.014,.174,.20,.006,.004,'rubber');
  const x=.17,y=h+.465;tube(-.01,y,-.008,.066,.066,.18,'frame',root,[0,0,Math.PI/2]);
  if(hw){
   // Rear bearing shield and drive bushing behind the open grinding head.
   tube(x,y,-.104,.139,.139,.015,'frame',root,[Math.PI/2,0,0]);
   tube(x,y,-.093,.114,.114,.008,'satin',root,[Math.PI/2,0,0]);
   for(const dy of [-.061,.061]){tube(x+.132,y+dy,.121,.011,.011,.067,'trim');box(x+.127,y+dy,.106,.024,.029,.038,'frame');}
   tube(x,y,0,.14,.14,.21,'satin',root,[Math.PI/2,0,0],true);tube(x,y,.116,.145,.145,.016,'base',cover,[Math.PI/2,0,0]);
   moving.position.set(x,y,.02);for(let i=0;i<4;i++){const a=i*Math.PI/2;box(Math.cos(a)*.069,Math.sin(a)*.069,0,.105,.027,.055,'trim',moving,[0,0,a]);}
   tube(0,0,0,.039,.039,.109,'frame',moving,[Math.PI/2,0,0]);hopper(x,y+.26,0,.13,.27);
   for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;box(x+.125*Math.cos(a),y+.125*Math.sin(a),.084,.015,.014,.037,'rubber');}
  }else{
   tube(x,y,0,.148,.052,.20,'satin',cover,[0,0,0],true);moving.position.set(x,y,0);
   tube(0,0,0,.091,.028,.134,'trim',moving);for(let i=0;i<4;i++)box(0,0,0,.207,.026,.018,'frame',moving,[0,i*Math.PI/4,0]);
   for(let i=0;i<18;i++){const a=i*Math.PI/9;box(x+Math.cos(a)*.095,y-.022,Math.sin(a)*.095,.009,.095,.009,'frame',segment('screen'));}
   hopper(x,y+.197,0,.149,.19);clamp(x,y+.10,0,.15);
  }
  clamp(x,y+.133,0,.10);tube(x,y-.19,0,.068,.045,.13,'trim');receive(x,h+.11,.013,.095,.19);
 }else if(id==='as'){
  table(.90,.73,.82,true);const base=.82;
  box(0,base+.106,0,.417,.212,.384,'accent',segment('drive'));controls(0,base+.103,.201,.28);
  for(const x of [-.144,.144]){tube(x,base+.46,0,.012,.012,.51,'trim',segment('clamp'));box(x,base+.596,0,.048,.055,.066,'rubber',segment('clamp'));}
  moving.position.set(0,base+.21,0);
  for(let i=0;i<4;i++){
   for(const [angle,arc,n,group] of [[Math.PI/3,4*Math.PI/3,16,moving],[-Math.PI/3,2*Math.PI/3,8,sieveWindow!]] as const){
    put(new T.CylinderGeometry(.105,.101,.061,n,1,true,angle,arc),0,.034+i*.063,0,i%2?'brass':'satin',group);
   }
   ring(0,.065+i*.063,0,.105,'trim',moving);
  }
  for(const x of [-.06,-.03,0,.03,.06]){box(x,.20,0,.002,.002,.143,'frame',moving);box(0,.20,x,.143,.002,.002,'frame',moving);}
  tube(0,base+.476,0,.11,.113,.018,'trim',cover);box(0,base+.514,0,.321,.024,.04,'rubber',cover);
 }else if(id==='bt'){
  table(1.17,1.22,.46,true);for(const x of [-.46,.46]){box(x,.12,0,.085,.10,1.10,'frame');for(const z of [-.48,.48])box(x,.026,z,.17,.052,.16,'satin');}box(0,.12,-.48,1.01,.10,.08,'frame');box(-.20,.88,-.05,.46,.77,.50,'base');controls(-.21,1.13,.218,.30);
  const x=.226;
  // The simplified support encloses the feed channel. Section only its upper front strip.
  box(x,.849,-.135,.424,.388,.32,'frame');box(x,1.094,-.180,.424,.102,.230,'frame');
  box(x,1.094,-.020,.424,.102,.090,'frame',inspectionWall);hopper(.002,1.32,-.03,.128,.27);
  tube(.096,1.106,-.03,.055,.055,.27,'satin',segment('feed-tube',inspectionWall),[0,0,Math.PI/2]);
  for(let k=0;k<2;k++){const g=k?second:moving;g.position.set(x,.90+k*.122,.09);tube(0,0,0,.060,.060,.104,'satin',g,[Math.PI/2,0,0]);box(0,0,.056,.097,.008,.006,'frame',g);}
  box(x,.957,.175,.28,.29,.017,'base',cover);box(x,.755,.14,.15,.018,.19,'satin',segment('chute'),[.25,0,0]);receive(x,.566,.19,.12,.17);
 }else if(id==='hsg'){
  table(1.07,.68,.77,true);box(-.27,.99,-.06,.35,.44,.42,'base');controls(-.27,1.13,.163);
  const x=.175,r=hsgInside.r,h=hsgInside.h,b=.965;
  tube(x,b-.092,0,.085,.084,.18,'frame');
  const split=Math.PI*.68;
  put(new T.CylinderGeometry(r,r,h,32,1,true,split/2,2*Math.PI-split),x,b+h/2,0,'satin',segment('bowl'));
  put(new T.CylinderGeometry(r,r,h,16,1,true,-split/2,split),x,b+h/2,0,'satin',segment('bowl',inspectionWall));tube(x,b,0,r,r,.006,'satin',segment('bowl'));clamp(x,b+h,0,r);
  tube(x,b+h+.011,0,r+.006,r+.006,.012,'trim',cover);tube(x-.06,b+h+.045,0,.019,.019,.07,'satin',cover);
  moving.position.set(x,b+.025,0);tube(0,0,0,.027,.03,.035,'frame',moving);
  for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3;
   for(let j=0;j<4;j++){
    const angle=a+.10*j,rr=.038+j*.024;
    box(Math.cos(angle)*rr,.001+j*.002,Math.sin(angle)*rr,.041,.009,.032+j*.002,'trim',moving,[.16,-angle,-.04]);
   }
  }
  tube(x+.134,b+.062,0,.023,.023,.092,'frame',root,[0,0,Math.PI/2]);second.position.set(x+.093,b+.062,0);for(let i=0;i<2;i++)for(const sign of [-1,1])box(i*.012,sign*.023,0,.009,.049,.012,'trim',second,[i*Math.PI/2,0,.15]);
  tube(x,b+.004,.162,.027,.027,.085,'trim',segment('discharge'),[Math.PI/2,0,0]);receive(x,.856,.219,.07,.10);
  material.position.set(x,b+.008,0);put(new T.CylinderGeometry(.14,.138,.055,30,1,false,.93,Math.PI*2-1.86),0,.032,0,'sample',material);
  const hose=new T.CatmullRomCurve3([new T.Vector3(-.24,1.22,-.09),new T.Vector3(-.16,1.34,-.07),new T.Vector3(.022,1.33,-.048),new T.Vector3(x-.06,b+h+.08,0)]);
  put(new T.TubeGeometry(hose,18,.007,6,false),0,0,0,'rubber',segment('binder-line'));
  for(const side of [-1,1]){tube(x+side*.118,b+h+.014,.074,.012,.012,.020,'frame',cover);box(x+side*.118,b+h+.033,.074,.033,.008,.010,'trim',cover);}
  tube(x,b+.009,.115,.039,.039,.020,'frame',root,[Math.PI/2,0,0]);box(x+.048,b+.016,.115,.063,.009,.015,'accent');
  tube(x,b+.002,.197,.033,.033,.009,'trim',root,[Math.PI/2,0,0]);
 }else if(id==='fbd'){
  const x=-.19,b=.64;box(.24,.84,-.09,.39,1.62,.43,'base');controls(.24,1.26,.147,.29);box(0,.099,0,.95,.09,.60,'frame');
  const split=Math.PI*.77;
  for(const [start,arc,group] of [[split/2,2*Math.PI-split,root],[-split/2,split,inspectionWall]] as const){
   put(new T.CylinderGeometry(fbdInside.top,fbdInside.bottom,.30,30,1,true,start,arc),x,b+.15,0,'satin',segment('bowl',group));
   put(new T.CylinderGeometry(.169,.16,.52,30,1,true,start,arc),x,1.205,0,'satin',group);
  }
  for(const side of [-1,1])box(x+side*.18,.38,0,.026,.48,.033,'frame');
  box(x,.146,0,.46,.035,.43,'satin');for(const dx of [-.186,.186])for(const dz of [-.16,.16])tube(x+dx,.097,dz,.036,.036,.025,'rubber',root,[0,0,Math.PI/2]);
  tube(x,b-.08,0,.088,.048,.16,'frame');tube(x,b+.003,0,.088,.088,.012,'trim',segment('distributor'));clamp(x,b+.30,0,.161);
  for(const dx of [-.062,0,.062])tube(x+dx,1.31,0,.028,.027,.23,'white',segment('filters'));
  tube(x,1.505,0,.065,.173,.095,'trim');tube(x,1.59,0,.047,.047,.11,'satin');box(.005,1.657,0,.476,.08,.083,'frame');
  material.position.set(x,b+.012,0);put(new T.CylinderGeometry(.099,.087,.034,24,1,false,1.03,Math.PI*2-2.06),0,.017,0,'sample',material);
  for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++)if(j*j+k*k<=16)
   tube(x+j*.018,b+.010,k*.018,.0022,.0022,.002,'frame',segment('distributor'));
  for(const y of [.8,1.12,1.37]){box(x-.172,y,-.015,.026,.037,.024,'frame');tube(x-.176,y,0,.010,.010,.05,'trim');}
  for(const y of [.86,1.28]){tube(x,y,.15,.033,.033,.019,'trim',inspectionWall,[Math.PI/2,0,0]);tube(x,y,.162,.026,.026,.006,'screen',inspectionWall,[Math.PI/2,0,0]);}
  box(.25,.68,.136,.32,.54,.01,'satin');for(let j=0;j<8;j++)box(.25,.57+j*.024,.144,.21,.007,.011,'frame');
 }else{table(.80,.57,.79);receive(0,.95,0,.147,.27);controls(.28,1.0,.13,.15);}
 // Removable heads, fasteners and guards share the static material batches.
 if(id==='hw'||id==='cw'){
  const base=id==='hw'?.55:.69,y=base+.465;
  for(const sign of [-1,1]){tube(-.007,y+sign*.064,-.008,.014,.014,.096,'trim',root,[0,0,Math.PI/2]);box(.17+sign*.108,y+.111,.054,.017,.067,.021,'frame');}
  for(let k=0;k<8;k++){const a=k*Math.PI/4;tube(.17+Math.cos(a)*.126,y+Math.sin(a)*.126,.122,.009,.009,.01,'trim',cover,[Math.PI/2,0,0]);}
  clamp(.17,y-.155,0,.068);box(.282,base+.15,.013,.029,.068,.017,'frame');
 }else if(id==='bt'){
  for(const x of [.085,.368])for(const y of [.825,1.10])tube(x,y,.16,.023,.023,.025,'trim',root,[Math.PI/2,0,0]);
  for(let n=0;n<6;n++){box(.057+n*.022,1.108,.032,.012,.069,.01,'trim',root,[0,0,-.40]);}
  box(-.17,.93,.209,.21,.12,.015,'rubber');for(let n=0;n<6;n++)box(-.17,.886+n*.016,.22,.18,.003,.003,'satin');
 }else if(id==='as'){
  for(const x of [-.144,.144]){tube(x,1.426,0,.029,.027,.038,'rubber');box(x,1.414,.025,.014,.025,.056,'frame');}
 }else if(id==='hsg'){
  box(-.056,1.01,-.021,.147,.079,.10,'frame');tube(.498,1.028,0,.031,.031,.39,'frame',root,[0,0,Math.PI/2]);
  for(let n=0;n<5;n++)box(.398+n*.026,1.031,0,.015,.107,.12,'base');
  tube(.244,1.168,-.055,.012,.012,.15,'trim',cover,[0,0,.24]);ring(.247,1.234,-.055,.018,'trim',cover);
 }else if(id==='fbd'){
  // Local exhaust adapter meets the room coupling at x+.65, z-.28, y1.81.
  tube(.44,1.657,0,.049,.049,.42,'satin',segment('exhaust'),[0,0,Math.PI/2]);
  tube(.65,1.657,-.14,.05,.05,.28,'satin',segment('exhaust'),[Math.PI/2,0,0]);
  tube(.65,1.735,-.28,.092,.052,.157,'trim',segment('exhaust'));clamp(.65,1.804,-.28,.094);
  for(let n=0;n<3;n++)clamp(-.19,.94+n*.23,0,.164);
  for(const sign of [-1,1]){box(-.19+sign*.17,.958,.018,.019,.074,.028,'frame');tube(-.19+sign*.171,.954,.022,.014,.014,.06,'trim',root,[Math.PI/2,0,0]);}
  tube(-.19,.47,-.117,.053,.053,.25,'frame',root,[Math.PI/2,0,0]);box(.03,.47,-.228,.43,.095,.084,'frame');
  for(const dx of [-.057,0,.057])for(let k=0;k<10;k++)ring(-.19+dx,1.209+k*.021,0,.028,'trim',segment('filters'));
 }
 if(id==='bt'){material.position.set(.226,.78,.18);box(0,0,0,.082,.009,.12,'sample',material,[.46,0,0]);}
 if(id==='hw'||id==='cw'){material.position.set(.17,id==='hw'?.78:.92,.018);for(let i=0;i<12;i++)tube(Math.cos(i*2)*.026,i*.008,Math.sin(i*2)*.022,.005,.005,.006,'sample',material);}
 if(id==='as'){material.position.set(0,1.248,0);tube(0,0,0,.084,.084,.009,'sample',material);}
 for(const [group,sets] of buckets){for(const [finish,list] of sets){const geom=mergeGeometries(list);list.forEach(g=>g.dispose());if(!geom)throw Error('Incompatible station geometry');group.add(new T.Mesh(geom,materials[finish]));}}
 root.add(moving,second,cover,material);material.visible=false;
 const coverHinge=id==='hw'?new T.Group():null;
 if(coverHinge){coverHinge.position.set(.302,0,.121);cover.position.sub(coverHinge.position);coverHinge.add(cover);root.add(coverHinge);}
 const grains=(id==='hsg'||id==='fbd')?new T.InstancedMesh(new T.IcosahedronGeometry(1,0),materials.sample,id==='hsg'?44:64):null;
 const pose=new T.Object3D();
 if(grains){grains.name='Granul individu · gerak ilustratif';grains.instanceMatrix.setUsage(T.DynamicDrawUsage);grains.frustumCulled=false;grains.visible=false;root.add(grains);}
 function animateBed(time:number,litres:number,binder:number){
  if(!grains)return;
  for(let i=0;i<grains.count;i++){
   const phase=(i*.61803398875)%1,angle=6.2831853*(i*.381966+(id==='hsg'?time*.26:Math.sin(time+i)*.024));
   const radius=(id==='hsg'?.126:.081)*Math.sqrt((i*.697+0.1)%1);
   const lift=id==='fbd'?Math.sin(phase*Math.PI+time*(1.8+phase))**2*(.046+Math.min(8,litres)*.008):.008*Math.sin(angle*3+i);
   const size=id==='fbd'?.004+phase*.002:.0038+Math.min(.0028,Math.max(0,binder)/120000)*phase;
   pose.position.set((id==='hsg'?.175:-.19)+Math.cos(angle)*radius,(id==='hsg'?.983+.065*Math.min(1.55,litres/5):.667)+lift,Math.sin(angle)*radius);
   pose.scale.set(size*1.4,size,size*1.12);pose.rotation.set(phase,angle,0);pose.updateMatrix();grains.setMatrixAt(i,pose.matrix);
  }
  grains.instanceMatrix.needsUpdate=true;
 }
 return {root,moving,second,cover,coverHinge,material,inspectionWall,sieveWindow,grains,animateBed};
}
