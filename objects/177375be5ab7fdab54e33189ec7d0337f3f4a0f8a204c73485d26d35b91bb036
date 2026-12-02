import React, { useRef } from 'react';
import { RoundedBox, Text as DreiText } from '@react-three/drei';
import { usePresentationFrame as useFrame } from '../../player-resume-r01/usePresentationFrame';
import { InteractiveObject } from '../../../components/common/interaction/InteractiveObject';
import { CartonerInspection } from '../../../components/production-kit/CartonerInspection';
import { CartonInterior } from '../../../components/production-kit/CartonInterior';
import * as THREE from 'three';

import { createContext, useContext } from 'react';
import { SecondaryController, useSecondary } from './controller';
import { Action, RECIPE, State, acceptedCount, pendingRejects } from './model';
import { CartonerCabinet, CartonerConveyor, CartonerGuard } from './MachineHardware';
import UnifiedInteractable from '../../../components/navigation/UnifiedInteractable';
type LineClock = React.MutableRefObject<number>;
type MachineControls = {
  controller: SecondaryController;
  passive: boolean;
  sharedPresentation: boolean;
  onInspect?: () => void;
  onAction: (action: Action) => void;
};

const MachineContext = createContext<MachineControls | null>(null);
function useSecondaryPackingStore() {
  const context = useContext(MachineContext);
  if (!context) throw new Error('Machine requires Secondary controller');
  const snapshot = useSecondary(context.controller);
  const running = !context.passive && snapshot.machine === 'running' && snapshot.guardClosed;
  const status = running ? 'RUNNING' : snapshot.machine === 'hold' || snapshot.machine === 'emergency'
    ? 'ERROR' : snapshot.handover ? 'FINISHED' : 'IDLE';
  return {
    snapshot,
    status,
    running,
    onInspect: context.sharedPresentation && !context.passive ? context.onInspect : undefined,
    directControls: !context.passive && !context.sharedPresentation,
    setStatus: (value: 'IDLE' | 'RUNNING') => {
      if (!context.passive && !context.sharedPresentation) {
        context.onAction({ type: value === 'RUNNING' ? 'start' : 'stop' });
      }
    },
  };
}

const LABEL_KEYS = ['LINE CLEARANCE OK', 'CARTON VERIFIED', 'LEAFLET VERSION OK', 'CODE PACK-001', 'RECONCILE READY'];
function resolveStateLabel(label: string, s: State) {
  const values: Record<string, string> = {
    'LINE CLEARANCE OK': s.clearanceConfirmed ? 'CLEARANCE RECORDED' : 'CLEARANCE PENDING',
    'CARTON VERIFIED': s.scans.carton ? 'CARTON MATCHED' : 'CARTON NOT CHECKED',
    'LEAFLET VERSION OK': s.scans.leaflet ? 'LEAFLET MATCHED' : 'LEAFLET NOT CHECKED',
    'CODE PACK-001': s.coding?.batch === RECIPE.batch ? 'CODE MATCHED' : 'CODE NOT CHECKED',
    'RECONCILE READY': s.reconciled ? 'RECONCILED' : 'RECONCILE PENDING',
    'v1.0 OK': s.scans.leaflet ? 'R01 MATCHED' : 'VERIFY R01',
    'VERIFIED': s.scans.carton ? 'MATCHED' : 'NOT CHECKED',
    'CODE OK': s.coding?.barcode === RECIPE.barcode ? 'CODE MATCHED' : 'VERIFY CODE',
    'READY': s.handover ? 'QUARANTINE' : 'NOT TRANSFERRED',
    'CHALLENGE REQUIRED': s.challenge ? 'CHALLENGE OK' : 'CHALLENGE PENDING',
  };
  return values[label] ?? label;
}
function Text(props: React.ComponentProps<typeof DreiText>) {
  const { snapshot } = useSecondaryPackingStore();
  const children = React.Children.toArray(props.children).map(child => {
    if (typeof child !== 'string') return child;
    const key = child.trim(), resolved = resolveStateLabel(key, snapshot);
    return resolved === key ? child : resolved;
  });
  return <DreiText {...props} font="/assets/gowning-r02/OpenSans-Regular.woff">{children}</DreiText>;
}


const MAT = {
  satinStainless: '#b8c0c6',
  brushedPanel: '#aeb6bd',
  panelLight: '#d4dae0',
  darkTrim: '#4f5963',
  pharmaWhite: '#eef2f6',
  rubber: '#111827',
  belt: '#26313a',
  carton: '#f4f4ed',
  leaflet: '#f7f7f2',
  glass: '#d9f5ff',
  cyan: '#38bdf8',
  accepted: '#d1fae5',
  reject: '#f4b4b4',
};

// Material presets with full properties
const MATERIALS = {
  satinSS: { color: MAT.satinStainless, metalness: 0.82, roughness: 0.28 },
  brushed: { color: MAT.brushedPanel, metalness: 0.78, roughness: 0.34 },
  panelLight: { color: MAT.panelLight, metalness: 0.76, roughness: 0.3 },
  darkTrim: { color: MAT.darkTrim, metalness: 0.5, roughness: 0.42 },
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

const BlisterPack: React.FC<{ position?: Vec3; scale?: number }> = ({ position = [0, 0, 0], scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh>
      <boxGeometry args={[0.34, 0.012, 0.21]} />
      <meshStandardMaterial color="#c8d5db" roughness={.27} metalness={.72} />
    </mesh>
    {[-0.11, 0, 0.11].map((x) =>
      [-0.045, 0.045].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, 0.019, z]} scale={[1, 0.32, 1]}>
          <sphereGeometry args={[0.024, 12, 8]} />
          <meshStandardMaterial color="#d4e1e9" roughness={.24} metalness={.46} />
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

const OpenCarton: React.FC<{ position?: Vec3; reject?: boolean; scale?: number }> = ({ position = [0, 0, 0], reject = false, scale = 1 }) => (
  <group position={position} scale={scale}>
    <CartonInterior color={reject ? '#f5dfd7' : MAT.carton} />
  </group>
);

const ClosedCarton: React.FC<{ position?: Vec3; reject?: boolean; scale?: number }> = ({
  position = [0, 0, 0], reject = false, scale = 1,
}) => <group position={position} scale={scale}>
  <mesh>
    <boxGeometry args={[.36, .155, .233]} />
    <meshStandardMaterial color={reject ? '#f5dfd7' : MAT.carton} roughness={.77} />
  </mesh>
  <mesh position={[-.112, .003, .118]}>
    <planeGeometry args={[.098, .137]} />
    <meshBasicMaterial color={reject ? '#a6413d' : '#19588d'} />
  </mesh>
  <mesh position={[.07, .009, .118]}>
    <planeGeometry args={[.163, .029]} />
    <meshBasicMaterial color="#647588" />
  </mesh>
  <mesh position={[0, .079, .035]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[.34, .013]} />
    <meshBasicMaterial color="#b5b8ad" />
  </mesh>
</group>;

const beltZones = [
  { from: -5.36, to: -4.27, count: 2, product: 'blister' },
  { from: -3.92, to: 1.52, count: 5, product: 'open' },
  { from: 1.64, to: 5.31, count: 5, product: 'carton' },
] as const;

function MovingProducts({ clock }: { clock: LineClock }) {
  const rail = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!rail.current) return;
    rail.current.visible = clock.current > 0;
    let index = 0;
    for (const zone of beltZones) {
      const length = zone.to - zone.from;
      for (let slot = 0; slot < zone.count; slot++) {
        rail.current.children[index++].position.x = zone.from + (slot * length / zone.count + clock.current * .54) % length;
      }
    }
  });
  return <group ref={rail} visible={false} name="SecondaryCartoner.Products">
    {beltZones.flatMap(zone => Array.from({ length: zone.count }, (_, slot) => <group
      key={`${zone.product}-${slot}`} position={[zone.from, zone.product === 'blister' ? 1.122 : 1.17, 0]}>
      {zone.product === 'blister' ? <BlisterPack scale={.74} /> : zone.product === 'open'
        ? <OpenCarton scale={.7} /> : <ClosedCarton scale={.74} />}
    </group>))}
  </group>;
}

const BlisterInfeedStation: React.FC = () => {
  const { snapshot } = useSecondaryPackingStore();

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
          <BlisterPack key={i} position={[0, -0.26 + i * 0.016, 0.05]} scale={0.95} />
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
      {[0.05, 0.25].map((x) => <BlisterPack key={x} position={[x, 0.14, 0.08]} scale={0.92} />)}
      <group position={[0.32, 0.18, -0.26]}>
        {Array.from({ length: 3 }).map((_, i) => (
          <BlisterPack key={i} position={[0, i * 0.026, 0]} scale={0.82} />
        ))}
        <mesh position={[0, -0.025, 0]}>
          <boxGeometry args={[0.48, 0.016, 0.3]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.54} metalness={0.32} />
        </mesh>
      </group>
      <SensorPost position={[0.44, 0.05, 0.28]} />

      <StationLabel text="BLISTER INFEED" position={[-0.08, 0.58, 0.38]} width={0.72} />
      <VerificationPlate lines={['DARI PRIMARY', RECIPE.batch, snapshot.scans.blister ? 'BLISTER SESUAI' : 'PERIKSA BLISTER']} position={[-0.46, 0.45, 0.38]} width={0.62} color="#dbeafe" />
    </group>
  );
};

const InspectionStation: React.FC = () => (
  <group position={[-3.65, 1.22, 0]}>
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

const LeafletFeederStation: React.FC<{ clock: LineClock }> = ({ clock }) => {
  const rollerRef = useRef<THREE.Group>(null);
  const leafletRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (rollerRef.current) rollerRef.current.rotation.x -= delta * 4.5;
    if (leafletRef.current) leafletRef.current.position.x = -0.18 + ((clock.current * 0.22) % 0.42);
  });

  return (
    <group position={[-2.45, 1.22, -0.05]}>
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

const CartonMagazineStation: React.FC<{ clock: LineClock }> = ({ clock }) => {
  const pickArmRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!pickArmRef.current) return;
    pickArmRef.current.rotation.z = Math.sin(clock.current * 2.1) * 0.18;
  });

  return (
    <group position={[-1.25, 1.23, -0.08]}>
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
      <VerificationPlate lines={['CARTON', 'CT-SIM-001', 'VERIFIED']} position={[-0.38, 0.58, 0.42]} width={0.52} color="#f1eadc" />
    </group>
  );
};

const CartonOpeningStation: React.FC<{ clock: LineClock }> = ({ clock }) => {
  const openerRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!openerRef.current) return;
    openerRef.current.rotation.z = Math.sin(clock.current * 1.9) * 0.22;
  });

  return (
    <group position={[-0.1, 1.23, 0]}>
      <ModuleBridge position={[0.06, 0.02, 0.02]} width={0.68} height={0.58} />
      <RoundedBox args={[0.88, 0.28, 0.64]} radius={0.02} smoothness={3} position={[0.05, 0.08, 0]} castShadow>
        <meshStandardMaterial {...MATERIALS.pharmaWhite} />
      </RoundedBox>
      <CartonBlank position={[-0.3, 0.14, 0.02]} rotation={[0, 0, 0.18]} />
      <OpenCarton position={[0.12, 0.13, 0]} scale={0.95} />
      <group ref={openerRef} position={[0, 0.45, 0.14]}>
        <mesh>
          <boxGeometry args={[0.48, 0.035, 0.035]} />
          <meshStandardMaterial color={MAT.darkTrim} />
        </mesh>
        <mesh position={[0.2, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.026, 0.032, 0.022, 12]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      </group>
      <mesh position={[0.16, 0.05, 0.32]}>
        <boxGeometry args={[0.5, 0.06, 0.035]} />
        <meshStandardMaterial color={MAT.panelLight} roughness={0.56} metalness={0.35} />
      </mesh>
      <PneumaticCylinder position={[-0.28, 0.34, 0.2]} rotation={[Math.PI / 2, 0, -0.18]} length={0.34} />
      <StationLabel text="CARTON ERECTION" position={[0.08, 0.54, 0.43]} width={0.72} />
    </group>
  );
};

const InsertionStation: React.FC<{ clock: LineClock }> = ({ clock }) => {
  const pusherRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!pusherRef.current) return;
    pusherRef.current.position.z = -0.34 + Math.max(0, Math.sin(clock.current * 2.5)) * 0.42;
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
      <group ref={pusherRef} position={[-0.16, 0.18, -0.34]}>
        <mesh>
          <boxGeometry args={[0.58, 0.08, 0.08]} />
          <meshStandardMaterial color={MAT.darkTrim} roughness={0.58} />
        </mesh>
        <mesh position={[0.36, 0, 0]}>
          <boxGeometry args={[0.15, 0.05, 0.36]} />
          <meshStandardMaterial color={MAT.panelLight} roughness={0.54} metalness={0.35} />
        </mesh>
      </group>
      <BlisterPack position={[-0.26, 0.16, -0.05]} scale={0.92} />
      <LeafletSheet position={[-0.04, 0.18, -0.04]} />
      <OpenCarton position={[0.22, 0.14, 0.04]} scale={0.93} />
      <PneumaticCylinder position={[0.42, 0.36, -0.28]} rotation={[Math.PI / 2, 0, 0]} length={0.42} />
      <StationLabel text="LEAFLET INSERT" position={[0.03, 0.55, 0.43]} width={0.62} />
    </group>
  );
};

const CodingStation: React.FC<{ clock: LineClock }> = ({ clock }) => {
  const headRef = useRef<THREE.Group>(null);
  const { snapshot } = useSecondaryPackingStore();

  useFrame(() => {
    if (!headRef.current) return;
    headRef.current.position.y = 0.66 - Math.max(0, Math.sin(clock.current * 3.2)) * 0.08;
  });

  return (
    <group position={[2.12, 1.23, 0]}>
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
          {snapshot.coding ? `BET ${snapshot.coding.batch}` : 'CETAK UJI'}
        </Text>
        <Text position={[0, -0.03, 0.008]} fontSize={0.016} color="#0f172a">
          {snapshot.coding ? `ED ${snapshot.coding.expiry}` : 'BELUM DIATUR'}
        </Text>
      </group>
      <SensorPost position={[0.34, 0.05, 0.28]} color="#f97316" />
      <mesh position={[-.19, .547, -.196]} rotation={[.6, 0, 0]}>
        <cylinderGeometry args={[.023, .023, .52, 10]} />
        <meshStandardMaterial color="#247280" roughness={.7} />
      </mesh>
      <StationLabel text="CODING / BARCODE" position={[0, 0.56, 0.43]} width={0.6} />
      <VerificationPlate lines={['CODE OK']} position={[-0.28, 0.43, 0.43]} width={0.36} color="#dcfce7" />
    </group>
  );
};

function CheckweigherStation() {
  const { snapshot, status } = useSecondaryPackingStore();
  const rejected = pendingRejects(snapshot)[0];
  const lastUnit = snapshot.units[snapshot.units.length - 1];
  const display = status === 'ERROR' ? 'DITAHAN' : !snapshot.challenge ? 'UJI SENSOR'
    : lastUnit ? `${lastUnit.weight.toFixed(2).replace('.', ',')} g` : 'SIAP';

  return <group position={[3.26, 1.113, 0]} name="SecondaryCartoner.Checkweigher">
    <RoundedBox args={[1.052, .23, .50]} radius={.022} smoothness={3} position={[0, -.09, 0]}>
      <meshStandardMaterial {...MATERIALS.brushed} />
    </RoundedBox>
    <mesh position={[0, .017, 0]}>
      <boxGeometry args={[.82, .034, .463]} /><meshStandardMaterial color="#348876" roughness={.61} />
    </mesh>
    <ModuleBridge position={[-.08, .077, -.055]} width={.66} height={.62} />
    <mesh position={[-.07, .63, -.01]}>
      <boxGeometry args={[.28, .095, .22]} /><meshStandardMaterial {...MATERIALS.rubber} />
    </mesh>
    <mesh position={[-.07, .578, -.005]}>
      <boxGeometry args={[.12, .01, .078]} /><meshBasicMaterial color="#a3d5e5" />
    </mesh>
    <group position={[.26, .54, .34]} rotation={[-.12, 0, 0]}>
      <RoundedBox args={[.376, .302, .087]} radius={.021} smoothness={3}>
        <meshStandardMaterial {...MATERIALS.satinSS} />
      </RoundedBox>
      <mesh position={[0, .028, .047]}><planeGeometry args={[.313, .199]} /><meshBasicMaterial color="#0c2232" /></mesh>
      <Text position={[0, .078, .053]} fontSize={.022} color="#b9d7e5">CHECKWEIGHER</Text>
      <Text position={[0, .005, .054]} fontSize={.041} maxWidth={.27} color={status === 'ERROR' ? '#ffc396' : '#a5eed5'}>{display}</Text>
      <mesh position={[-.112, -.111, .049]}><circleGeometry args={[.013, 14]} /><meshBasicMaterial color={snapshot.challenge ? '#4ed99a' : '#e5a541'} /></mesh>
    </group>
    <group position={[.51, .058, -.393]}>
      <mesh><boxGeometry args={[.58, .052, .303]} /><meshStandardMaterial {...MATERIALS.brushed} /></mesh>
      <mesh position={[0, .048, -.136]}><boxGeometry args={[.58, .091, .028]} /><meshStandardMaterial color="#a64d47" roughness={.57} /></mesh>
      <mesh position={[0, .049, .133]}><boxGeometry args={[.58, .091, .028]} /><meshStandardMaterial {...MATERIALS.satinSS} /></mesh>
      {rejected && <ClosedCarton position={[.074, .085, -.006]} reject scale={.74} />}
    </group>
    <PneumaticCylinder position={[.48, .19, -.34]} rotation={[Math.PI / 2, 0, 0]} length={.27} />
  </group>;
}

const TuckSealStation: React.FC<{ clock: LineClock }> = ({ clock }) => {
  const tuckRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!tuckRef.current) return;
    tuckRef.current.rotation.z = Math.sin(clock.current * 2.8) * 0.32;
  });

  return (
    <group position={[4.28, 1.23, 0]}>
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

function CartonerHMI() {
  const { snapshot, status, running, directControls, onInspect, setStatus } = useSecondaryPackingStore();
  const emergency = snapshot.machine === 'emergency';
  const hasFault = emergency || pendingRejects(snapshot).length > 0 || !snapshot.guardClosed;
  const phase = emergency ? 'E-STOP AKTIF' : !snapshot.guardClosed ? 'GUARD TERBUKA'
    : running ? 'LINI BERJALAN' : status === 'ERROR' ? 'LINI DITAHAN' : status === 'FINISHED' ? 'KARANTINA' : 'LINI BERHENTI';
  const stateColor = hasFault ? '#ff9683' : running ? '#6aefb7' : '#ffd488';

  const panel = <group position={[2.74, 1.78, .91]} rotation={[-.09, -.17, 0]} name="SecondaryCartoner.OperatorHMI">
    <RoundedBox args={[.143, .93, .146]} radius={.02} smoothness={2} position={[-.18, -.68, -.223]}>
      <meshStandardMaterial {...MATERIALS.satinSS} />
    </RoundedBox>
    <mesh position={[-.18, -.26, -.16]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[.056, .056, .268, 16]} /><meshStandardMaterial {...MATERIALS.satinSS} />
    </mesh>
    <RoundedBox args={[.865, .654, .122]} radius={.04} smoothness={4} castShadow>
      <meshStandardMaterial {...MATERIALS.satinSS} />
    </RoundedBox>
    <RoundedBox args={[.754, .436, .028]} radius={.021} smoothness={3} position={[0, .059, .067]}>
      <meshStandardMaterial {...MATERIALS.rubber} />
    </RoundedBox>
    <mesh position={[0, .059, .083]}><planeGeometry args={[.7, .382]} /><meshBasicMaterial color="#102c4a" /></mesh>
    <mesh position={[0, .213, .085]}><planeGeometry args={[.7, .072]} /><meshBasicMaterial color="#1c5282" /></mesh>
    <Text position={[-.31, .213, .093]} fontSize={.032} color="#effaff" anchorX="left" fontWeight="bold">HMI CARTONER</Text>
    <Text position={[-.31, .125, .093]} fontSize={.039} color={stateColor} anchorX="left" fontWeight="bold">{phase}</Text>
    <Text position={[-.31, .043, .093]} fontSize={.028} color="#daecf9" anchorX="left">{`BET ${snapshot.coding?.batch ?? 'BELUM DIATUR'}`}</Text>
    <Text position={[-.31, -.013, .093]} fontSize={.025} color="#bcd5e8" anchorX="left">
      {`BAIK ${acceptedCount(snapshot)} / ${RECIPE.target}   •   TAHAN ${pendingRejects(snapshot).length}`}
    </Text>
    <Text position={[-.31, -.082, .093]} fontSize={.024} color="#bcd5e8" anchorX="left">
      {`GUARD ${snapshot.guardClosed ? 'TERTUTUP' : 'TERBUKA'}   •   IPC ${snapshot.firstIpc ? 'TERCATAT' : 'MENUNGGU'}`}
    </Text>
    {[
      { label: 'START', color: '#1f7958', x: -.27, run: () => setStatus('RUNNING') },
      { label: 'STOP', color: '#a13a3d', x: -.064, run: () => setStatus('IDLE') },
    ].map(({ label, color, x, run }) => {
      const button = <>
        <RoundedBox args={[.153, .08, .034]} radius={.022} smoothness={3}>
          <meshStandardMaterial color={color} roughness={.43} />
        </RoundedBox>
        <Text position={[0, 0, .022]} fontSize={.022} color="#ffffff" fontWeight="bold">{label}</Text>
      </>;
      return <group key={label} position={[x, -.219, .073]}>
        {directControls ? <InteractiveObject onSelect={run}>{button}</InteractiveObject> : button}
      </group>;
    })}
    <group position={[.287, -.195, .069]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[.071, .071, .026, 20]} /><meshStandardMaterial color="#e1ae29" roughness={.55} /></mesh>
      <mesh position={[0, emergency ? .022 : .039, 0]}>
        <cylinderGeometry args={[.054, .045, .05, 20]} /><meshStandardMaterial color="#b42029" roughness={.38} />
      </mesh>
    </group>
    <Text position={[.287, -.284, .091]} fontSize={.025} color="#17222b" fontWeight="bold">E-STOP</Text>
  </group>;
  return onInspect ? <UnifiedInteractable id="secondary-station-hmi" label="HMI cartoner" onSelect={onInspect}>
    {panel}
  </UnifiedInteractable> : panel;
}

function TowerLight({ running, fault }: { running: boolean; fault: boolean }) {
  return <group position={[-5.06, 2.45, -.36]} name="SecondaryCartoner.TowerLight">
    <mesh position={[0, .12, 0]}>
      <cylinderGeometry args={[.027, .037, .275, 16]} /><meshStandardMaterial {...MATERIALS.satinSS} />
    </mesh>
    {[
      { color: '#e23338', active: fault, y: .511 },
      { color: '#f2ac29', active: !fault && !running, y: .425 },
      { color: '#2ac27f', active: running, y: .339 },
    ].map(({ color, active, y }) => <mesh key={color} position={[0, y, 0]}>
      <cylinderGeometry args={[.057, .057, .077, 20]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? .74 : .025} roughness={.28} />
    </mesh>)}
    <mesh position={[0, .564, 0]}>
      <cylinderGeometry args={[.057, .063, .037, 20]} /><meshStandardMaterial {...MATERIALS.darkTrim} />
    </mesh>
  </group>;
}

function MachineBody() {
  const { running, snapshot, directControls } = useSecondaryPackingStore();
  const clock = useRef(0);
  useFrame((_, delta) => {
    if (running && !document.hidden) clock.current += Math.min(delta, .05);
  }, -1);

  return <group position={[0, 0, -.55]} name="SecondaryCartoner.Line">
    <CartonerCabinet />
    <CartonerConveyor clock={clock} />
    <CartonerGuard closed={snapshot.guardClosed} />
    <TowerLight running={running} fault={snapshot.machine === 'emergency' || !snapshot.guardClosed || pendingRejects(snapshot).length > 0} />
    <BlisterInfeedStation />
    <InspectionStation />
    <LeafletFeederStation clock={clock} />
    <CartonMagazineStation clock={clock} />
    <CartonOpeningStation clock={clock} />
    <InsertionStation clock={clock} />
    <CodingStation clock={clock} />
    <CheckweigherStation />
    <TuckSealStation clock={clock} />
    <MovingProducts clock={clock} />
    <CartonerHMI />
    <CartonerInspection enabled={directControls} />
    <group position={[-2.73, .826, .665]}>
      <mesh><planeGeometry args={[1.39, .154]} /><meshBasicMaterial color="#183946" /></mesh>
      <Text position={[0, 0, .009]} fontSize={.074} color="#e7f5f9" fontWeight="bold">CARTONER</Text>
    </group>
  </group>;
}

export default function SecondaryCartonerMachine({ controller, passive = false, sharedPresentation = false, onInspect, onAction }: {
  controller: SecondaryController;
  passive?: boolean;
  sharedPresentation?: boolean;
  onInspect?: () => void;
  onAction: (action: Action) => void;
}) {
  return <MachineContext.Provider value={{ controller, passive, sharedPresentation, onInspect, onAction }}>
    <MachineBody />
  </MachineContext.Provider>;
}
