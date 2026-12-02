import {useRoomEquipment} from '../production-kit/roomEquipmentPreview';
import React, { useRef } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import {usePresentationFrame as useFrame} from '../../features/player-resume-r01/usePresentationFrame';
import {InteractiveObject} from '../common/interaction/InteractiveObject';
import {CartonerInspection} from '../production-kit/CartonerInspection';
import {CartonInterior} from '../production-kit/CartonInterior';
import {cartonerFocus,type PackingLessonVisual,type PackingView,type PackingAction,type PackingControls} from '../production-kit/packingFocus';
import * as THREE from 'three';

import { useSecondaryPackingStore } from '../../stores/useSecondaryPackingStore';

const MAT = {
  satinStainless: '#b8c0c6',
  brushedPanel: '#aeb6bd',
  panelLight: '#d4dae0',
  darkTrim: '#4f5963',
  pharmaWhite: '#eef2f6',
  rubber: '#111827',
  belt: '#26313a',
  carton: '#e8d8b8',
  leaflet: '#f7f7f2',
  glass: '#d9f5ff',
  cyan: '#38bdf8',
  accepted: '#d1fae5',
  reject: '#f4b4b4',
};

// Material presets with full properties
const MATERIALS = {
  satinSS: { color: MAT.satinStainless, metalness: 0.35, roughness: 0.62 },
  brushed: { color: MAT.brushedPanel, metalness: 0.32, roughness: 0.65 },
  panelLight: { color: MAT.panelLight, metalness: 0.30, roughness: 0.58 },
  darkTrim: { color: MAT.darkTrim, metalness: 0.30, roughness: 0.58 },
  pharmaWhite: { color: MAT.pharmaWhite, metalness: 0.18, roughness: 0.56 },
  rubber: { color: MAT.rubber, metalness: 0.04, roughness: 0.78 },
  belt: { color: MAT.belt, metalness: 0.05, roughness: 0.75 },
  carton: { color: MAT.carton, metalness: 0, roughness: 0.82 },
  leaflet: { color: MAT.leaflet, metalness: 0, roughness: 0.85 },
  glass: { color: MAT.glass, transparent: true, opacity: 0.08, depthWrite: false, roughness: 0.25 },
};

type Vec3 = [number, number, number];

const StationLabel: React.FC<{ text: string; position: Vec3; width?: number }> = ({ text, position, width = 0.58 }) => (
  <group position={position}>
    <mesh>
      <planeGeometry args={[width, 0.09]} />
      <meshStandardMaterial color="#111827" transparent opacity={0.74} roughness={0.65} />
    </mesh>
    <Text position={[0, 0, 0.008]} fontSize={0.026} color="#e5f6ff" fontWeight="bold" maxWidth={width - 0.06} textAlign="center">
      {text}
    </Text>
  </group>
);

const StatusTag: React.FC<{ text: string; position: Vec3; color?: string; width?: number }> = ({ text, position, color = '#86efac', width = 0.78 }) => (
  <group position={position}>
    <mesh>
      <planeGeometry args={[width, 0.14]} />
      <meshStandardMaterial color="#0f172a" transparent opacity={0.86} roughness={0.66} />
    </mesh>
    <Text position={[0, 0, 0.008]} fontSize={0.027} color={color} fontWeight="bold" maxWidth={width - 0.06} textAlign="center">
      {text}
    </Text>
  </group>
);

const ProcessHighlight: React.FC<{ x: number; width: number; active: boolean; color?: string }> = ({ x, width, active, color = '#38bdf8' }) => (
  <group position={[x, 1.335, 0]}>
    <mesh>
      <boxGeometry args={[width, 0.026, 0.62]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 0.42 : 0.04} transparent opacity={active ? 0.32 : 0.08} roughness={0.5} />
    </mesh>
  </group>
);

const VerificationPlate: React.FC<{ lines: string[]; position: Vec3; width?: number; color?: string }> = ({ lines, position, width = 0.58, color = '#dcfce7' }) => (
  <group position={position}>
    <mesh>
      <planeGeometry args={[width, 0.2]} />
      <meshStandardMaterial color={color} roughness={0.68} />
    </mesh>
    {lines.map((line, index) => (
      <Text
        key={line}
        position={[0, 0.065 - index * 0.06, 0.008]}
        fontSize={index === 0 ? 0.023 : 0.019}
        color={index === 0 ? '#0f172a' : '#166534'}
        fontWeight={index === 0 ? 'bold' : undefined}
        maxWidth={width - 0.05}
        textAlign="center"
      >
        {line}
      </Text>
    ))}
  </group>
);

const ModuleBridge: React.FC<{ position: Vec3; width?: number; height?: number }> = ({ position, width = 0.72, height = 0.74 }) => (
  <group position={position}>
    {[-width / 2, width / 2].map((x) => (
      <mesh key={x} position={[x, height / 2, 0]}>
        <boxGeometry args={[0.055, height, 0.085]} />
        <meshStandardMaterial {...MATERIALS.darkTrim} />
      </mesh>
    ))}
    <mesh position={[0, 0.08, -0.13]}>
      <boxGeometry args={[width + 0.05, 0.16, 0.08]} />
      <meshStandardMaterial {...MATERIALS.pharmaWhite} />
    </mesh>
    <RoundedBox args={[width + 0.18, 0.16, 0.24]} radius={0.025} smoothness={3} position={[0, height + 0.02, 0]}>
      <meshStandardMaterial {...MATERIALS.brushed} />
    </RoundedBox>
  </group>
);

const ServiceFoot: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0.04, z]}>
    <mesh>
      <cylinderGeometry args={[0.045, 0.035, 0.08, 14]} />
      <meshStandardMaterial {...MATERIALS.darkTrim} />
    </mesh>
    <mesh position={[0, -0.055, 0]}>
      <cylinderGeometry args={[0.095, 0.095, 0.026, 18]} />
      <meshStandardMaterial color="#334155" roughness={0.58} metalness={0.38} />
    </mesh>
  </group>
);

const SensorPost: React.FC<{ position: Vec3; color?: string }> = ({ position, color = '#38bdf8' }) => (
  <group position={position}>
    <mesh position={[0, 0.23, 0]}>
      <boxGeometry args={[0.032, 0.46, 0.032]} />
      <meshStandardMaterial {...MATERIALS.darkTrim} />
    </mesh>
    <mesh position={[0, 0.49, 0]}>
      <boxGeometry args={[0.16, 0.075, 0.09]} />
      <meshStandardMaterial color="#111827" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.49, 0.048]}>
      <planeGeometry args={[0.08, 0.035]} />
      <meshBasicMaterial color={color} transparent opacity={0.85} />
    </mesh>
  </group>
);

const PneumaticCylinder: React.FC<{ position: Vec3; rotation?: Vec3; length?: number }> = ({ position, rotation = [0, 0, 0], length = 0.42 }) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <cylinderGeometry args={[0.025, 0.025, length, 16]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.34} metalness={0.62} />
    </mesh>
    <mesh position={[0, length / 2 + 0.09, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 0.2, 12]} />
      <meshStandardMaterial color="#475569" roughness={0.36} metalness={0.72} />
    </mesh>
  </group>
);

const BlisterPack: React.FC<{position?:Vec3;scale?:number;strip?:boolean}> = ({position=[0,0,0],scale=1,strip=false}) => (
  <group position={position} scale={scale}>
    <mesh>
      <boxGeometry args={[0.34, 0.012, 0.21]} />
      <meshStandardMaterial color={strip?"#aabdc6":"#dbeafe"} transparent={!strip} opacity={strip?1:.76} roughness={.42} metalness={strip ? .56 : .02} />
    </mesh>
    {[-0.11, 0, 0.11].map((x) =>
      [-0.045, 0.045].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, 0.019, z]} scale={[1, 0.32, 1]}>
          <sphereGeometry args={[0.024, 12, 8]} />
          <meshStandardMaterial color={strip?"#bacbd0":"#fca5a5"} roughness={.67}/>
        </mesh>
      )),
    )}
  </group>
);

const LeafletSheet = React.forwardRef<THREE.Mesh, { position?: Vec3; rotation?: Vec3 }>(({ position = [0, 0, 0], rotation = [0, 0, 0] }, ref) => (
  <mesh position={position} rotation={rotation}>
    <boxGeometry args={[0.32, 0.004, 0.22]} />
    <meshStandardMaterial color={MAT.leaflet} roughness={0.85} metalness={0} />
  </mesh>
));
LeafletSheet.displayName = 'LeafletSheet';

const CartonBlank: React.FC<{ position?: Vec3; rotation?: Vec3 }> = ({ position = [0, 0, 0], rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <boxGeometry args={[0.38, 0.006, 0.26]} />
      <meshStandardMaterial color={MAT.carton} roughness={0.82} metalness={0} />
    </mesh>
    <mesh position={[0, 0.004, 0]}>
      <boxGeometry args={[0.012, 0.004, 0.255]} />
      <meshStandardMaterial color="#c8b38e" roughness={0.8} />
    </mesh>
  </group>
);

const OpenCarton:React.FC<{position?:Vec3;reject?:boolean;scale?:number}>=({position=[0,0,0],reject=false,scale=1})=>(
 <group position={position} scale={scale}><CartonInterior color={reject?'#e8b1ab':MAT.carton}/></group>
);

const ClosedCarton: React.FC<{position?:Vec3;reject?:boolean;practice?:boolean;badCode?:boolean}> = ({position=[0,0,0],reject=false,practice=false,badCode=false})=>(
  <group position={position}>
    <mesh>
      <boxGeometry args={[0.36, 0.16, 0.24]} />
      <meshStandardMaterial color={reject ? '#fecaca' : MAT.carton} roughness={0.78} metalness={0} />
    </mesh>
    <mesh position={[0, 0.025, 0.122]}>
      <planeGeometry args={[0.22, 0.075]} />
      <meshBasicMaterial color={reject ? '#ef4444' : '#f8fafc'} />
    </mesh>
    <Text position={[0, 0.025, 0.126]} fontSize={0.019} color={reject ? '#ffffff' : '#0f172a'} fontWeight="bold">
      {practice?(badCode?'LAT-0–2':'LAT-062'):'B2405'}
    </Text>
  </group>
);

const AccessDoorRow:React.FC<{visibleAt?:(x:number)=>boolean}>=({visibleAt=()=>true})=>(
  <group>
    {Array.from({ length: 10 }).map((_, i) => {
      const x = -5.15 + i * 1.14;
      if(!visibleAt(x))return null;
      return (
        <group key={i} position={[x,.46,.676]}>
          <mesh>
            <boxGeometry args={[0.9, 0.52, 0.018]} />
            <meshStandardMaterial color={i % 2 ? MAT.brushedPanel : MAT.satinStainless} roughness={0.66} metalness={0.38} />
          </mesh>
          <mesh position={[0, 0.265, 0.012]}>
            <boxGeometry args={[0.82, 0.018, 0.018]} />
            <meshStandardMaterial color="#8b949e" roughness={0.58} metalness={0.38} />
          </mesh>
          <mesh position={[0.32, 0, 0.014]}>
            <boxGeometry args={[0.035, 0.28, 0.02]} />
            <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} metalness={0.3} />
          </mesh>
          <mesh position={[-0.46, 0, 0.015]}>
            <boxGeometry args={[0.012, 0.48, 0.018]} />
            <meshStandardMaterial color="#6b747c" roughness={0.58} metalness={0.35} />
          </mesh>
        </group>
      );
    })}
    {[-5.25,-3.2,-1.1,1.05,3.2,5.25].filter(visibleAt).map(x=><ServiceFoot key={x} x={x} z={0.44} />)}
  </group>
);

const SafetyGuard:React.FC<{view:PackingView;open:boolean}>=({view,open})=>{
 const area=cartonerFocus[view],whole=view==='overview';
 const posts=whole?[-5.35,-3.65,-2.05,-.45,1.15,2.75,4.35,5.35]:[area.center-area.width/2,area.center+area.width/2];
 const panels=whole?[[-4.5,1.58],[-2.82,1.46],[-1.25,1.5],[.35,1.5],[1.95,1.5],[3.55,1.5],[4.86,1.02]]:[[area.center,area.width-.12]];
 return <group name="Packing.Secondary.Guard">
    {posts.map(x=>(
      <mesh key={`post-${x}`} position={[x, 1.73, 0.45]}>
        <boxGeometry args={[0.038, 1.34, 0.038]} />
        <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} metalness={0.32} />
      </mesh>
    ))}
    {panels.map(([x,width])=>(
      <group key={x} position={[x,2.32,.47]} rotation={[open?-1.13:0,0,0]}><group position={[0,-.54,0]}>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[width, 0.026, 0.026]} />
          <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} metalness={0.32} />
        </mesh>
        <mesh position={[0, 0, 0.004]} renderOrder={50}>
          <planeGeometry args={[width - 0.08, 1.02]} />
          <meshStandardMaterial color={MAT.glass} transparent opacity={0.12} depthWrite={false} side={THREE.DoubleSide} roughness={0.45} metalness={0} />
        </mesh>
        <mesh position={[0, -0.52, 0]}>
          <boxGeometry args={[width, 0.026, 0.026]} />
          <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} metalness={0.32} />
        </mesh>
      </group></group>
    ))}
  </group>;
};

function MovingProducts({running,loaded,view,lesson}:{running:boolean;loaded:boolean;view:PackingView;lesson?:PackingLessonVisual}){
 const rail=useRef<THREE.Group>(null),area=cartonerFocus[view];
 const strip=lesson?.input==='strip';
 const packs=lesson?.primary??1,leaflets=lesson?.secondary??1;
 useFrame((_,dt)=>{
  if(!rail.current)return;
  for(const unit of rail.current.children){
   const tracked=unit.userData.tracked===true&&lesson?.stage==='coding';
   if(running&&tracked&&lesson){
    const travel=THREE.MathUtils.smoothstep(lesson.progress,0,.97);
    const diversion=THREE.MathUtils.smoothstep(lesson.progress,.61,.98);
    unit.position.x=THREE.MathUtils.lerp(2.58,5.27,travel);
    unit.position.z=diversion*(lesson.finding?-.97:.39);
   }else if(running){
    unit.position.x+=dt*.54*(lesson?lesson.speed/36:1);
    if(unit.position.x>5.4){unit.position.x=-5.23;unit.position.z=0;}
   }
   const x=unit.position.x,reported=unit.userData.reject===true;
   const current=unit.children;
   unit.visible=loaded&&Math.abs(x-area.center)<area.width/2;
   current[0].visible=x<-.75;
   current[1].visible=x>=-.75&&x<1.95;
   current[2].visible=x>=1.95;
   current[3].visible=x>-.45&&x<1.95&&(!lesson||['insert','closing','coding'].includes(lesson.stage));
   const fill=THREE.MathUtils.smoothstep(x,-.45,.56);
   current[3].position.z=.34*(1-fill);
   if(running&&!tracked&&reported&&x>3.6)unit.position.z=THREE.MathUtils.damp(unit.position.z,-.98,3.7,dt);
  }
 });
 return <group ref={rail} name="Packing.Secondary.Products">
   {Array.from({length:10},(_,i)=>{
    const reject=i===8&&(lesson?lesson.finding===true:true);
    return <group key={i} position={[-5.17+i*.97,1.25,0]} userData={{reject,tracked:i===8}} name={lesson&&i===8?'Packing.Secondary.InspectedCarton':undefined}>
     <group name="kemasan primer"><BlisterPack strip={strip}/></group>
     <group name="open carton"><OpenCarton reject={reject}/></group>
     <group name="closed carton"><ClosedCarton reject={reject} practice={!!lesson} badCode={i===8&&lesson?.badCode}/></group>
     <group name="contents" position={[0,-.026,0]}>
      {Array.from({length:leaflets},(_,n)=><LeafletSheet key={'leaf'+n} position={[0,n*.007,.03]}/>)}
      {Array.from({length:packs},(_,n)=><BlisterPack key={'pack'+n} position={[0,.013+n*.016,-.013]} scale={.84} strip={strip}/>)}
     </group>
    </group>;
   })}
 </group>;
}

const BlisterInfeedStation:React.FC<{strip?:boolean}>=({strip=false})=>{

  return (
    <group position={[-4.8, 1.23, 0]}>
      <RoundedBox args={[0.95, 0.34, 0.7]} radius={0.025} smoothness={3} position={[-0.05, 0.08, 0]} castShadow>
        <meshStandardMaterial {...MATERIALS.pharmaWhite} />
      </RoundedBox>
      {/* Magazine/Stack holder - angled */}
      <group position={[-0.25, 0.28, -0.12]} rotation={[0, 0, 0.22]}>
        {/* Left rail */}
        <mesh position={[-0.22, 0, 0]}>
          <boxGeometry args={[0.025, 0.65, 0.48]} />
          <meshStandardMaterial {...MATERIALS.darkTrim} />
        </mesh>
        {/* Right rail */}
        <mesh position={[0.22, 0, 0]}>
          <boxGeometry args={[0.025, 0.65, 0.48]} />
          <meshStandardMaterial {...MATERIALS.darkTrim} />
        </mesh>
        {/* Back plate */}
        <mesh position={[0, 0, -0.22]}>
          <boxGeometry args={[0.48, 0.65, 0.025]} />
          <meshStandardMaterial {...MATERIALS.brushed} />
        </mesh>
        {/* Stack of blister cards (10-12 cards) */}
        {Array.from({ length: 12 }).map((_, i) => (
          <BlisterPack key={i} position={[0,-.26+i*.016,.05]} scale={.95} strip={strip}/>
        ))}
      </group>

      {/* Feed roller */}
      <mesh position={[-0.05, 0.14, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.42, 16]} />
        <meshStandardMaterial color="#334155" roughness={0.56} />
      </mesh>
      <PneumaticCylinder position={[-0.42, 0.42, 0.2]} rotation={[Math.PI / 2, 0, 0.1]} length={0.32} />

      {/* Guide rail to conveyor */}
      <mesh position={[0.15, 0.12, 0.08]}>
        <boxGeometry args={[0.35, 0.015, 0.32]} />
        <meshStandardMaterial {...MATERIALS.satinSS} />
      </mesh>
      {[-0.14, 0.14].map((z) => (
        <mesh key={z} position={[0.15, 0.135, z]}>
          <boxGeometry args={[0.35, 0.025, 0.012]} />
          <meshStandardMaterial {...MATERIALS.darkTrim} />
        </mesh>
      ))}

      {/* Blister cards on guide rail */}
      {[0.05, 0.25].map((x) => <BlisterPack key={x} position={[x,.14,.08]} scale={.92} strip={strip}/>)}
      <group position={[0.32, 0.18, -0.26]}>
        {Array.from({ length: 3 }).map((_, i) => (
          <BlisterPack key={i} position={[0,i*.026,0]} scale={.82} strip={strip}/>
        ))}
        <mesh position={[0, -0.025, 0]}>
          <boxGeometry args={[0.48, 0.016, 0.3]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.54} metalness={0.32} />
        </mesh>
      </group>
      <SensorPost position={[0.44, 0.05, 0.28]} />

      <StationLabel text={strip?"UMPAN STRIP":"BLISTER INFEED"} position={[-0.08, 0.58, 0.38]} width={0.72} />
      <VerificationPlate lines={strip?['STRIP','LATIHAN']:['FROM BLISTERING','BLST-001','VERIFIED']} position={[-0.46, 0.45, 0.38]} width={0.62} color="#dbeafe" />
    </group>
  );
};

const InspectionStation: React.FC = () => (
  <group position={[-3.65,1.22,0]} name="Packing.Secondary.InspectionSensor">
    <RoundedBox args={[0.78, 0.52, 0.62]} radius={0.025} smoothness={3} position={[0, 0.25, 0]} castShadow>
      <meshStandardMaterial {...MATERIALS.pharmaWhite} />
    </RoundedBox>
    <mesh position={[0, 0.14, 0]}>
      <boxGeometry args={[0.58, 0.05, 0.44]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.65} roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.62, 0.18]}>
      <boxGeometry args={[0.08, 0.68, 0.08]} />
      <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} metalness={0.3} />
    </mesh>
    <mesh position={[0, 0.36, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.05, 0.065, 0.16, 16]} />
      <meshStandardMaterial color="#111827" roughness={0.5} />
    </mesh>
    <mesh position={[0.34, 0.1, -0.32]}>
      <boxGeometry args={[0.26, 0.08, 0.16]} />
      <meshStandardMaterial color="#fecaca" roughness={0.72} />
    </mesh>
    <SensorPost position={[-0.28, 0.06, 0.28]} color="#facc15" />
    <StationLabel text="INSPECTION" position={[0, 0.72, 0.42]} width={0.5} />
  </group>
);

const LeafletFeederStation: React.FC<{ running: boolean }> = ({ running }) => {
  const rollerRef = useRef<THREE.Group>(null);
  const leafletRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!running) return;
    if (rollerRef.current) rollerRef.current.rotation.x -= delta * 4.5;
    if (leafletRef.current) leafletRef.current.position.x = -0.18 + ((state.clock.elapsedTime * 0.22) % 0.42);
  });

  return (
    <group position={[-2.45,1.22,-.05]} name="Packing.Secondary.LeafletFeeder">
      <RoundedBox args={[0.84, 0.36, 0.72]} radius={0.025} smoothness={3} position={[0, 0.12, -0.02]} castShadow>
        <meshStandardMaterial {...MATERIALS.pharmaWhite} />
      </RoundedBox>
      <mesh position={[0, 0.38, -0.18]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.5, 0.08, 0.78]} />
        <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} />
      </mesh>
      {Array.from({ length: 12 }).map((_, i) => (
        <LeafletSheet key={i} position={[0, 0.25 + i * 0.014, -0.18]} rotation={[0.5, 0, 0]} />
      ))}
      <group ref={rollerRef} position={[0, 0.14, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.045, 0.045, 0.46, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.56} />
        </mesh>
      </group>
      <LeafletSheet ref={leafletRef} position={[-0.12, 0.16, 0.05]} />
      <PneumaticCylinder position={[0.32, 0.44, 0.18]} rotation={[Math.PI / 2, 0, 0.15]} length={0.3} />
      <StationLabel text="LEAFLET" position={[0, 0.84, 0.42]} width={0.42} />
      <VerificationPlate lines={['LEAFLET', 'v1.0 OK']} position={[0.34, 0.55, 0.42]} width={0.44} color="#fef9c3" />
    </group>
  );
};

const CartonMagazineStation: React.FC<{ running: boolean }> = ({ running }) => {
  const pickArmRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!running || !pickArmRef.current) return;
    pickArmRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2.1) * 0.18;
  });

  return (
    <group position={[-1.25,1.23,-.08]} name="Packing.Secondary.Magazine">
      <RoundedBox args={[0.92, 0.36, 0.72]} radius={0.025} smoothness={3} position={[0.04, 0.1, -0.02]} castShadow>
        <meshStandardMaterial {...MATERIALS.pharmaWhite} />
      </RoundedBox>
      <group position={[0, 0.42, -0.12]} rotation={[0.45, 0, 0]}>
        {[-0.28, 0.28].map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <boxGeometry args={[0.026, 0.95, 0.04]} />
            <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} />
          </mesh>
        ))}
        {Array.from({ length: 16 }).map((_, i) => (
          <CartonBlank key={i} position={[0, -0.39 + i * 0.014, 0.06]} />
        ))}
      </group>
      <group ref={pickArmRef} position={[0.42, 0.5, 0.04]}>
        <mesh>
          <boxGeometry args={[0.34, 0.035, 0.035]} />
          <meshStandardMaterial color={MAT.darkTrim} />
        </mesh>
        {[-0.09, 0.09].map((x) => (
          <mesh key={x} position={[x, -0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.032, 0.02, 12]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        ))}
      </group>
      <SensorPost position={[-0.42, 0.05, 0.28]} color="#86efac" />
      <StationLabel text="CARTON MAGAZINE" position={[0, 0.9, 0.42]} width={0.72} />
      <VerificationPlate lines={['CARTON', 'PACK-001', 'VERIFIED']} position={[-0.38, 0.58, 0.42]} width={0.52} color="#f1eadc" />
    </group>
  );
};

const CartonOpeningStation:React.FC<{running:boolean;lesson?:PackingLessonVisual}>=({running,lesson})=>{
  const openerRef=useRef<THREE.Group>(null),blankRef=useRef<THREE.Group>(null),openRef=useRef<THREE.Group>(null);
  useFrame((state)=>{
    const opener=openerRef.current;
    if(!opener)return;
    if(!lesson){
      if(running)opener.rotation.z=Math.sin(state.clock.elapsedTime*1.9)*.22;
      return;
    }
    const phase=lesson.stage==='insert'?lesson.progress:0;
    const pickup=THREE.MathUtils.smoothstep(phase,.01,.18),transfer=THREE.MathUtils.smoothstep(phase,.18,.49);
    const erect=THREE.MathUtils.smoothstep(phase,.44,.67),release=THREE.MathUtils.smoothstep(phase,.67,.86);
    opener.position.set(THREE.MathUtils.lerp(-.25,.12,transfer),.48-.19*pickup+.15*release,.054);
    if(blankRef.current){
      blankRef.current.visible=erect<.22;
      blankRef.current.position.x=opener.position.x;
      blankRef.current.position.y=.154+.049*pickup;
    }
    if(openRef.current){
      openRef.current.visible=erect>=.22;
      openRef.current.scale.y=Math.max(.15,erect);
    }
  });

  return (
    <group position={[-0.1, 1.23, 0]}>
      <ModuleBridge position={[0.06, 0.02, 0.02]} width={0.68} height={0.58} />
      <RoundedBox args={[0.88, 0.28, 0.64]} radius={0.02} smoothness={3} position={[0.05, 0.08, 0]} castShadow>
        <meshStandardMaterial {...MATERIALS.pharmaWhite} />
      </RoundedBox>
      {lesson?<>
       <group ref={blankRef} position={[-.25,.154,.018]}><CartonBlank/></group>
       <group ref={openRef} position={[.12,.16,.018]} visible={false}><OpenCarton scale={.95}/></group>
      </>:<>
       <CartonBlank position={[-.30,.14,.02]} rotation={[0,0,.18]}/>
       <OpenCarton position={[.12,.13,0]} scale={.95}/>
      </>}
      <group ref={openerRef} position={[0,.45,.14]} name="Packing.Secondary.Vacuum">
        <mesh>
          <boxGeometry args={[0.48, 0.035, 0.035]} />
          <meshStandardMaterial color={MAT.darkTrim} />
        </mesh>
        {lesson?[-.118,.118].map(x=><group key={x} position={[x,-.08,0]}>
         <mesh><cylinderGeometry args={[.015,.015,.105,12]}/><meshStandardMaterial color="#b9ced2" metalness={.65} roughness={.36}/></mesh>
         <mesh position={[0,-.061,0]}><cylinderGeometry args={[.023,.037,.028,15]}/><meshStandardMaterial color="#213540" roughness={.76}/></mesh>
        </group>):<mesh position={[.20,-.12,0]} rotation={[Math.PI/2,0,0]}>
         <cylinderGeometry args={[.026,.032,.022,12]}/><meshStandardMaterial color="#111827"/>
        </mesh>}
      </group>
      <mesh position={[0.16, 0.05, 0.32]}>
        <boxGeometry args={[0.5, 0.06, 0.035]} />
        <meshStandardMaterial color={MAT.panelLight} roughness={0.56} metalness={0.35} />
      </mesh>
      <PneumaticCylinder position={[-0.28, 0.34, 0.2]} rotation={[Math.PI / 2, 0, -0.18]} length={0.34} />
      <StationLabel text={lesson?"PEMBUKA VAKUM":"CARTON ERECTION"} position={[0.08, 0.54, 0.43]} width={0.72} />
    </group>
  );
};

const InsertionStation:React.FC<{running:boolean;lesson?:PackingLessonVisual}>=({running,lesson})=>{
  const pusherRef=useRef<THREE.Group>(null),contentsRef=useRef<THREE.Group>(null);
  useFrame((state)=>{
    const piston=pusherRef.current;
    if(!piston)return;
    if(!lesson){
      if(running)piston.position.z=-.34+Math.max(0,Math.sin(state.clock.elapsedTime*2.5))*.42;
      return;
    }
    const progress=lesson.stage==='insert'?lesson.progress:0;
    const insertion=THREE.MathUtils.smoothstep(progress,.61,.87);
    const release=THREE.MathUtils.smoothstep(progress,.87,1);
    piston.position.z=.42-.38*insertion+.38*release;
    if(contentsRef.current)contentsRef.current.position.z=.36-.33*insertion;
  });

  return (
    <group position={[1.0, 1.23, 0]}>
      <ModuleBridge position={[0.05, 0.03, 0.03]} width={0.76} height={0.52} />
      <RoundedBox args={[0.98, 0.3, 0.68]} radius={0.02} smoothness={3} position={[0.04, 0.08, 0]} castShadow>
        <meshStandardMaterial {...MATERIALS.pharmaWhite} />
      </RoundedBox>
      <mesh position={[0, 0.06, -0.22]}>
        <boxGeometry args={[0.78, 0.06, 0.04]} />
        <meshStandardMaterial color={MAT.panelLight} roughness={0.56} metalness={0.34} />
      </mesh>
      <group ref={pusherRef} position={lesson?[.03,.19,.42]:[-.16,.18,-.34]} name="Packing.Secondary.Pusher">
        <mesh>
          <boxGeometry args={[0.58, 0.08, 0.08]} />
          <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} />
        </mesh>
        <mesh position={[0.36, 0, 0]}>
          <boxGeometry args={[0.15, 0.05, 0.36]} />
          <meshStandardMaterial color={MAT.panelLight} roughness={0.54} metalness={0.35} />
        </mesh>
      </group>
      {lesson?<group ref={contentsRef} position={[.22,.162,.36]} name="Packing.Secondary.InsertedContents">
       {Array.from({length:lesson.primary},(_,i)=><BlisterPack key={i} position={[0,.027+i*.019,0]} scale={.66} strip={lesson.input==='strip'}/>)}
       {Array.from({length:lesson.secondary},(_,i)=><LeafletSheet key={i} position={[0,.017+i*.007,0]}/>)}
      </group>:<>
       <BlisterPack position={[-.26,.16,-.05]} scale={.92}/>
       <LeafletSheet position={[-.04,.18,-.04]}/>
      </>}
      <OpenCarton position={[.22,.14,.04]} scale={.93}/>
      <PneumaticCylinder position={[0.42, 0.36, -0.28]} rotation={[Math.PI / 2, 0, 0]} length={0.42} />
      <StationLabel text={lesson?"DORONG PRODUK + LEAFLET":"LEAFLET INSERT"} position={[0.03, 0.55, 0.43]} width={0.62} />
    </group>
  );
};

const CodingStation:React.FC<{running:boolean;x?:number;badCode?:boolean}>=({running,x=2.12,badCode=false})=>{
  const headRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!running || !headRef.current) return;
    headRef.current.position.y = 0.66 - Math.max(0, Math.sin(state.clock.elapsedTime * 3.2)) * 0.08;
  });

  return (
    <group position={[x,1.23,0]} name="Packing.Secondary.Coder">
      <ModuleBridge position={[0, 0.02, 0.02]} width={0.54} height={0.56} />
      <RoundedBox args={[0.72, 0.3, 0.62]} radius={0.02} smoothness={3} position={[0, 0.08, 0]} castShadow>
        <meshStandardMaterial {...MATERIALS.pharmaWhite} />
      </RoundedBox>
      <mesh position={[0, 0.28, 0.16]}>
        <boxGeometry args={[0.06, 0.58, 0.06]} />
        <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} />
      </mesh>
      <group ref={headRef} position={[0, 0.66, 0.04]}>
        <mesh>
          <boxGeometry args={[0.28, 0.22, 0.16]} />
          <meshStandardMaterial color="#111827" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.15, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.08, 10]} />
          <meshStandardMaterial color="#030712" />
        </mesh>
      </group>
      <ClosedCarton position={[0.14, 0.14, -0.01]} />
      <group position={[0.15, 0.24, 0.14]}>
        <mesh>
          <planeGeometry args={[0.28, 0.12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <Text position={[0, 0.028, 0.008]} fontSize={0.018} color="#0f172a" fontWeight="bold">
          {badCode?'LOT PA–K-0–1':'LOT PACK-001'}
        </Text>
        <Text position={[0, -0.03, 0.008]} fontSize={0.016} color="#0f172a">
          EXP 2028-06
        </Text>
      </group>
      <SensorPost position={[0.34, 0.05, 0.28]} color="#f97316" />
      <StationLabel text="CODING" position={[0, 0.56, 0.43]} width={0.36} />
      <VerificationPlate lines={[badCode?'PERIKSA KODE':'CODE OK']} position={[-0.28, 0.43, 0.43]} width={0.36} color="#dcfce7" />
    </group>
  );
};

const CheckweigherStation: React.FC<{ running: boolean; status: string }> = ({ running, status }) => (
  <group position={[3.18, 1.23, 0]}>
    <ModuleBridge position={[0, 0.02, 0.02]} width={0.82} height={0.5} />
    <RoundedBox args={[1.02, 0.32, 0.72]} radius={0.02} smoothness={3} position={[0, 0.08, 0]} castShadow>
      <meshStandardMaterial {...MATERIALS.pharmaWhite} />
    </RoundedBox>
    <mesh position={[0, 0.04, 0]}>
      <boxGeometry args={[0.86, 0.07, 0.48]} />
      <meshStandardMaterial color="#d7dde3" roughness={0.58} metalness={0.28} />
    </mesh>
    <mesh position={[0, 0.095, 0]}>
      <boxGeometry args={[0.62, 0.025, 0.36]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.62} metalness={0.2} />
    </mesh>
    <group position={[0.18, 0.44, 0.31]} rotation={[-0.16, 0, 0]}>
      <mesh>
        <planeGeometry args={[0.36, 0.18]} />
        <meshStandardMaterial color="#0f172a" roughness={0.52} />
      </mesh>
      <Text position={[0, 0.025, 0.008]} fontSize={0.034} color={status === 'ERROR' ? '#fca5a5' : '#86efac'} fontWeight="bold">
        WEIGHT OK
      </Text>
      <Text position={[0, -0.045, 0.008]} fontSize={0.018} color="#93c5fd">
        {running ? '248.4 g' : '248.3 g'}
      </Text>
    </group>
    <group position={[-0.28, 0.63, 0.12]}>
      <mesh>
        <boxGeometry args={[0.18, 0.18, 0.12]} />
        <meshStandardMaterial color="#111827" roughness={0.48} />
      </mesh>
      <mesh position={[0, -0.015, 0.07]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.035, 0.045, 0.035, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.42} />
      </mesh>
      <mesh position={[0, -0.14, -0.02]}>
        <boxGeometry args={[0.035, 0.3, 0.035]} />
        <meshStandardMaterial {...MATERIALS.darkTrim} />
      </mesh>
    </group>
    <mesh position={[0.43, 0.18, -0.42]} rotation={[0, 0.34, 0]}>
      <boxGeometry args={[0.07, 0.25, 0.43]} />
      <meshStandardMaterial color="#ef4444" roughness={0.55} />
    </mesh>
    <SensorPost position={[-0.42, 0.04, 0.28]} color="#86efac" />
    <StationLabel text="VISION / CHECKWEIGHER" position={[0, 0.53, 0.43]} width={0.9} />
  </group>
);

const TuckSealStation:React.FC<{running:boolean;x?:number}>=({running,x=4.28})=>{
  const tuckRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!running || !tuckRef.current) return;
    tuckRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2.8) * 0.32;
  });

  return (
    <group position={[x,1.23,0]} name="Packing.Secondary.Flaps">
      <ModuleBridge position={[0, 0.02, 0.02]} width={0.72} height={0.54} />
      <RoundedBox args={[0.9, 0.32, 0.66]} radius={0.02} smoothness={3} position={[0, 0.08, 0]} castShadow>
        <meshStandardMaterial {...MATERIALS.pharmaWhite} />
      </RoundedBox>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[0.68, 0.06, 0.42]} />
        <meshStandardMaterial color={MAT.panelLight} roughness={0.55} metalness={0.35} />
      </mesh>
      <group ref={tuckRef} position={[0, 0.27, 0]}>
        <mesh position={[-0.18, 0, 0]} rotation={[0, 0, 0.28]}>
          <boxGeometry args={[0.07, 0.44, 0.07]} />
          <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} />
        </mesh>
        <mesh position={[0.18, 0, 0]} rotation={[0, 0, -0.28]}>
          <boxGeometry args={[0.07, 0.44, 0.07]} />
          <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} />
        </mesh>
      </group>
      <mesh position={[0.33, 0.22, 0.2]} rotation={[0.2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.28, 10]} />
        <meshStandardMaterial color="#334155" roughness={0.56} />
      </mesh>
      <PneumaticCylinder position={[-0.34, 0.37, 0.2]} rotation={[Math.PI / 2, 0, -0.2]} length={0.32} />
      <StationLabel text="CARTON CLOSING" position={[0, 0.55, 0.43]} width={0.68} />
    </group>
  );
};

const OutputRejectStation: React.FC = () => (
  <group>
    <group position={[4.96,.86,-.48]} rotation={[0,.32,0]} name="Packing.Secondary.Reject">
      <mesh>
        <boxGeometry args={[0.86, 0.08, 0.34]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.56} metalness={0.34} />
      </mesh>
      <mesh position={[0.34, 0.08, 0]}>
        <boxGeometry args={[0.06, 0.22, 0.34]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.12} roughness={0.55} />
      </mesh>
    </group>
    <group position={[5.48, 0.56, 1.16]}>
      <mesh>
        <boxGeometry args={[1.1, 0.56, 0.72]} />
        <meshStandardMaterial color={MAT.accepted} roughness={0.75} />
      </mesh>
      <StationLabel text="ACCEPTED" position={[0, 0.42, 0.38]} width={0.52} />
      {[[-0.24, 0.33, -0.02], [0.06, 0.42, 0.05], [0.26, 0.51, -0.04]].map((p, i) => (
        <ClosedCarton key={i} position={p as Vec3} />
      ))}
    </group>
    <group position={[5.28, 0.5, -1.04]}>
      <mesh>
        <boxGeometry args={[0.82, 0.54, 0.66]} />
        <meshStandardMaterial color={MAT.reject} roughness={0.76} />
      </mesh>
      <mesh position={[0, 0.18, 0.34]}>
        <planeGeometry args={[0.48, 0.2]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <Text position={[0, 0.21, 0.346]} fontSize={0.026} color="#991b1b" fontWeight="bold">
        REJECT
      </Text>
      <Text position={[0, 0.13, 0.346]} fontSize={0.02} color="#991b1b" fontWeight="bold">
        Quarantine
      </Text>
      <StationLabel text="REJECT QUARANTINE" position={[0, 0.42, 0.35]} width={0.74} />
      <ClosedCarton position={[0.05, 0.36, -0.04]} reject />
      <ClosedCarton position={[-0.18, 0.24, 0.08]} reject />
    </group>
  </group>
);

const CasePackingStation: React.FC = () => (
  <group position={[5.4, 0.78, 2.72]}>
    <mesh>
      <boxGeometry args={[1.45, 0.08, 0.88]} />
      <meshStandardMaterial color={MAT.satinStainless} roughness={0.6} metalness={0.35} />
    </mesh>
    <group position={[0, 0.23, 0]}>
      <mesh>
        <boxGeometry args={[0.78, 0.42, 0.54]} />
        <meshStandardMaterial color="#c08457" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.23, -0.16]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.78, 0.012, 0.28]} />
        <meshStandardMaterial color="#d49a6a" roughness={0.8} />
      </mesh>
      {[[-0.18, 0.02, 0.05], [0.12, 0.04, -0.06]].map((p, i) => (
        <ClosedCarton key={i} position={p as Vec3} />
      ))}
    </group>
    <StationLabel text="CASE PACKING" position={[0, 0.58, 0.48]} width={0.62} />
    <VerificationPlate lines={['FG TRANSFER', 'READY']} position={[0.45, 0.4, 0.48]} width={0.46} color="#dcfce7" />
  </group>
);

function CartonerControls({controls,view}:{controls:PackingControls;view:PackingView}){
 const area=cartonerFocus[view],focused=view!=='overview';
 const run:PackingAction=controls.running?'stop':'start';
 const label=controls.running?controls.lesson?.stageLabel??'BERJALAN':!controls.powered?'DAYA MATI':!controls.guardClosed?'PELINDUNG TERBUKA':!controls.loaded?'BAHAN BELUM SIAP':'SIAP';
 const keys:{id:PackingAction;label:string;color:string}[]=[
  {id:'power',label:'DAYA',color:'#226f90'},
  {id:'guard',label:controls.guardClosed?'BUKA':'TUTUP',color:'#536e7d'},
  {id:run,label:controls.running?'STOP':'START',color:controls.running?'#a64248':'#237760'},
 ];
 return <group position={[focused?area.center+area.width*.29:2.78,focused ? .56 : 1.78,.90]} scale={focused ? .78 : 1} name="Packing.Secondary.HMI">
  <RoundedBox args={[1.19,.65,.07]} radius={.037} smoothness={3}><meshStandardMaterial color="#1a3344" roughness={.51}/></RoundedBox>
  <mesh position={[0,0,.038]}><planeGeometry args={[1.11,.58]}/><meshBasicMaterial color="#102536"/></mesh>
  <Text position={[0,.19,.041]} fontSize={.060} fontWeight="bold" color="#d8f4f5">KONTROL CARTONER</Text>
  <Text position={[0,.042,.041]} fontSize={.051} color="#8fddcb" fontWeight="bold">{label}</Text>
  <Text position={[0,-.060,.041]} fontSize={.035} color="#a9c3cf">
   {controls.lesson?controls.lesson.speed+' karton/mnt · '+controls.lesson.primary+' isi · '+controls.lesson.secondary+' leaflet':
    controls.loaded?'Blister, leaflet, dan karton terpasang':'Lengkapi persiapan bahan'}
  </Text>
  {keys.map(({id,label,color},i)=><group key={id} position={[(i-1)*.337,-.196,.048]}>
   <InteractiveObject enabled={controls.allows(id)} onSelect={()=>controls.command(id)}>
    <mesh name={'Packing.Secondary.Key.'+id}><boxGeometry args={[.262,.093,.024]}/>
     <meshBasicMaterial color={controls.allows(id)?color:'#496579'}/></mesh>
    <Text position={[0,0,.017]} fontSize={.041} color="#ffffff" fontWeight="bold">{label}</Text>
   </InteractiveObject>
  </group>)}
 </group>;
}

const CartonerHMI:React.FC<{status:string;running:boolean;canStart:boolean;onSetStatus:(status:'IDLE'|'RUNNING')=>void}>=({status,running,canStart,onSetStatus})=>(
  <group position={[2.78, 1.78, 0.92]} rotation={[0, -0.18, 0]}>
    <mesh position={[-0.42, -0.62, -0.22]}>
      <boxGeometry args={[0.16, 0.86, 0.16]} />
      <meshStandardMaterial {...MATERIALS.darkTrim} />
    </mesh>
    <mesh position={[-0.42, -1.08, -0.22]}>
      <boxGeometry args={[0.48, 0.08, 0.38]} />
      <meshStandardMaterial {...MATERIALS.brushed} />
    </mesh>
    <mesh position={[-0.32, -0.31, -0.18]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.022, 0.022, 0.62, 12]} />
      <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} metalness={0.3} />
    </mesh>
    <mesh position={[-0.48, -0.48, -0.24]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 0.42, 12]} />
      <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} metalness={0.3} />
    </mesh>
    <RoundedBox args={[0.78, 0.52, 0.07]} radius={0.032} smoothness={4}>
      <meshStandardMaterial color="#1f2937" roughness={0.48} metalness={0.34} />
    </RoundedBox>
    <RoundedBox args={[0.88, 0.62, 0.045]} radius={0.025} smoothness={3} position={[0, 0, -0.04]}>
      <meshStandardMaterial {...MATERIALS.brushed} />
    </RoundedBox>
    <mesh position={[0, 0.025, 0.04]}>
      <planeGeometry args={[0.66, 0.34]} />
      <meshStandardMaterial color="#0f172a" roughness={0.5} />
    </mesh>
    <Text position={[0, 0.18, 0.048]} fontSize={0.036} color={MAT.cyan} fontWeight="bold">
      CARTONER HMI
    </Text>
    <Text position={[-0.29, 0.095, 0.048]} fontSize={0.018} color="#ffffff" anchorX="left">
      STATE: {status === 'RUNNING' ? 'CARTONING' : status === 'FINISHED' ? 'COMPLETED' : status === 'ERROR' ? 'WARNING' : 'READY'}
    </Text>
    <Text position={[-0.29, 0.042, 0.048]} fontSize={0.018} color="#ffffff" anchorX="left">
      BATCH PACK-001
    </Text>
    <Text position={[-0.29, -0.011, 0.048]} fontSize={0.018} color="#ffffff" anchorX="left">
      CARTON OK | LEAFLET OK
    </Text>
    <Text position={[-0.29, -0.064, 0.048]} fontSize={0.018} color="#86efac" anchorX="left">
      CODE OK | IPC OK
    </Text>
    <Text position={[-0.29, -0.117, 0.048]} fontSize={0.018} color="#fca5a5" anchorX="left">
      SPEED 60 cpm | REJECT 001
    </Text>
    <Text position={[-0.29, -0.17, 0.048]} fontSize={0.017} color="#93c5fd" anchorX="left">
      RECON STATUS: READY
    </Text>
    {[
      ['START', '#16a34a', -0.2],
      ['STOP', '#dc2626', 0],
      ['RESET', '#64748b', 0.2],
    ].map(([label, color, x]) => (
      <group key={label} position={[Number(x),-.21,.052]}>
       <InteractiveObject enabled={label!=='START'||canStart} onSelect={()=>onSetStatus(label==='START'?'RUNNING':'IDLE')}>
        <RoundedBox args={[0.15, 0.063, 0.022]} radius={0.014}>
          <meshStandardMaterial color={color as string} roughness={0.55} />
        </RoundedBox>
        <Text position={[0, 0, 0.017]} fontSize={0.014} color="#ffffff" fontWeight="bold">
          {label}
        </Text>
       </InteractiveObject>
      </group>
    ))}
    <group position={[0.43, -0.19, 0.018]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.028, 18]} />
        <meshStandardMaterial color="#facc15" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.034, 0.034, 0.03, 18]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.35} />
      </mesh>
    </group>
    <group position={[0.1, 0.82, -0.1]}>
      <mesh>
        <cylinderGeometry args={[0.016, 0.016, 0.44, 12]} />
        <meshStandardMaterial color={MAT.darkTrim} />
      </mesh>
      {[
        ['#ef4444', 0.22, status === 'ERROR'],
        ['#facc15', 0.1, !running],
        ['#22c55e', -0.02, running],
      ].map(([color, y, active]) => (
        <mesh key={color as string} position={[0, Number(y), 0]}>
          <cylinderGeometry args={[0.037, 0.037, 0.082, 16]} />
          <meshStandardMaterial color={color as string} emissive={color as string} emissiveIntensity={active ? 0.9 : 0.14} />
        </mesh>
      ))}
    </group>
  </group>
);

const SecondaryCartonerMachine:React.FC<{controls?:PackingControls;view?:PackingView}>=({controls,view='overview'})=>{
 const {status,trainingChecklist,currentStep,setStatus}=useRoomEquipment(useSecondaryPackingStore);
 const running=controls?.running??status==='RUNNING';
 const loaded=controls?.loaded??true;
 const lesson=controls?.lesson;
 const at=(stage:string)=>running&&(!lesson||lesson.stage===stage);
 const area=cartonerFocus[view],whole=view==='overview',center=whole?-.06:area.center;
 const visibleAt=(x:number)=>Math.abs(x-center)<area.width/2;
 const width=whole?11.16:area.width;
 const show=(portion:PackingView)=>whole||view===portion;
 const belt=useRef<THREE.Group>(null);
 useFrame((_,dt)=>{if(running&&belt.current)belt.current.position.x=(belt.current.position.x+dt*.075*(lesson?lesson.speed/36:1))%.18;});
 return <group position={[0,0,-.26]} name="Packing.Secondary.Line">
   <RoundedBox args={[width,.88,1.34]} radius={.060} smoothness={4} position={[center,.49,0]}>
    <meshStandardMaterial color={MAT.satinStainless} roughness={.43} metalness={.52}/>
   </RoundedBox>
   <AccessDoorRow visibleAt={visibleAt}/>
   <mesh position={[center,.97,0]}><boxGeometry args={[width,.09,1.42]}/><meshStandardMaterial {...MATERIALS.darkTrim}/></mesh>
   <mesh position={[center,1.045,0]}><boxGeometry args={[width-.10,.09,.52]}/><meshStandardMaterial {...MATERIALS.belt}/></mesh>
   <group ref={belt}>
    {Array.from({length:24},(_,i)=>-5.27+i*.458).filter(visibleAt).map(x=><mesh key={x} position={[x,1.098,0]} rotation={[-Math.PI/2,0,0]}>
     <planeGeometry args={[.205,.446]}/><meshBasicMaterial color="#111827" transparent opacity={.27}/>
    </mesh>)}
   </group>
   {[-.32,.32].map(z=><mesh key={z} position={[center,1.16,z]}>
    <boxGeometry args={[width-.10,.075,.036]}/><meshStandardMaterial color={MAT.panelLight} roughness={.48} metalness={.39}/>
   </mesh>)}
   <SafetyGuard view={view} open={controls?.guardClosed===false}/>
   {show('infeed')&&<group name="Packing.Secondary.Infeed">
    <ProcessHighlight x={-4.1} width={2.4} active={running}/>
    <BlisterInfeedStation strip={lesson?.input==='strip'}/><InspectionStation/><LeafletFeederStation running={at('checking')}/>
   </group>}
   {show('process')&&<group name="Packing.Secondary.Insertion">
    <ProcessHighlight x={-.7} width={2.8} active={running}/>
    <CartonMagazineStation running={at('insert')}/><CartonOpeningStation running={at('insert')} lesson={lesson}/><InsertionStation running={at('insert')} lesson={lesson}/>
   </group>}
   {show('outfeed')&&<group name="Packing.Secondary.Outfeed">
    <ProcessHighlight x={2.65} width={1.6} active={running} color="#22c55e"/>
    <ProcessHighlight x={4.9} width={1.2} active={lesson?lesson.finding===true:status==='ERROR'} color="#ef4444"/>
    <CodingStation running={at('coding')} x={lesson?2.67:undefined} badCode={lesson?.badCode}/><CheckweigherStation running={at('coding')} status={status}/>
    <TuckSealStation running={at('closing')} x={lesson?1.98:undefined}/><OutputRejectStation/><CasePackingStation/>
   </group>}
   <MovingProducts running={running} loaded={loaded} view={view} lesson={lesson}/>
   {controls?<CartonerControls controls={controls} view={view}/>:<>
    <CartonerHMI status={status} running={running} canStart={status==='IDLE'&&trainingChecklist.line_clearance&&currentStep==='PRODUCTION'} onSetStatus={setStatus}/>
    <CartonerInspection/>
   </>}
 </group>;
};

export default SecondaryCartonerMachine;
