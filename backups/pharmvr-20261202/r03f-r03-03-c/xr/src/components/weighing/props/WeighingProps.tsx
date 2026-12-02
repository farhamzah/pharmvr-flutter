import {useRoomEquipment} from '../../production-kit/roomEquipmentPreview';
import React, { useRef } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import * as THREE from 'three';
import { useWeighingStore, MATERIALS } from '../../../stores/useWeighingStore';
import { InteractiveObject } from '../../common/interaction/InteractiveObject';
import { globalPinchPoints } from '../HandTrackingManager';
import {balanceReading,balanceStability,formatBalanceMass} from '../balancePractice';
import {BalanceDraftShield,BalanceTarget,type BalanceModelControls} from './BalancePracticeModel';

function BrushedBenchTop() {
  const texture=React.useMemo(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=32;
    canvas.height=256;
    const ctx=canvas.getContext('2d');
    if(!ctx)return null;
    for(let y=0;y<canvas.height;y++){
      const shade=135+Math.round(24*Math.sin(y*21.7)+15*Math.sin(y*47.3));
      ctx.fillStyle='rgb('+shade+','+shade+','+shade+')';
      ctx.fillRect(0,y,canvas.width,1);
    }
    const map=new THREE.CanvasTexture(canvas);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.repeat.set(1,2);
    return map;
  },[]);
  React.useEffect(()=>()=>texture?.dispose(),[texture]);
  return <RoundedBox args={[1.8,.08,.8]} position={[0,.85,0]} radius={.021} smoothness={3} castShadow receiveShadow name="LGTC.Weighing.StainlessTop">
    <meshStandardMaterial color="#b9c7cc" metalness={.80} roughness={.60} roughnessMap={texture}/>
  </RoundedBox>;
}

export const WeighingTable: React.FC<{stainless?:boolean}> = ({stainless=false}) => {
  return (
    <group position={[0, 0, 0]}>
      {stainless?<BrushedBenchTop/>:<mesh position={[0,0.85,0]} receiveShadow>
        <boxGeometry args={[1.8,0.08,0.8]}/>
        <meshStandardMaterial color="#334155" roughness={.48} metalness={.05}/>
      </mesh>}
      {stainless&&<RoundedBox args={[1.68,.055,.69]} position={[0,.80,0]} radius={.008} smoothness={2}>
        <meshStandardMaterial color="#88999f" metalness={.72} roughness={.42}/>
      </RoundedBox>}
      {[[-0.8, 0, -0.3], [0.8, 0, -0.3], [-0.8, 0, 0.3], [0.8, 0, 0.3]].map((pos, i) => (
        <mesh key={i} position={[pos[0], 0.4, pos[2]]} castShadow>
          <boxGeometry args={[0.07, 0.78, 0.07]} />
          <meshStandardMaterial color={stainless?'#a8b8bf':'#64748b'} metalness={stainless?.74:.12} roughness={stainless?.39:.68}/>
        </mesh>
      ))}
      {stainless&&[-.30,.30].flatMap(z=>[-.8,.8].map(x=><RoundedBox key={x+':'+z} args={[.09,.027,.09]} position={[x,.017,z]} radius={.007} smoothness={2}>
        <meshStandardMaterial color="#3c4c52" roughness={.65}/>
      </RoundedBox>))}
    </group>
  );
};

export function WeighingDemoBoat({portion=0}:{portion?:number}) {
  const height=Math.min(1,portion),spread=.32+Math.sqrt(height)*.64;
  return <group name="LGTC.Weighing.Boat">
    <RoundedBox args={[.142,.007,.142]} position={[0,.004,0]} radius={.003} smoothness={2}>
      <meshStandardMaterial color="#e6e5d8" roughness={.58}/>
    </RoundedBox>
    {[1,-1].map(side=><group key={side}>
      <RoundedBox args={[.007,.033,.148]} position={[side*.077,.020,0]} rotation={[0,0,-side*.32]} radius={.0028} smoothness={2}>
        <meshStandardMaterial color="#f2efe5" roughness={.62}/>
      </RoundedBox>
      <RoundedBox args={[.154,.033,.007]} position={[0,.020,side*.077]} rotation={[side*.32,0,0]} radius={.0028} smoothness={2}>
        <meshStandardMaterial color="#f2efe5" roughness={.62}/>
      </RoundedBox>
      <RoundedBox args={[.008,.006,.163]} position={[side*.083,.036,0]} radius={.0028} smoothness={2}>
        <meshStandardMaterial color="#fffdf4" roughness={.47}/>
      </RoundedBox>
      <RoundedBox args={[.164,.006,.008]} position={[0,.036,side*.083]} radius={.0028} smoothness={2}>
        <meshStandardMaterial color="#fffdf4" roughness={.47}/>
      </RoundedBox>
    </group>)}
    {height>0&&<mesh name="LGTC.Weighing.Powder" position={[0,.010,0]} scale={[spread,.09+height*.31,spread*.87]}>
      <sphereGeometry args={[.061,18,10]}/><meshStandardMaterial color="#e9ddbb" roughness={.98}/>
    </mesh>}
  </group>;
}

export const PrecisionScale: React.FC<{demo?:BalanceModelControls}> = ({demo}) => {
  const { 
    currentWeight, tareScale, togglePower, isPoweredOn:roomPowered,
    weighBoatPlaced:roomBoat, placeWeighBoat, isTared
  } = useRoomEquipment(useWeighingStore);
  const { controllers } = useXR();
  const isPoweredOn=demo?.state.powered??roomPowered,weightOnPan=demo?.state.boatOnPan??roomBoat;
  const analytical=demo?.kind==='analytical',panScale=analytical ? .70 : 1;
  
  const powerBtnMeshRef = useRef<THREE.Mesh>(null);
  const tareBtnMeshRef = useRef<THREE.Mesh>(null);
  // Formed stainless pan: the original upper weighing surface stays at local Y=0.085.
  const panProfile = React.useMemo(() => [
    new THREE.Vector2(0, 0.006), new THREE.Vector2(0.119, 0.006),
    new THREE.Vector2(0.127, 0.009), new THREE.Vector2(0.13, 0.012),
    new THREE.Vector2(0.129, 0.015), new THREE.Vector2(0, 0.015),
  ], []);

  useFrame(() => {
    if(demo)return;
    // Hand Poke Detection for Buttons
    controllers.forEach(c => {
      if (!c.inputSource || !c.hand) return;
      const hand = c.inputSource.hand;
      if (!hand) return;
      
      const indexTip = c.hand.children.find(child => child.name === 'index-finger-tip');
      if (indexTip) {
        const tipPos = new THREE.Vector3().setFromMatrixPosition(indexTip.matrixWorld);
        
        if (powerBtnMeshRef.current) {
          const btnPos = new THREE.Vector3().setFromMatrixPosition(powerBtnMeshRef.current.matrixWorld);
          if (tipPos.distanceTo(btnPos) < 0.05) {
            (powerBtnMeshRef.current.material as THREE.MeshStandardMaterial).emissive.set("#ffffff");
            (powerBtnMeshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3;
          } else {
            (powerBtnMeshRef.current.material as THREE.MeshStandardMaterial).emissive.set("#000000");
          }
        }

        if (tareBtnMeshRef.current) {
          const btnPos = new THREE.Vector3().setFromMatrixPosition(tareBtnMeshRef.current.matrixWorld);
          if (tipPos.distanceTo(btnPos) < 0.05) {
            (tareBtnMeshRef.current.material as THREE.MeshStandardMaterial).emissive.set("#ffffff");
            (tareBtnMeshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3;
          } else {
            (tareBtnMeshRef.current.material as THREE.MeshStandardMaterial).emissive.set("#000000");
          }
        }
      }
    });
  });

  const pan=demo&&!analytical?<RoundedBox name="LGTC.Weighing.Pan" args={[.370,.021,.266]} position={[0,.075,.006]} radius={.010} smoothness={3} castShadow receiveShadow>
    <meshStandardMaterial color="#bac8ce" metalness={.86} roughness={.28}/>
  </RoundedBox>:<group position={[0,.07,.02]} scale={[panScale,1,panScale]} name="LGTC.Weighing.Pan">
    <mesh castShadow receiveShadow>
      <latheGeometry args={[panProfile,48]}/>
      <meshStandardMaterial color="#a3b0b6" metalness={.82} roughness={.32}/>
    </mesh>
    <mesh position={[0,.0152,0]}>
      <cylinderGeometry args={[.126,.126,.0008,48]}/>
      <meshStandardMaterial color="#c5cdd0" metalness={.78} roughness={.42}/>
    </mesh>
  </group>;
  return (
    <group position={[0, 0.94, 0.1]} name={demo?'LGTC.Weighing.Scale.'+demo.kind:undefined}>
      {/* Original footprint, pan and world anchor retained; only the instrument shell is detailed. */}
      <RoundedBox args={[0.55, 0.074, 0.38]} radius={0.018} smoothness={2} bevelSegments={2} position={[0, 0.021, 0]} receiveShadow castShadow>
        <meshStandardMaterial color={analytical?'#e2ebed':demo?'#c8d3d7':'#bcc5c8'} roughness={demo?.34:.42} metalness={demo?.43:.28}/>
      </RoundedBox>
      <RoundedBox args={[0.532, 0.028, 0.366]} radius={0.009} smoothness={2} bevelSegments={2} position={[0, -0.027, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#414c54" roughness={0.65} metalness={0.18} />
      </RoundedBox>
      {/* Leveling supports finish at the existing bench surface; no new collision volume. */}
      {[-0.215, 0.215].flatMap(x => [-0.135, 0.135].map(z => (
        <mesh key={`${x}:${z}`} position={[x, -0.0455, z]} castShadow>
          <cylinderGeometry args={[0.022, 0.025, 0.009, 16]} />
          <meshStandardMaterial color="#263039" roughness={0.8} metalness={0.05} />
        </mesh>
      )))}
      {demo&&<group>
        <RoundedBox args={[.542,.012,.371]} position={[0,.052,0]} radius={.004} smoothness={2}>
          <meshStandardMaterial color={analytical?'#748790':'#45606a'} metalness={.57} roughness={.36}/>
        </RoundedBox>
        {[-1,1].map(side=><group key={side} position={[side*.275,.014,-.078]}>
          {[-.056,-.032,-.008,.016,.04].map(z=><RoundedBox key={z} args={[.003,.013,.013]} position={[0,0,z]} radius={.0014} smoothness={1}>
            <meshStandardMaterial color="#334b55" roughness={.6}/>
          </RoundedBox>)}
        </group>)}
      </group>}
      <mesh position={[0, 0.067, 0.02]}>
        <cylinderGeometry args={[0.07, 0.075, 0.022, 24]} />
        <meshStandardMaterial color="#303b43" roughness={0.62} metalness={0.15} />
      </mesh>
      {analytical&&<BalanceDraftShield demo={demo}/>}
      {demo?<BalanceTarget demo={demo} action="load" label={weightOnPan?'Angkat wadah':'Letakkan wadah'}>{pan}</BalanceTarget>:
        <InteractiveObject onSelect={placeWeighBoat} type="target">{pan}</InteractiveObject>}
      {weightOnPan&&!demo&&<group position={[0,0.12,0.02]}>
          <mesh castShadow><boxGeometry args={[0.16, 0.06, 0.16]} /><meshStandardMaterial color="#ffffff" /></mesh>
          {currentWeight > 0 && isPoweredOn && (
            <mesh position={[0, 0.035, 0]}><cylinderGeometry args={[0.07, 0.07, 0.01, 16]} /><meshStandardMaterial color="#f8fafc" /></mesh>
          )}
        </group>}
      {demo&&<group position={[-.195,.062,.115]}>
        <mesh><cylinderGeometry args={[.022,.022,.005,20]}/><meshStandardMaterial color="#354a4e" metalness={.35} roughness={.3}/></mesh>
        <mesh position={[0,.004,0]}><cylinderGeometry args={[.017,.017,.004,20]}/><meshStandardMaterial color="#c2d79d" roughness={.20}/></mesh>
        <mesh position={[0,.006,0]}><sphereGeometry args={[.006,12,8]}/><meshStandardMaterial color="#f0f4dc" roughness={.18}/></mesh>
      </group>}
      <group position={demo?[0,-.003,.228]:[0,0,.191]} rotation={[demo?-.35:-.40,0,0]}>
        <RoundedBox args={[0.35, 0.11, 0.02]} radius={0.006} smoothness={2} bevelSegments={2}>
          <meshStandardMaterial color={demo?'#26333a':'#34424d'} roughness={demo?.34:.56} metalness={demo?.44:.2}/>
        </RoundedBox>
        <mesh position={[0, 0.007, 0.0105]}>
          <planeGeometry args={[0.316, 0.076]} />
          <meshStandardMaterial color={isPoweredOn ? '#102b30' : '#132027'} roughness={0.23} metalness={0.08} />
        </mesh>
        <Text name={demo?'LGTC.Weighing.Display':undefined} position={[0,demo ? .016 : .008,.012]} fontSize={0.038} color={isPoweredOn ? "#b3f4df" : "#a2afb5"} fontWeight="bold">
          {isPoweredOn
            ? demo
              ? formatBalanceMass(demo.kind,balanceReading(demo.state,demo.kind))
              : isTared ? currentWeight.toFixed(3) + ' g' : '0.000 g'
            : 'OFF'}
        </Text>
        {demo&&<Text position={[-.147,.040,.011]} anchorX="left" fontSize={.0083} color="#cfdee3" fontWeight="bold">PHARMVR</Text>}
        {demo&&<Text position={[.147,.040,.011]} anchorX="right" fontSize={.0083} color="#cfdee3">{analytical?'ANALYTICAL':'PRECISION'}</Text>}
        {demo&&isPoweredOn&&<Text position={[0,-.020,.012]} fontSize={.012} color={balanceStability(demo.state)==='Stabil'?'#8fe8c5':'#ffd9a3'}>
          {demo.state.tare?'NET · ':'GROSS · '}{balanceStability(demo.state)}
        </Text>}
      </group>
      {/* Both keys sit ahead of the pan, rather than partly underneath it. Existing mesh refs drive hand proximity. */}
      {demo ? <group position={[0,.018,.231]}>
        <BalanceTarget demo={demo} action="power" label={isPoweredOn?'Matikan':'Nyalakan'}>
          <RoundedBox name="LGTC.Weighing.Power" args={[.078,.053,.018]} position={[-.225,0,0]} radius={.008} smoothness={2}>
            <meshStandardMaterial color="#35464d" roughness={.52}/>
          </RoundedBox>
          <Text position={[-.225,-.005,.011]} fontSize={.011} color="#ecf6f7" fontWeight="bold">ON/OFF</Text>
          <mesh position={[-.225,.013,.010]}><circleGeometry args={[.0036,12]}/><meshBasicMaterial color={isPoweredOn?'#71e9b3':'#d58c71'}/></mesh>
        </BalanceTarget>
        <BalanceTarget demo={demo} action="tare" label="Tara">
          <RoundedBox name="LGTC.Weighing.Tare" args={[.078,.053,.018]} position={[.225,0,0]} radius={.008} smoothness={2}>
            <meshStandardMaterial color={isPoweredOn?'#296577':'#4f636d'} roughness={.51}/>
          </RoundedBox>
          <Text position={[.225,0,.011]} fontSize={.014} color="#fff" fontWeight="bold">TARA</Text>
        </BalanceTarget>
      </group> : <group position={[0, 0.06, 0.18]}>
        {[-0.15, -0.05].map(x => (
          <RoundedBox key={x} position={[x, -0.003, 0]} args={[0.088, 0.012, 0.058]} radius={0.005} smoothness={2} bevelSegments={1}>
            <meshStandardMaterial color="#29353d" roughness={0.7} metalness={0.12} />
          </RoundedBox>
        ))}
        <InteractiveObject onSelect={togglePower}>
          <mesh ref={powerBtnMeshRef} position={[-0.15, 0, 0]} castShadow>
            <boxGeometry args={[0.08, 0.03, 0.05]} />
            <meshStandardMaterial color={isPoweredOn ? "#227f65" : "#9a4544"} roughness={0.66} />
            <Text position={[0, 0.016, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.012} color="white">ON/OFF</Text>
          </mesh>
        </InteractiveObject>
        <InteractiveObject onSelect={tareScale} enabled={isPoweredOn}>
          <mesh ref={tareBtnMeshRef} position={[-0.05, 0, 0]} castShadow>
            <boxGeometry args={[0.08, 0.03, 0.05]} />
            <meshStandardMaterial color={isPoweredOn ? "#29728b" : "#52606b"} roughness={0.66} />
            <Text position={[0, 0.016, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.012} color="white">TARE</Text>
          </mesh>
        </InteractiveObject>
      </group>}
      {/* Recessed fasteners on the free rear corners; visual only, no new status labels. */}
      {[-0.23, 0.23].map(x => (
        <group key={x} position={[x, 0.0585, -0.145]}>
          <mesh><cylinderGeometry args={[0.006, 0.006, 0.001, 12]} /><meshStandardMaterial color="#697780" metalness={0.7} roughness={0.4} /></mesh>
          <mesh position={[0, 0.0007, 0]}><boxGeometry args={[0.006, 0.0004, 0.001]} /><meshStandardMaterial color="#263139" roughness={0.8} /></mesh>
        </group>
      ))}
    </group>
  );
};

export const MaterialStaging: React.FC = () => {
  const { selectMaterial, selectedMaterial, heldObject, loadScoop } = useRoomEquipment(useWeighingStore);
  return (
    <group position={[-2.3, 0, 0]}>
      {MATERIALS.map((mat, index) => {
        const isSelected = selectedMaterial?.id === mat.id;
        const zPos = -1.0 + index * 1.0;
        return (
          <InteractiveObject key={mat.id} onSelect={() => (heldObject === 'scoop' ? loadScoop() : selectMaterial(mat))}>
            <group position={[0, 0, zPos]}>
              <mesh position={[0, 0.225, 0]} castShadow>
                <boxGeometry args={[0.5, 0.45, 0.4]} />
                <meshStandardMaterial color={isSelected ? "#e2e8f0" : "#f8fafc"} />
              </mesh>
              <mesh position={[0, 0.46, 0]} castShadow><boxGeometry args={[0.52, 0.05, 0.42]} /><meshStandardMaterial color={mat.statusColor} /></mesh>
            </group>
          </InteractiveObject>
        );
      })}
    </group>
  );
};

export const WeighingTools: React.FC = () => {
  const { heldObject, grabObject, scoopLoaded, weighBoatPlaced, leftHandPinching, rightHandPinching, activeHand } = useRoomEquipment(useWeighingStore);
  const scoopRef = useRef<THREE.Group>(null);
  const boatRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const isPinching = activeHand === 'right' ? rightHandPinching : (activeHand === 'left' ? leftHandPinching : false);
    const pinchPoint = activeHand === 'right' ? globalPinchPoints.right : (activeHand === 'left' ? globalPinchPoints.left : null);
    
    // Update Scoop position directly if held
    if (heldObject === 'scoop' && scoopRef.current && pinchPoint) {
      scoopRef.current.position.set(pinchPoint.x, pinchPoint.y - 0.98, pinchPoint.z);
      scoopRef.current.rotation.set(0, 0, 0);
    } else if (scoopRef.current && !heldObject) {
      scoopRef.current.position.set(0.52, 0.06, -0.22);
      scoopRef.current.rotation.set(0, -Math.PI/6, 0);
    }

    // Hand Grab Detection
    if (pinchPoint && isPinching && !heldObject) {
      // Check Scoop Grab
      if (scoopRef.current) {
        const worldPos = new THREE.Vector3().setFromMatrixPosition(scoopRef.current.matrixWorld);
        if (pinchPoint.distanceTo(worldPos) < 0.2) grabObject('scoop');
      }
      // Check Boat Grab
      if (boatRef.current && !weighBoatPlaced) {
        const worldPos = new THREE.Vector3().setFromMatrixPosition(boatRef.current.matrixWorld);
        if (pinchPoint.distanceTo(worldPos) < 0.15) grabObject('weighBoat');
      }
    }
  });

  return (
    <group position={[0, 0.98, 0]}>
      {!weighBoatPlaced && (
        <group ref={boatRef} position={[-0.6, 0, 0.2]}>
          <InteractiveObject onSelect={() => grabObject('weighBoat')}>
            <mesh castShadow>
              <boxGeometry args={[0.15, 0.05, 0.15]} />
              <meshStandardMaterial color="white" transparent opacity={heldObject === 'weighBoat' ? 0.4 : 1} />
            </mesh>
          </InteractiveObject>
        </group>
      )}

      <group ref={scoopRef}>
        <InteractiveObject onSelect={() => grabObject('scoop')}>
          {/* Removed/fixed white floor strip causing pipe-like artifact. */}
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.025, 0.065]} />
            <meshStandardMaterial color="#7c8796" metalness={0.25} roughness={0.58} transparent opacity={heldObject === 'scoop' ? 0.4 : 1} />
          </mesh>
        </InteractiveObject>
        {scoopLoaded && (
          <mesh position={[0.06, 0.02, 0]}><sphereGeometry args={[0.02, 8, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
        )}
      </group>
    </group>
  );
};
