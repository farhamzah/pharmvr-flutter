import {useEffect, useMemo, useRef, type Ref} from 'react';
import {useFrame} from '@react-three/fiber';
import {RoundedBox, Text} from '@react-three/drei';
import * as THREE from 'three';
import {isPresentationPaused} from '../../features/player-resume-r01/presentationPause';

export type TabletTestDemo={
 powered:boolean;
 sample:boolean;
 sampleUsed:boolean;
 running:boolean;
 paused:boolean;
 onCommand?:(action:'load'|'start'|'stop')=>void;
};

export function tabletDemoPaused(demo:TabletTestDemo){
 return demo.paused||isPresentationPaused()||document.hidden;
}

export function tabletDemoStatus(demo:TabletTestDemo){
 if(!demo.powered)return 'DAYA MATI';
 if(demo.running)return 'UJI SIMULASI';
 if(demo.sampleUsed)return 'GANTI SAMPEL';
 return demo.sample?'SAMPEL SIAP':'SIAGA';
}

export type TabletDemoClock={seconds:number;running:boolean};

export function advanceTabletDemo(clock:TabletDemoClock,demo:TabletTestDemo,delta:number){
 if(!demo.sampleUsed||demo.running&&!clock.running)clock.seconds=0;
 clock.running=demo.running;
 if(demo.running)clock.seconds+=Math.min(delta,.08);
 return clock.seconds;
}

type BeakerProfile = [radius: number, height: number][];

function formBeaker(profile: BeakerProfile) {
  const glass = new THREE.LatheGeometry(
    profile.map(([radius, height]) => new THREE.Vector2(radius, height)),
    64,
  );
  const vertices = glass.getAttribute('position');
  const spoutAngle = -Math.PI / 3;
  for (let i = 0; i < vertices.count; i += 1) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const z = vertices.getZ(i);
    const radius = Math.hypot(x, z);
    if (y <= 0.15 || radius < 0.07) continue;
    const alignment = (x * Math.sin(spoutAngle) + z * Math.cos(spoutAngle)) / radius;
    const shoulder = THREE.MathUtils.smoothstep(alignment, 0.88, 1);
    const flare = shoulder * THREE.MathUtils.smoothstep(y, 0.15, 0.19);
    const scale = 1 + 0.017 * flare / radius;
    vertices.setXYZ(i, x * scale, y - 0.004 * flare, z * scale);
  }
  glass.computeVertexNormals();
  return glass;
}

export function DemoDisintegrationBeaker({surfaceRef}: {surfaceRef: Ref<THREE.Mesh>}) {
  const [wall, rim] = useMemo(() => [
    formBeaker([
      [0, 0], [0.068, 0], [0.077, 0.003], [0.081, 0.009],
      [0.082, 0.021], [0.082, 0.176], [0.083, 0.192],
      [0.079, 0.192], [0.078, 0.176], [0.078, 0.021],
      [0.076, 0.015], [0.068, 0.011], [0, 0.011],
    ]),
    formBeaker([
      [0.083, 0.187], [0.086, 0.189], [0.087, 0.192],
      [0.085, 0.195], [0.081, 0.196], [0.078, 0.194],
      [0.077, 0.191], [0.079, 0.188], [0.083, 0.187],
    ]),
  ], []);
  useEffect(() => () => { wall.dispose(); rim.dispose(); }, [wall, rim]);

  return (
    <group position={[0, 0.015, 0]} name="QC.Demo.Disintegration.Beaker">
      <mesh geometry={wall} renderOrder={3}>
        <meshPhysicalMaterial color="#b5e2e8" transparent opacity={0.14} depthWrite={false}
          roughness={0.16} clearcoat={0.8} clearcoatRoughness={0.12} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={rim} renderOrder={4}>
        <meshStandardMaterial color="#87bdc8" transparent opacity={0.78} depthWrite={false}
          roughness={0.17} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4}>
        <torusGeometry args={[0.076, 0.0028, 8, 64]} />
        <meshStandardMaterial color="#6396a5" transparent opacity={0.59} depthWrite={false} roughness={0.21} />
      </mesh>

      <mesh position={[0, 0.075, 0]} renderOrder={2}>
        <cylinderGeometry args={[0.0775, 0.0775, 0.128, 64, 1, true]} />
        <meshStandardMaterial color="#79b9cb" transparent opacity={0.17} depthWrite={false} roughness={0.23} />
      </mesh>
      <mesh ref={surfaceRef} position={[0, 0.139, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <circleGeometry args={[0.0776, 64]} />
        <meshStandardMaterial color="#add6df" transparent opacity={0.27} depthWrite={false} roughness={0.20} />
      </mesh>
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
        <torusGeometry args={[0.077, 0.0015, 8, 64]} />
        <meshStandardMaterial color="#78aebb" transparent opacity={0.72} depthWrite={false} roughness={0.22} />
      </mesh>

      {/* Scale printed on the curved wall. */}
      <group rotation={[0, 0.40, 0]}>
        {[0.040, 0.055, 0.070, 0.085, 0.100, 0.115, 0.130, 0.145].map((y, index) => (
          <group key={y} position={[0, y, 0]}>
            <mesh position={[0, 0, 0.0828]}>
              <planeGeometry args={[index % 2 === 0 ? 0.007 : 0.014, 0.0016]} />
              <meshBasicMaterial color="#294f65" />
            </mesh>
            {index % 2 === 1 && (
              <Text position={[0.013, 0, 0.082]} fontSize={0.009} anchorX="left" color="#294f65">
                {(index + 1) * 100}
              </Text>
            )}
          </group>
        ))}
        <Text position={[0.015, 0.166, 0.082]} fontSize={0.010} anchorX="left" color="#294f65">mL</Text>
      </group>
    </group>
  );
}

export function DemoHardnessChamber({demo}:{demo:TabletTestDemo}){
 const jaw=useRef<THREE.Group>(null),whole=useRef<THREE.Mesh>(null),broken=useRef<THREE.Group>(null);
 const clock=useRef<TabletDemoClock>({seconds:0,running:false});
 useFrame((_,delta)=>{
  if(tabletDemoPaused(demo)||!jaw.current||!whole.current||!broken.current)return;
  const previous=clock.current.seconds;
  const time=advanceTabletDemo(clock.current,demo,delta);
  const approach=THREE.MathUtils.smoothstep(time,0,1.2);
  const retract=THREE.MathUtils.smoothstep(time,1.55,2.3);
  const fracture=THREE.MathUtils.smoothstep(time,1.2,1.6);
  jaw.current.position.x=-.149+.19*(approach-retract);
  whole.current.visible=demo.sample&&time<1.2;
  broken.current.visible=demo.sample&&time>=1.2;
  broken.current.children[0].position.set(-.043*retract,.003*fracture,.018*fracture);
  broken.current.children[1].position.z=-.014*fracture;
  broken.current.children[0].rotation.x=.28*fracture;
  broken.current.children[1].rotation.x=-.34*fracture;
  if(demo.running&&previous<2.3&&time>=2.3)demo.onCommand?.('stop');
 });
 return <group position={[0,.139,0]} name="QC.Demo.Hardness.Chamber">
  <RoundedBox args={[.41,.025,.226]} radius={.008}><meshStandardMaterial color="#35505c" metalness={.35} roughness={.47}/></RoundedBox>
  <RoundedBox args={[.34,.014,.138]} position={[0,.019,.013]} radius={.006}><meshStandardMaterial color="#afbec3" metalness={.62} roughness={.4}/></RoundedBox>
  <mesh position={[0,.061,-.099]}><boxGeometry args={[.38,.097,.008]}/><meshStandardMaterial color="#5b8d9e" transparent opacity={.4} depthWrite={false} roughness={.28}/></mesh>
  <mesh position={[.147,.052,.014]}><boxGeometry args={[.112,.056,.077]}/><meshStandardMaterial color="#61747e" metalness={.7} roughness={.32}/></mesh>
  <RoundedBox args={[.022,.072,.084]} position={[.101,.056,.014]} radius={.005}><meshStandardMaterial color="#d9e4e7" metalness={.52} roughness={.28}/></RoundedBox>
  <group ref={jaw} position={[-.149,.056,.014]} name="QC.Demo.Hardness.MovingJaw">
   <mesh position={[-.037,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.017,.017,.076,20]}/><meshStandardMaterial color="#adbfc7" metalness={.63} roughness={.31}/></mesh>
   <RoundedBox args={[.022,.072,.084]} radius={.005}><meshStandardMaterial color="#dce7e9" metalness={.52} roughness={.28}/></RoundedBox>
  </group>
  <group position={[.071,.031,.014]}>
   <mesh ref={whole} visible={demo.sample} name="QC.Demo.Hardness.Tablet"><cylinderGeometry args={[.018,.018,.009,24]}/><meshStandardMaterial color="#fff1d3" roughness={.65}/></mesh>
   <group ref={broken} visible={false} name="QC.Demo.Hardness.Fracture">
    {[0,Math.PI].map(angle=><mesh key={angle}><cylinderGeometry args={[.018,.018,.009,12,1,false,angle,Math.PI]}/><meshStandardMaterial color="#fff1d3" roughness={.66} side={THREE.DoubleSide}/></mesh>)}
   </group>
  </group>
 </group>;
}

export function DemoFriabilityDrum({demo}:{demo:TabletTestDemo}){
 const drum=useRef<THREE.Group>(null),tablets=useRef<THREE.Group>(null);
 const clock=useRef<TabletDemoClock>({seconds:0,running:false});
 useFrame((_,delta)=>{
  if(tabletDemoPaused(demo)||!drum.current||!tablets.current)return;
  const turns=advanceTabletDemo(clock.current,demo,delta)*.43;
  drum.current.rotation.z=-turns*Math.PI*2;
  tablets.current.children.forEach((tablet,index)=>{
   const phase=(turns+index*.026)%1,lift=Math.min(phase/.63,1),fall=Math.max((phase-.63)/.37,0);
   const angle=-Math.PI/2-lift*Math.PI;
   const spread=index*.004;
   tablet.position.set(Math.cos(angle)*.145+.072*fall+.025*spread,Math.sin(angle)*(.147-spread)-.285*fall*fall,(index%3-1)*.033);
   tablet.rotation.set(fall*2.5+index*.35,0,lift*.9);
  });
 });
 return <group position={[0,.36,0]} name="QC.Demo.Friability.Assembly">
  <RoundedBox args={[.22,.248,.105]} position={[0,-.105,-.07]} radius={.022}><meshStandardMaterial color="#526672" roughness={.61}/></RoundedBox>
  <mesh rotation={[Math.PI/2,0,0]} position={[0,0,.022]}><cylinderGeometry args={[.024,.024,.139,24]}/><meshStandardMaterial color="#a9b9bd" metalness={.65} roughness={.37}/></mesh>
  <group ref={drum} name="QC.Demo.Friability.Drum">
   <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.202,.202,.134,44,1,true]}/><meshStandardMaterial color="#6bafc7" transparent opacity={.23} depthWrite={false} side={THREE.DoubleSide} roughness={.28}/></mesh>
   {[-.07,.07].map(z=><mesh key={z} position={[0,0,z]}><torusGeometry args={[.202,.007,8,48]}/><meshStandardMaterial color="#527d8d" metalness={.26} roughness={.38}/></mesh>)}
   <mesh position={[0,0,-.068]}><circleGeometry args={[.198,44]}/><meshStandardMaterial color="#99bac6" transparent opacity={.20} depthWrite={false} roughness={.45}/></mesh>
   <mesh position={[0,0,.069]}><circleGeometry args={[.198,44]}/><meshStandardMaterial color="#a2d3e4" transparent opacity={.1} depthWrite={false} roughness={.25}/></mesh>
   <RoundedBox args={[.125,.017,.116]} position={[0,-.144,0]} rotation={[0,0,-.2]} radius={.006}><meshStandardMaterial color="#4d8c9f" roughness={.37}/></RoundedBox>
   {[0,1,2].map(index=><mesh key={index} position={[.177*Math.cos(index*2.094),.177*Math.sin(index*2.094),.074]}><sphereGeometry args={[.008,10,8]}/><meshStandardMaterial color="#819ba3" metalness={.48} roughness={.38}/></mesh>)}
  </group>
  <group ref={tablets} visible={demo.sample} name="QC.Demo.Friability.Tablets">
   {[0,1,2,3,4,5].map(index=><mesh key={index}><cylinderGeometry args={[.012,.012,.006,14]}/><meshStandardMaterial color="#fff0c9" roughness={.65}/></mesh>)}
  </group>
 </group>;
}

