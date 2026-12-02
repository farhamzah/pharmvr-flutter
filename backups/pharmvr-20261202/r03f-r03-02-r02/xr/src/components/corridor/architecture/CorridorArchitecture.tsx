import React, { useEffect, useMemo } from 'react';
import { Plane, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Interactive } from '@react-three/xr';
import { CORRIDOR_COLORS as BASE_COLORS, CORRIDOR_DIMENSIONS, ROOM_LABELS } from '../../../data/corridorConstants';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CovedCorner } from '../../common/architecture/CovedCorner';
import { EnvironmentalMonitoringSet } from '../../common/architecture/EnvironmentalMonitoringSet';
import { StaticSignMount } from '../../production-kit/StaticSignMount';

// Corridor-only finishes. No zone, access or environmental classification is implied.
const CORRIDOR_COLORS = { ...BASE_COLORS, wall: '#e8ece9', floor: '#899b9d',
  covedCorner: '#d8e1dd', door: '#496975', glass: '#6f8992', accent: '#244752' };

/** Shallow sealed joints / door hardware, batched by finish; no collision/route change. */
function CorridorDetailing() {
  const {width,height,length,doorWidth,doorHeight}=CORRIDOR_DIMENSIONS;
  const batches=useMemo(()=>{
    const parts: THREE.BufferGeometry[][]=[[],[],[]];
    const box=(batch:number,size:[number,number,number],at:[number,number,number])=>{
      const g=new THREE.BoxGeometry(...size);g.translate(...at);parts[batch].push(g);
    };
    for(const side of [-1,1]){
      const x=side*(width/2-.018);
      for(let z=4;z>-15;z-=2)box(0,[.012,height-.22,.008],[x,height/2,z]);
      box(0,[.012,.008,length],[x,2.68,-5]);
      box(1,[.028,.045,length],[x,2.9,-5]);
    }
    for(const room of ROOM_LABELS){
      const x=(room.side==='right'?1:-1)*(width/2-.058);
      for(const offset of [-1,1])box(1,[.045,doorHeight+.06,.045],[x,doorHeight/2,room.pos+offset*(doorWidth/2+.025)]);
      box(1,[.045,.045,doorWidth+.095],[x,doorHeight+.02,room.pos]);
      box(1,[.055,.7,doorWidth-.04],[x,.4,room.pos]);
      const hx=x-Math.sign(x)*.065,hz=room.pos+doorWidth*.36;
      box(1,[.035,.26,.028],[hx,1.05,hz]);
      for(const y of [.94,1.16])box(1,[.075,.025,.028],[x-Math.sign(x)*.035,y,hz]);
      // Opaque perimeter of the existing vision panel; no fictitious view through solid wall.
      for(const z of [-.265,.265])box(1,[.025,.73,.02],[x,doorHeight/2+.4,room.pos+z]);
      for(const y of [-.365,.365])box(1,[.025,.02,.55],[x,doorHeight/2+.4+y,room.pos]);
    }
    for(let i=0;i<Math.floor(length/4);i++){
      const z=3-i*4;
      box(1,[1.58,.018,.58],[0,height-.034,z]);
      for(let j=-3;j<=3;j++)box(2,[.35,.008,.012],[0,height-.066,z+1.2+j*.045]);
    }
    return parts.map(list=>{const merged=mergeGeometries(list);list.forEach(g=>g.dispose());return merged;});
  },[width,height,length,doorWidth,doorHeight]);
  useEffect(()=>()=>batches.forEach(g=>g.dispose()),[batches]);
  return <group name="Corridor sealed architectural detailing">
    {batches.map((geometry,i)=><mesh key={i} geometry={geometry}>
      <meshStandardMaterial color={['#a8b8b7','#899a9e','#415961'][i]} roughness={i===1?.48:.8} metalness={i===1?.45:0} envMapIntensity={.35}/>
    </mesh>)}
  </group>;
}

const AirLockEntrance: React.FC = () => {
  const { width, doorWidth, doorHeight } = CORRIDOR_DIMENSIONS;
  return (
    <group position={[0, 0, 5]} rotation={[0, Math.PI, 0]}>
      {/* Wall */}
      <mesh position={[0, 3.0 / 2, 0]}>
        <boxGeometry args={[width, 3.0, 0.1]} />
        <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
      </mesh>
      
      {/* Door */}
      <mesh position={[0, doorHeight / 2, 0.05]}>
        <boxGeometry args={[doorWidth, doorHeight, 0.05]} />
        <meshStandardMaterial color={CORRIDOR_COLORS.door} metalness={0.22} roughness={0.55} envMapIntensity={0.35} />
        {/* Glass window */}
        <mesh position={[0, 0.4, -0.01]}>
          <boxGeometry args={[0.5, 0.7, 0.06]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.glass} metalness={0.35} roughness={0.3} envMapIntensity={0.5} />
        </mesh>
      </mesh>

      {/* Signage */}
      <group position={[0, doorHeight + 0.42, 0.05]}>
        <StaticSignMount
          contractVersion={1}
          shape="box"
          size={[1.7, 0.25, 0.05]}
          finish={{ model: 'standard', color: '#0f172a' }}
        />
        <Text position={[0, 0, 0.03]} fontSize={0.08} color="white" fontWeight="bold">
          FROM AIRLOCK
        </Text>
      </group>
      <group position={[0, doorHeight + 0.16, 0.05]}>
        <mesh>
          <boxGeometry args={[2.05, 0.18, 0.05]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.accent} />
        </mesh>
        <Text position={[0, 0, 0.03]} fontSize={0.055} color="white" fontWeight="bold">
          PERSONNEL AIR LOCK (PAL)
        </Text>
      </group>
      <group position={[0, 0.025, -0.85]} rotation={[-Math.PI / 2, 0, 0]}>
        <Text fontSize={0.16} color="#0f172a" fontWeight="bold" anchorX="center" textAlign="center">
          {'FROM AIRLOCK -> PRODUCTION CORRIDOR'}
        </Text>
      </group>

      {/* Status Indicator */}
      <mesh position={[0, doorHeight + 0.1, 0.05]}>
        <boxGeometry args={[0.1, 0.1, 0.05]} />
        <meshStandardMaterial color="#22c55e" />
      </mesh>

      {/* Environmental Monitoring Set */}
      <EnvironmentalMonitoringSet 
        position={[-doorWidth / 2 - 0.2, 1.55, 0.06]} 
        rotationY={0} 
        dpValue={12} 
        tempValue={22.5} 
        rhValue={50} 
      />

      {/* Educational Panel */}
      <group position={[doorWidth / 2 + 0.5, 1.4, 0.06]}>
        <mesh>
          <planeGeometry args={[0.8, 0.4]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <Text position={[0, 0.1, 0.01]} fontSize={0.05} color="#38bdf8" fontWeight="bold" maxWidth={0.7} textAlign="center">
          AIR LOCK SYSTEM
        </Text>
        <Text position={[0, -0.05, 0.01]} fontSize={0.035} color="#e2e8f0" maxWidth={0.7} textAlign="center">
          Menjaga perbedaan tekanan ruang untuk mengurangi risiko kontaminasi dari luar.
        </Text>
      </group>
    </group>
  );
};

const CorridorJunction: React.FC = () => {
  const { width, height, doorWidth, doorHeight } = CORRIDOR_DIMENSIONS;
  const branchLength = 4;
  
  return (
    <group position={[0, 0, -15]}>
      {/* 1. INTERSECTION FLOOR & CEILING */}
      <mesh position={[0, 0, -width/2]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, width]} />
        <meshStandardMaterial color={CORRIDOR_COLORS.floor} roughness={0.46} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.014, -width/2]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, width]} />
        <meshStandardMaterial color={CORRIDOR_COLORS.floor} roughness={0.46} metalness={0.04} />
      </mesh>
      <mesh position={[0, height, -width/2]} rotation={[Math.PI/2, 0, 0]}>
        <planeGeometry args={[width, width]} />
        <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
      </mesh>
      
      {/* 2. LEFT BRANCH (WEIGHING/MATERIAL) */}
      <group position={[-width/2, 0, -width/2]}>
        {/* Floor */}
        <mesh position={[-branchLength/2, 0, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
          <planeGeometry args={[branchLength, width]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.floor} roughness={0.46} metalness={0.04} />
        </mesh>
        <mesh position={[-branchLength/2, 0.014, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
          <planeGeometry args={[branchLength, width]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.floor} roughness={0.46} metalness={0.04} />
        </mesh>
        {/* Ceiling */}
        <mesh position={[-branchLength/2, height, 0]} rotation={[Math.PI/2, 0, 0]}>
          <planeGeometry args={[branchLength, width]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
        </mesh>
        {/* Back Wall */}
        <mesh position={[-branchLength/2, height/2, -width/2]}>
          <planeGeometry args={[branchLength, height]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
        </mesh>
        {/* Front Wall */}
        <mesh position={[-branchLength/2, height/2, width/2]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[branchLength, height]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
        </mesh>
        {/* End Wall (Door) */}
        <group position={[-branchLength, 0, 0]} rotation={[0, Math.PI/2, 0]}>
          <mesh position={[0, height/2, 0]}>
            <planeGeometry args={[width, height]} />
            <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
          </mesh>
          <mesh position={[0, doorHeight/2, 0.01]}>
            <boxGeometry args={[doorWidth, doorHeight, 0.02]} />
            <meshStandardMaterial color={CORRIDOR_COLORS.door} metalness={0.22} roughness={0.55} envMapIntensity={0.35} />
          </mesh>
        </group>
        {/* Signage Above Entrance (Facing Intersection) */}
        <group position={[0, 2.7, 0]} rotation={[0, Math.PI/2, 0]}>
          <mesh>
            <boxGeometry args={[2.0, 0.3, 0.05]} />
            <meshStandardMaterial color={CORRIDOR_COLORS.accent} />
          </mesh>
          <Text position={[0, 0, 0.03]} fontSize={0.08} color="white" fontWeight="bold">
            MATERIAL FLOW VIEW
          </Text>
        </group>
        {/* Floor Arrow */}
        <Text position={[-branchLength/2, 0.02, 0]} rotation={[-Math.PI/2, 0, Math.PI/2]} fontSize={0.4} color="#facc15" fontWeight="bold">
          FLOW
        </Text>
      </group>

      {/* 3. RIGHT BRANCH (QC/PACKAGING) */}
      <group position={[width/2, 0, -width/2]}>
        {/* Floor */}
        <mesh position={[branchLength/2, 0, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
          <planeGeometry args={[branchLength, width]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.floor} roughness={0.46} metalness={0.04} />
        </mesh>
        <mesh position={[branchLength/2, 0.014, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
          <planeGeometry args={[branchLength, width]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.floor} roughness={0.46} metalness={0.04} />
        </mesh>
        {/* Ceiling */}
        <mesh position={[branchLength/2, height, 0]} rotation={[Math.PI/2, 0, 0]}>
          <planeGeometry args={[branchLength, width]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
        </mesh>
        {/* Back Wall */}
        <mesh position={[branchLength/2, height/2, -width/2]}>
          <planeGeometry args={[branchLength, height]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
        </mesh>
        {/* Front Wall */}
        <mesh position={[branchLength/2, height/2, width/2]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[branchLength, height]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
        </mesh>
        {/* End Wall (Door) */}
        <group position={[branchLength, 0, 0]} rotation={[0, -Math.PI/2, 0]}>
          <mesh position={[0, height/2, 0]}>
            <planeGeometry args={[width, height]} />
            <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
          </mesh>
          <mesh position={[0, doorHeight/2, 0.01]}>
            <boxGeometry args={[doorWidth, doorHeight, 0.02]} />
            <meshStandardMaterial color={CORRIDOR_COLORS.door} metalness={0.22} roughness={0.55} envMapIntensity={0.35} />
          </mesh>
        </group>
        {/* Signage Above Entrance (Facing Intersection) */}
        <group position={[0, 2.7, 0]} rotation={[0, -Math.PI/2, 0]}>
          <mesh>
            <boxGeometry args={[2.0, 0.3, 0.05]} />
            <meshStandardMaterial color={CORRIDOR_COLORS.accent} />
          </mesh>
          <Text position={[0, 0, 0.03]} fontSize={0.08} color="white" fontWeight="bold">
            QC / PACKAGING VIEW ONLY
          </Text>
        </group>
        {/* Floor Arrow */}
        <Text position={[branchLength/2, 0.02, 0]} rotation={[-Math.PI/2, 0, -Math.PI/2]} fontSize={0.4} color="#facc15" fontWeight="bold">
          VIEW
        </Text>
      </group>

      {/* 4. STRAIGHT AHEAD (MAIN PRODUCTION AREA) */}
      <group position={[0, 0, -width]}>
        {/* Frame / Wall */}
        <mesh position={[0, height/2, 0]}>
          <boxGeometry args={[width, height, 0.2]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
        </mesh>
        <mesh position={[0, 0.08, 0.12]}>
          <boxGeometry args={[width, 0.16, 0.04]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.floor} roughness={0.28} metalness={0.04} />
        </mesh>
        {/* Large Glass Window */}
        <mesh position={[0, 1.4, 0.01]}>
          <boxGeometry args={[2.8, 2.0, 0.21]} />
          <meshStandardMaterial color={CORRIDOR_COLORS.glass} transparent opacity={0.3} metalness={0.9} roughness={0.05} />
        </mesh>
        {/* Signage Above Window */}
        <group position={[0, 2.7, 0.11]}>
          <mesh>
            <boxGeometry args={[2.4, 0.3, 0.05]} />
            <meshStandardMaterial color={CORRIDOR_COLORS.accent} />
          </mesh>
          <Text position={[0, 0, 0.03]} fontSize={0.08} color="white" fontWeight="bold">
            MAIN PRODUCTION HALL
          </Text>
        </group>

        {/* Low-Poly Production Area Behind Glass */}
        <group position={[0, 0, -3]}>
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[10, 6]} />
            <meshStandardMaterial color={CORRIDOR_COLORS.floor} roughness={0.46} metalness={0.04} />
          </mesh>
          <mesh position={[0, height/2, -3]}>
            <planeGeometry args={[10, height]} />
            <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
          </mesh>
          
          {/* Dummy Machine 1 (Mixer) */}
          <mesh position={[-2.0, 1.0, -1]}>
            <cylinderGeometry args={[0.6, 0.6, 2.0, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.3} />
          </mesh>
          <mesh position={[-2.0, 1.5, -0.39]}>
            <planeGeometry args={[0.5, 0.4]} />
            <meshBasicMaterial color="#1e293b" />
          </mesh>
          <Text position={[-2.0, 1.5, -0.38]} fontSize={0.1} color="#4ade80">RUNNING</Text>

          {/* Dummy Machine 2 (Table & Equipment) */}
          <mesh position={[2.0, 0.5, -0.5]}>
            <boxGeometry args={[2.5, 1.0, 1.0]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.5} roughness={0.2} />
          </mesh>
          <mesh position={[2.0, 1.05, -0.5]}>
            <boxGeometry args={[2.6, 0.1, 1.1]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
          <mesh position={[1.5, 1.4, -0.5]}>
            <boxGeometry args={[0.6, 0.6, 0.6]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
          
          {/* Hall Lights */}
          <pointLight position={[0, 2.8, -1]} intensity={0.8} distance={10} color="#ffffff" />
        </group>
      </group>
    </group>
  );
};

interface CorridorArchitectureProps {
  onWeighingDoorSelect?: () => void;
  canEnterWeighing?: boolean;
}

export const CorridorArchitecture: React.FC<CorridorArchitectureProps> = ({
  onWeighingDoorSelect,
  canEnterWeighing = false,
}) => {
  const { width, height, length, doorWidth, doorHeight } = CORRIDOR_DIMENSIONS;
  const corridorCenterZ = -length / 2 + 5;
  const floorMarkingY = 0.024;

  return (
    <group>
      {/* 1. FLOOR (Epoxy Finish) */}
      <Plane 
        args={[width, length + width]} 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0, corridorCenterZ - width / 2]}
        receiveShadow
      >
        <meshStandardMaterial color={CORRIDOR_COLORS.floor} roughness={0.46} metalness={0.04} />
      </Plane>

      {/* Continuous epoxy top coat from Airlock entry to the corridor end. */}
      <Plane
        args={[width - 0.08, length + width + 0.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.035, corridorCenterZ - width / 2 - 0.2]}
        receiveShadow
      >
        <meshStandardMaterial color={CORRIDOR_COLORS.floor} roughness={0.62} metalness={0.04} depthWrite />
      </Plane>

      {/* GMP Zone Boundary (Yellow Line) */}
      <Plane 
        args={[width, 0.1]} 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, floorMarkingY + 0.012, 3.5]}
      >
        <meshBasicMaterial color={CORRIDOR_COLORS.floorMarking} transparent opacity={0.48} depthWrite={false} />
      </Plane>

      {/* 2. CEILING */}
      <Plane 
        args={[width, length]} 
        rotation={[Math.PI / 2, 0, 0]} 
        position={[0, height, corridorCenterZ]}
      >
        <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
      </Plane>

      {/* HVAC Vents & Lights */}
      {Array.from({ length: Math.floor(length / 4) }).map((_, i) => (
        <group key={`ceiling-fixture-${i}`} position={[0, height - 0.05, -i * 4 + 3]}>
          <mesh>
            <boxGeometry args={[1.5, 0.02, 0.5]} />
            <meshStandardMaterial emissive="#ffffff" emissiveIntensity={0.45} color="#ffffff" />
          </mesh>
          <mesh position={[0, 0.01, 1.2]}>
            <boxGeometry args={[0.4, 0.03, 0.4]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
            <mesh position={[0, -0.01, 0.05]}>
              <boxGeometry args={[0.35, 0.01, 0.01]} />
              <meshStandardMaterial color="#64748b" />
            </mesh>
            <mesh position={[0, -0.01, -0.05]}>
              <boxGeometry args={[0.35, 0.01, 0.01]} />
              <meshStandardMaterial color="#64748b" />
            </mesh>
          </mesh>
        </group>
      ))}

      {/* 3. WALLS */}
      <Plane 
        args={[length, height]} 
        rotation={[0, Math.PI / 2, 0]} 
        position={[-width / 2, height / 2, corridorCenterZ]}
      >
        <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
      </Plane>
      <Plane 
        args={[length, height]} 
        rotation={[0, -Math.PI / 2, 0]} 
        position={[width / 2, height / 2, corridorCenterZ]}
      >
        <meshStandardMaterial color={CORRIDOR_COLORS.wall} roughness={0.68} metalness={0} />
      </Plane>

      {/* 4. HOSPITAL SHAPES (COVED CORNERS) */}
      <group>
        {/* FLOOR-WALL COVING (continuous quarter-round strips) */}
        <CovedCorner
          length={length}
          radius={0.16}
          position={[-width / 2 + 0.002, 0.002, corridorCenterZ]}
          rotationZ={0}
          color={CORRIDOR_COLORS.covedCorner}
        />
        <CovedCorner
          length={length}
          radius={0.16}
          position={[width / 2 - 0.002, 0.002, corridorCenterZ]}
          rotationZ={Math.PI / 2}
          color={CORRIDOR_COLORS.covedCorner}
        />

        {/* WALL-CEILING COVING (continuous top coving) */}
        <CovedCorner 
          length={length}
          radius={0.12}
          position={[-width / 2 + 0.002, height - 0.002, corridorCenterZ]}
          rotationZ={-Math.PI / 2}
          color={CORRIDOR_COLORS.wall}
        />
        <CovedCorner 
          length={length}
          radius={0.12}
          position={[width / 2 - 0.002, height - 0.002, corridorCenterZ]}
          rotationZ={Math.PI}
          color={CORRIDOR_COLORS.wall}
        />
      </group>

      <CorridorDetailing />
      {/* 5. DOORS & LABELS */}
      {ROOM_LABELS.map((room) => {
        // Data simulasi cleanroom GMP
        const isStrict = room.name.toLowerCase().includes('weighing') || room.name.toLowerCase().includes('mixing');
        const isWeighingDoor = room.id === 'room_01';
        const dpValue = isStrict ? 15 : 5;
        const tempValue = isStrict ? 22.0 : 23.5;
        const rhValue = isStrict ? 50 : 55;

        const doorGroup = (
        <group
          key={room.id}
          position={[room.side === 'right' ? width / 2 - 0.02 : -width / 2 + 0.02, 0, room.pos]}
          onClick={isWeighingDoor ? onWeighingDoorSelect : undefined}
        >
          <mesh position={[0, doorHeight / 2, 0]}>
            <boxGeometry args={[0.05, doorHeight, doorWidth]} />
            <meshStandardMaterial color={CORRIDOR_COLORS.door} metalness={0.22} roughness={0.55} envMapIntensity={0.35} />
            <mesh position={[0, 0.4, 0]}>
              <boxGeometry args={[0.06, 0.7, 0.5]} />
              <meshStandardMaterial color={CORRIDOR_COLORS.glass} metalness={0.35} roughness={0.3} envMapIntensity={0.5} />
            </mesh>
          </mesh>
          <group position={[0, doorHeight + 0.3, 0]} rotation={[0, room.side === 'right' ? -Math.PI / 2 : Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[1.75, 0.34, 0.035]} />
              <meshStandardMaterial color={CORRIDOR_COLORS.accent} />
            </mesh>
            <Text position={[0, isWeighingDoor ? 0.06 : 0, 0.03]} fontSize={0.075} color="#f1f5f2" fontWeight="bold" maxWidth={1.52} textAlign="center">
              {room.name}
            </Text>
            {isWeighingDoor && (
              <Text position={[0, -0.075, 0.03]} fontSize={0.035} color="#dbeafe" maxWidth={1.52} textAlign="center">
                {room.subLabel}
              </Text>
            )}
          </group>
          <mesh position={[0, doorHeight + 0.1, doorWidth / 2 + 0.1]}>
            <boxGeometry args={[0.1, 0.1, 0.05]} />
            <meshStandardMaterial color={isWeighingDoor && !canEnterWeighing ? '#facc15' : '#22c55e'} />
          </mesh>

          {/* Environmental Monitoring Set */}
          <EnvironmentalMonitoringSet 
            position={[
              room.side === 'right' ? 0.02 : -0.02, // Flash to the wall exactly
              1.55, // Eye level
              room.side === 'right' ? doorWidth / 2 + 0.20 : -(doorWidth / 2 + 0.20) // 20cm away from door edge
            ]}
            rotationY={room.side === 'right' ? -Math.PI / 2 : Math.PI / 2} // Facing corridor
            dpValue={dpValue}
            tempValue={tempValue}
            rhValue={rhValue}
          />
        </group>
        );

        if (isWeighingDoor && onWeighingDoorSelect) {
          return (
            <Interactive key={room.id} onSelect={onWeighingDoorSelect}>
              {doorGroup}
            </Interactive>
          );
        }

        return doorGroup;
      })}
      {/* 6. CORRIDOR ENDS (AIRLOCK & JUNCTION) */}
      <AirLockEntrance />
      <CorridorJunction />
    </group>
  );
};
