import * as THREE from 'three';
import {createPharmaStainless} from '../../production-kit/pharmaStainless';
import {TRAIN,TRANSFER_HOSE,ACCEPT_PATH,REJECT_PATH,BRIDGE_PATH,sampleDeduster,samplePolyline} from './processTrainPaths';
import type {Point3} from './processTrainPaths';

/** Source-scaled conceptual equipment; no process values, scoring or transport. */
export function createProcessTrain() {
  const root=new THREE.Group();root.name='Golden process train';
  root.userData={contentValidation:'CONTENT_VALIDATION_REQUIRED',visualOnly:true};
  const steel=createPharmaStainless('PHARMA_STAINLESS_SATIN'),edge=createPharmaStainless('PHARMA_STAINLESS_POLISHED');
  const contact=createPharmaStainless('PHARMA_CONTACT_SURFACE'),trim=createPharmaStainless('PHARMA_STRUCTURAL_METAL');
  const seal=new THREE.MeshStandardMaterial({color:'#34464b',roughness:.8});
  const glass=new THREE.MeshStandardMaterial({color:'#c5d5d8',transparent:true,opacity:.14,depthWrite:false,roughness:.25,side:THREE.DoubleSide});
  const tablet=new THREE.MeshStandardMaterial({color:'#eeeae0',roughness:.6});
  const materials=[steel,edge,contact,trim,seal,glass,tablet];
  const buffers:THREE.BufferGeometry[]=[];
  const geometry=<T extends THREE.BufferGeometry>(g:T)=>{buffers.push(g);return g;};
  const box=geometry(new THREE.BoxGeometry(1,1,1));
  const cyl=geometry(new THREE.CylinderGeometry(1,1,1,24));
  function part(name:string,g:THREE.BufferGeometry,material:THREE.Material,pos:Point3,scale:Point3,parent=root){
    const mesh=new THREE.Mesh(g,material);mesh.name=name;mesh.position.set(...pos);mesh.scale.set(...scale);
    mesh.castShadow=material!==glass;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  const cube=(name:string,p:Point3,s:Point3,m:THREE.Material=steel,parent=root)=>part(name,box,m,p,s,parent);
  function pipe(name:string,a:Point3,b:Point3,r:number,m:THREE.Material=steel,parent=root){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),vector=end.clone().sub(start);
    const mesh=part(name,cyl,m,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[r,vector.length(),r],parent);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vector.normalize());return mesh;
  }
  function chute(name:string,a:Point3,b:Point3,parent=root){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),d=end.clone().sub(start),length=d.length();
    const g=new THREE.Group();g.name=name;g.position.copy(start.add(end).multiplyScalar(.5));
    g.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),d.normalize());parent.add(g);
    cube('Product contact trough',[0,-.022,0],[length,.028,.15],contact,g);
    for(const z of [-.078,.078])cube('Chute lip',[0,.014,z],[length,.056,.012],edge,g);
    return g;
  }
  const transfer=new THREE.Group();transfer.name='Closed granule transfer';root.add(transfer);
  const hoseCurve=new THREE.CatmullRomCurve3(TRANSFER_HOSE.map(p=>new THREE.Vector3(...p)));
  part('Sanitary transfer hose',geometry(new THREE.TubeGeometry(hoseCurve,36,.047,8,false)),seal,[0,0,0],[1,1,1],transfer);
  pipe('Source outlet coupling',TRAIN.sourceOutlet,[-3.25,.33,-1.55],.058,edge,transfer);
  part('Vacuum material receiver',cyl,steel,TRAIN.receiverCenter,[.23,.36,.23],transfer);
  const cone=geometry(new THREE.CylinderGeometry(.23,.058,.18,24));
  part('Receiver conical outlet',cone,steel,[-1.101,2.75,-1.3424],[1,1,1],transfer);
  part('Receiver top flange',cyl,edge,[-1.101,3.212,-1.3424],[.25,.025,.25],transfer);
  pipe('Receiver pickup nozzle',[-1.30,2.90,-1.45],TRAIN.receiverInlet,.057,edge,transfer);
  pipe('Closed receiver-to-hopper outlet',TRAIN.receiverOutlet,TRAIN.hopperTop,.058,steel,transfer);
  for(const y of [2.665,2.52])part('Sanitary outlet clamp',cyl,edge,[-1.101,y,-1.3424],[.077,.026,.077],transfer);
  // Receiver mount returns to the press frame; no decorative floating vessel.
  for(const x of [-1.48,-.72]){
    pipe('Receiver support mast',[x,2.08,-1.65],[x,3.16,-1.65],.026,trim,transfer);
    pipe('Receiver mounting arm',[x,2.87,-1.65],[-1.101,2.87,-1.3424],.021,steel,transfer);
  }
  // A separate utility line behind the material receiver: conceptual vacuum exhaust, not a pump/liquid hose.
  const utility=new THREE.CatmullRomCurve3([new THREE.Vector3(-1.101,3.23,-1.3424),new THREE.Vector3(-1.12,3.24,-2.2),new THREE.Vector3(-2.02,2.65,-3.87)]);
  part('Receiver utility line',geometry(new THREE.TubeGeometry(utility,18,.025,6,false)),trim,[0,0,0],[1,1,1],transfer);
  cube('Receiver utility wall connection',[-2.02,2.65,-3.87],[.23,.26,.09],steel,transfer);

  const deduster=new THREE.Group();deduster.name='Transparent Tablet Deduster';root.add(deduster);
  part('Deduster drive base',cyl,steel,[1.3,.72,-1.02],[.28,.27,.28],deduster);
  pipe('Deduster support',[1.3,.12,-1.02],[1.3,.70,-1.02],.075,trim,deduster);
  cube('Deduster foot',[1.3,.07,-1.02],[.66,.06,.62],steel,deduster);
  const window=geometry(new THREE.CylinderGeometry(.28,.28,.99,28,1,true));
  part('Single transparent viewing sleeve',window,glass,[1.3,1.51,-1.02],[1,1,1],deduster);
  for(const y of [1.005,2.015])part('Deduster closure flange',cyl,edge,[1.3,y,-1.02],[.295,.045,.295],deduster);
  pipe('Deduster central spine',[1.3,1.03,-1.02],[1.3,1.97,-1.02],.026,trim,deduster);
  const positions:number[]=[],indices:number[]=[];
  for(let i=0;i<=112;i++){
    const p=sampleDeduster(i/112),a=Math.PI+i/112*7*Math.PI;
    for(const offset of [-.045,.045])positions.push(p[0]+Math.cos(a)*offset,p[1]-.012,p[2]+Math.sin(a)*offset);
    if(i<112){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}
  }
  const ribbon=geometry(new THREE.BufferGeometry());ribbon.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  ribbon.setIndex(indices);ribbon.computeVertexNormals();
  part('Continuous helical tablet track',ribbon,contact,[0,0,0],[1,1,1],deduster);
  for(const angle of [Math.PI*.18,Math.PI*.9,Math.PI*1.55]){
    const x=1.3+Math.cos(angle)*.286,z=-1.02+Math.sin(angle)*.286;
    pipe('Sleeve frame tie',[x,1.00,z],[x,2.025,z],.011,steel,deduster);
  }
  chute('Press-to-deduster inlet',TRAIN.pressOutlet,TRAIN.dedusterInlet,deduster);
  pipe('Deduster dust connection',[1.3,.84,-1.18],[1.3,.84,-1.55],.04,edge,deduster);
  const dustCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(1.3,.84,-1.5),new THREE.Vector3(1.3,.65,-2.6),new THREE.Vector3(1.3,1.1,-3.87)]);
  part('Deduster extraction hose',geometry(new THREE.TubeGeometry(dustCurve,20,.036,8,false)),seal,[0,0,0],[1,1,1],deduster);
  cube('Deduster extraction connection',[1.3,1.1,-3.87],[.20,.22,.09],steel,deduster);

  const detector=new THREE.Group();detector.name='Pharma Tablet Metal Detector';root.add(detector);
  chute('Deduster-to-detector gravity chute',TRAIN.dedusterOutlet,TRAIN.detectorEntry,detector);
  // Open compact aperture around the gravity path: no solid box occluding tablets, no conveyor/silo.
  const head=new THREE.Group();head.name='Metal detection aperture';head.position.set(...TRAIN.detectorEntry);
  head.rotation.z=-.47;detector.add(head);
  cube('Aperture upper beam',[0,.155,0],[.24,.065,.36],steel,head);
  cube('Aperture lower beam',[0,-.155,0],[.24,.065,.36],steel,head);
  for(const z of [-.15,.15])cube('Aperture side',[0,0,z],[.24,.25,.065],steel,head);
  chute('Detection product path',TRAIN.detectorEntry,TRAIN.diverter,detector);
  const diverter=cube('Read-only diverter gate',TRAIN.diverter,[.11,.016,.14],trim,detector);
  diverter.userData={visualOnly:true,futureScenarioHook:'rejectPresentation',officialDecision:false};
  chute('ACCEPT outlet',TRAIN.diverter,TRAIN.acceptInlet,detector);
  chute('REJECT outlet (inactive)',TRAIN.diverter,TRAIN.rejectInlet,detector);
  pipe('Detector pedestal',[2.35,.12,-1.21],[2.35,1.40,-1.21],.037,trim,detector);
  cube('Detector base',[2.35,.08,-1.21],[.65,.045,.46],steel,detector);
  cube('Detector controller',[2.38,1.37,-.75],[.34,.26,.095],trim,detector);
  cube('Detector screen',[2.38,1.37,-.698],[.27,.18,.012],seal,detector);
  const samples=geometry(new THREE.CylinderGeometry(.024,.024,.009,12));
  const tablets=new THREE.InstancedMesh(samples,tablet,30);tablets.name='Visual process tablet samples';tablets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(tablets);
  const pose=new THREE.Object3D();let phase=0;
  function update(){
    for(let i=0;i<30;i++){
      const t=(phase+(i%10)/10)%1;
      const p=i<10?samplePolyline(BRIDGE_PATH,t):i<20?sampleDeduster(t):samplePolyline(ACCEPT_PATH,t);
      pose.position.set(...p);pose.rotation.set(0,0,0);pose.updateMatrix();tablets.setMatrixAt(i,pose.matrix);
    }
    tablets.instanceMatrix.needsUpdate=true;tablets.computeBoundingSphere();
  }
  update();
  return {root,tablets,diverter,updatePhase:(delta:number)=>{phase=(phase+delta*.12)%1;update();},get phase(){return phase;},
    dispose:()=>{buffers.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());tablets.dispose();}};
}
/** Motion contract is independent of whether the visual asset is GLB or legacy geometry. */
export function advanceProcessTrain(model:{updatePhase:(delta:number)=>void},delta:number,status:string){
  if(status!=='RUNNING'||!Number.isFinite(delta)||delta<=0)return false;
  model.updatePhase(Math.min(delta,.1));return true;
}
