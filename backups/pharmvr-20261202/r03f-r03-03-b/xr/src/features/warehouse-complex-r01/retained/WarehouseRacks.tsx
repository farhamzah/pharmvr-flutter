import React, { useMemo, useState, useEffect, useLayoutEffect, useRef } from 'react';
import {Box,Cylinder,Plane,Edges} from '@react-three/drei';
import {WarehouseText as Text} from '../WarehouseText';
import { Interactive } from '@react-three/xr';
import * as THREE from 'three';
import { MaterialData, useWarehouseStore } from '../../../stores/useWarehouseStore';

// --- VISUAL MATERIALS (Industrial Specification) ---
const mats = {
  rackPost: new THREE.MeshStandardMaterial({ 
    color: '#0057B8', 
    roughness: 0.3, 
    metalness: 0.6,
    name: 'IndustrialBlue_PowderCoated'
  }), 
  rackBeam: new THREE.MeshStandardMaterial({ 
    color: '#F58220', 
    roughness: 0.3, 
    metalness: 0.5,
    name: 'SafetyOrange_PowderCoated'
  }),
  palletPlastic: new THREE.MeshStandardMaterial({ 
    color: '#0067B1', 
    roughness: 0.5, 
    metalness: 0.2,
    name: 'PlasticPalletBlue'
  }),
  boxCardboard: new THREE.MeshStandardMaterial({ color: '#B88A52', roughness: 0.9 }),
  boxPharmaWhite: new THREE.MeshStandardMaterial({ color: '#F2F2F2', roughness: 0.7 }),
  boxContainerGray: new THREE.MeshStandardMaterial({ color: '#C8CDD2', roughness: 0.6 }),
  boxTape: new THREE.MeshStandardMaterial({ color: '#9d7544', roughness: 0.4, transparent: true, opacity: 0.8 }),
  boxLabel: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 }),
  basePlate: new THREE.MeshStandardMaterial({ color: '#1E3A5F', metalness: 0.8, roughness: 0.2 }),
  
  // Storage Container Mats
  drum: new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.4 }),
  ibcFrame: new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.8, roughness: 0.2, wireframe: true }),
  ibcTank: new THREE.MeshStandardMaterial({ color: '#f8fafc', transparent: true, opacity: 0.8, roughness: 0.2 }),
  sack: new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.9 }),
  wrapped: new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, roughness: 0.1 }),

  // Status Colors
  status: {
    APPROVED: '#2ECC71',
    QUARANTINE: '#F4D03F',
    REJECTED: '#E74C3C',
    UNDER_TEST: '#3498DB'
  }
};

// --- REALISTIC COMPONENTS ---

/**
 * Detailed Industrial Box with tape and labels
 */
function RealisticBox({ position, type = 'cardboard', scale = 1 }: { position: [number, number, number], type?: 'cardboard'|'white'|'gray', scale?: number }) {
  const material = type === 'cardboard' ? mats.boxCardboard : type === 'white' ? mats.boxPharmaWhite : mats.boxContainerGray;
  
  return (
    <group position={position} scale={scale}>
      {/* Main Body */}
      <Box args={[0.5, 0.6, 0.4]} material={material} />
      
      {/* Tape Lines (Top & Side Seal) */}
      <Box args={[0.51, 0.03, 0.08]} position={[0, 0.3, 0]} material={mats.boxTape} />
      <Box args={[0.08, 0.61, 0.01]} position={[0, 0, 0.201]} material={mats.boxTape} />
      
      {/* Labels & Barcodes */}
      <Plane args={[0.12, 0.08]} position={[0.15, 0.1, 0.202]} material={mats.boxLabel} />
      <Plane args={[0.06, 0.04]} position={[0.15, 0.2, 0.202]} material-color="#333" /> {/* Small barcode placeholder */}
    </group>
  );
}

/**
 * Industrial Plastic Pallet (1200x1000x140mm)
 */
function IndustrialPlasticPallet() {
  return (
    <group>
      {/* Main Deck (Semi-matte plastic) */}
      <Box args={[1.2, 0.04, 1.0]} position={[0, 0.12, 0]} material={mats.palletPlastic} />
      
      {/* Legs & Forklift Entries (Selective Geometry) */}
      {/* Left/Right Support */}
      <Box args={[0.2, 0.1, 1.0]} position={[-0.5, 0.05, 0]} material={mats.palletPlastic} />
      <Box args={[0.2, 0.1, 1.0]} position={[0.5, 0.05, 0]} material={mats.palletPlastic} />
      <Box args={[0.2, 0.1, 1.0]} position={[0, 0.05, 0]} material={mats.palletPlastic} />
      
      {/* Horizontal Reinforcement */}
      <Box args={[1.2, 0.02, 0.1]} position={[0, 0.01, -0.45]} material={mats.palletPlastic} />
      <Box args={[1.2, 0.02, 0.1]} position={[0, 0.01, 0]} material={mats.palletPlastic} />
      <Box args={[1.2, 0.02, 0.1]} position={[0, 0.01, 0.45]} material={mats.palletPlastic} />
    </group>
  );
}

function PalletContent({ data, isHovered }: { data: MaterialData, isHovered: boolean }) {
  const emissiveProps = isHovered ? { emissive: new THREE.Color('#38bdf8'), emissiveIntensity: 0.5 } : {};

  return (
    <group position={[0, 0, 0]}>
      {/* Realistic Plastic Pallet */}
      <IndustrialPlasticPallet />
      
      {/* Cargo with Varied Sizes & Types */}
      <group position={[0, 0.14, 0]}>
        {data.type === 'box' && (
          <group>
            {/* Realistic Stack */}
            <RealisticBox position={[-0.26, 0.3, -0.21]} type="cardboard" scale={1} />
            <RealisticBox position={[0.26, 0.3, -0.21]} type="white" scale={0.95} />
            <RealisticBox position={[-0.26, 0.3, 0.21]} type="cardboard" scale={1.05} />
            <RealisticBox position={[0.26, 0.3, 0.21]} type="gray" scale={1} />
          </group>
        )}
        {data.type === 'drum' && (
          <group position={[0, 0.45, 0]}>
            <Cylinder args={[0.25, 0.25, 0.9, 16]} position={[-0.26, 0, -0.26]} material={isHovered ? new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.4, ...emissiveProps }) : mats.drum} />
            <Cylinder args={[0.25, 0.25, 0.9, 16]} position={[0.26, 0, -0.26]} material={isHovered ? new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.4, ...emissiveProps }) : mats.drum} />
            <Cylinder args={[0.25, 0.25, 0.9, 16]} position={[-0.26, 0, 0.26]} material={isHovered ? new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.4, ...emissiveProps }) : mats.drum} />
            <Cylinder args={[0.25, 0.25, 0.9, 16]} position={[0.26, 0, 0.26]} material={isHovered ? new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.4, ...emissiveProps }) : mats.drum} />
          </group>
        )}
        {data.type === 'ibc' && (
          <group position={[0, 0.5, 0]}>
            <Box args={[1.0, 1.0, 1.0]} material={isHovered ? new THREE.MeshStandardMaterial({ color: '#f8fafc', transparent: true, opacity: 0.8, roughness: 0.2, ...emissiveProps }) : mats.ibcTank} />
            <Box args={[1.05, 1.05, 1.05]} material={mats.ibcFrame} />
          </group>
        )}
        {data.type === 'sack' && (
          <group position={[0, 0.3, 0]}>
            <Box args={[1.0, 0.6, 0.8]} material={isHovered ? new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.9, ...emissiveProps }) : mats.sack} />
          </group>
        )}
        {data.type === 'wrapped' && (
          <group>
            <Box args={[1.1, 1.2, 0.9]} position={[0, 0.6, 0]} material={mats.boxCardboard} />
            <Box args={[1.15, 1.25, 0.95]} position={[0, 0.6, 0]} material={mats.wrapped} />
          </group>
        )}
      </group>

      {/* Industrial Status Label Sign */}
      <group position={[0, 0.75, 0.51]}>
        <Plane args={[0.45, 0.32]} material-color="#ffffff" />
        {isHovered && <Edges threshold={15} color="#38bdf8" />}
        <Text font="/assets/fonts/Inter.woff" position={[0, 0.08, 0.01]} fontSize={0.05} color="#1f2937" fontWeight="bold" maxWidth={0.4} textAlign="center">
          {data.name}
        </Text>
        <Text font="/assets/fonts/Inter.woff" position={[0, -0.01, 0.01]} fontSize={0.035} color="#4b5563">
          Batch: {data.batchNo}
        </Text>
        
        {/* Pharma Status Color Mapping */}
        <Plane args={[0.4, 0.08]} position={[0, -0.1, 0.01]}>
          <meshBasicMaterial color={
            data.status === 'Approved' ? mats.status.APPROVED : 
            data.status === 'Quarantine' ? mats.status.QUARANTINE : 
            data.status === 'Rejected' ? mats.status.REJECTED : mats.status.UNDER_TEST
          } />
        </Plane>
        <Text font="/assets/fonts/Inter.woff" position={[0, -0.1, 0.02]} fontSize={0.035} color="#ffffff" fontWeight="bold">
          {data.status.toUpperCase()}
        </Text>
      </group>
    </group>
  );
}

function InteractivePallet({ data, position }: { data: MaterialData, position: [number, number, number] }) {
  const setSelectedMaterial = useWarehouseStore(state => state.setSelectedMaterial);
  return (
    <Interactive onSelect={() => setSelectedMaterial(data)}>
      <group position={position} onClick={() => setSelectedMaterial(data)}>
        <PalletContent data={data} isHovered={false} />
        <Box args={[1.2, 1.6, 1.2]} position={[0, 0.8, 0]}>
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </Box>
      </group>
    </Interactive>
  );
}

// --- RACK SYSTEM (6m High, Selective Pallet Racking) ---
const LEVELS = [0.1, 1.8, 3.5, 5.2]; 
const BAY_WIDTH = 2.8;
const DEPTH = 1.1;

export function RackBay({ position, materials, bayIndex, rowId }: { position: [number, number, number], materials: MaterialData[], bayIndex: number, rowId: string }) {
  const bayIdStr = bayIndex < 10 ? `0${bayIndex}` : `${bayIndex}`;
  
  return (
    <group position={position}>
      {/* Uprights (Industrial Blue Locked) */}
      <Box args={[0.1, 6.0, 0.1]} position={[-1.4, 3, -DEPTH/2]} material={mats.rackPost} />
      <Box args={[0.1, 6.0, 0.1]} position={[1.4, 3, -DEPTH/2]} material={mats.rackPost} />
      <Box args={[0.1, 6.0, 0.1]} position={[-1.4, 3, DEPTH/2]} material={mats.rackPost} />
      <Box args={[0.1, 6.0, 0.1]} position={[1.4, 3, DEPTH/2]} material={mats.rackPost} />
      
      {/* Industrial Base Plates */}
      <Box args={[0.25, 0.02, 0.25]} position={[-1.4, 0.01, -DEPTH/2]} material={mats.basePlate} />
      <Box args={[0.25, 0.02, 0.25]} position={[1.4, 0.01, -DEPTH/2]} material={mats.basePlate} />
      <Box args={[0.25, 0.02, 0.25]} position={[-1.4, 0.01, DEPTH/2]} material={mats.basePlate} />
      <Box args={[0.25, 0.02, 0.25]} position={[1.4, 0.01, DEPTH/2]} material={mats.basePlate} />

      {/* Side Diagonal Bracing (Industrial Blue Locked) */}
      {[0, 2, 4].map((h, i) => (
        <group key={`bracing-${i}`}>
          <Box args={[0.04, 2.2, 0.04]} position={[-1.4, h + 1.1, 0]} rotation={[i % 2 === 0 ? 0.4 : -0.4, 0, 0]} material={mats.rackPost} />
          <Box args={[0.04, 2.2, 0.04]} position={[1.4, h + 1.1, 0]} rotation={[i % 2 === 0 ? 0.4 : -0.4, 0, 0]} material={mats.rackPost} />
        </group>
      ))}

      {/* Load Beams (Safety Orange Locked) - Thick & Sturdy */}
      {LEVELS.map((h, i) => (
        <group key={`level-${i}`}>
          <Box args={[BAY_WIDTH, 0.14, 0.08]} position={[0, h, -DEPTH/2]} material={mats.rackBeam} />
          <Box args={[BAY_WIDTH, 0.14, 0.08]} position={[0, h, DEPTH/2]} material={mats.rackBeam} />
          
          {/* Industrial Location Code Label */}
          <group position={[0, h + 0.07, DEPTH/2 + 0.041]}>
             <Box args={[0.45, 0.1, 0.01]} material-color="#ffffff" />
             <Text font="/assets/fonts/Inter.woff" position={[0, 0, 0.01]} fontSize={0.06} color="#000000" fontWeight="bold">
               {`${rowId}-${bayIdStr}-0${i+1}`}
             </Text>
          </group>
        </group>
      ))}

      {/* Material Pallets */}
      {materials.map(mat => {
        const match = mat.locationCode.match(/L(\d)P(\d)/);
        if (!match) return null;
        const y = LEVELS[parseInt(match[1]) - 1] + 0.02;
        const x = parseInt(match[2]) === 1 ? -0.7 : 0.7;
        return <InteractivePallet key={mat.id} data={mat} position={[x, y, 0]} />;
      })}
    </group>
  );
}

export function RackRow({ 
  id, position, rotation = [0, 0, 0], bayCount, materials, optimized = false
}: { 
  id: string, position: [number, number, number], rotation?: [number, number, number], bayCount: number, materials: MaterialData[], optimized?: boolean
}) {
  if (optimized) return <OptimizedRackRow id={id} position={position} rotation={rotation} bayCount={bayCount} materials={materials} />;
  return (
    <group position={position} rotation={new THREE.Euler(...rotation)}>
      {/* Overhead Row Identification Sign */}
      <group position={[0, 6.6, 0]}>
        <Box args={[2.0, 1.0, 0.15]} material={mats.rackPost} />
        <Text font="/assets/fonts/Inter.woff" position={[0, 0, 0.08]} fontSize={0.6} color="#ffffff" fontWeight="bold">ROW {id}</Text>
        <Text font="/assets/fonts/Inter.woff" position={[0, 0, -0.08]} rotation={[0, Math.PI, 0]} fontSize={0.6} color="#ffffff" fontWeight="bold">ROW {id}</Text>
      </group>

      {Array.from({ length: bayCount }).map((_, i) => (
        <RackBay 
          key={`bay-${i}`} 
          rowId={id}
          bayIndex={i + 1}
          position={[i * (BAY_WIDTH + 0.1), 0, 0]} 
          materials={materials.filter(m => {
            const match = m.locationCode.match(new RegExp(`${id}-(\\d+)`));
            return match && parseInt(match[1]) === i + 1;
          })} 
        />
      ))}
    </group>
  );
}

// Opt-in Scene05 batching. The existing declarative geometry remains the source
// of dimensions, materials and placement; legacy callers retain their old tree.
type RackPlan = {
  batches: { geometry: THREE.BufferGeometry; material: THREE.Material; matrices: THREE.Matrix4[] }[];
  labels: { matrix: THREE.Matrix4; props: Record<string, any> }[];
  pallets: { matrix: THREE.Matrix4; data: MaterialData }[];
  dispose: () => void;
};

export function buildRackPlan(id: string, bayCount: number, materials: MaterialData[]): RackPlan {
  const batches = new Map<string, RackPlan['batches'][number]>();
  const labels: RackPlan['labels'] = [], pallets: RackPlan['pallets'] = [];
  const ownedMaterials = new Map<string, THREE.Material>();
  function visit(node: React.ReactNode, parent = new THREE.Matrix4(), bay = 'row-sign'): void {
    React.Children.forEach(node, child => {
      if (!React.isValidElement(child)) return;
      const element = child as React.ReactElement<any>, p = element.props, type = element.type;
      // Only expand these known, pure components. Never execute a hook component.
      if (type === RackBay) { visit(RackBay(p), parent, `bay-${p.bayIndex}`); return; }
      if (type === RealisticBox) { visit(RealisticBox(p), parent, bay); return; }
      if (type === IndustrialPlasticPallet) { visit(IndustrialPlasticPallet(), parent, bay); return; }
      if (type === PalletContent) { visit(PalletContent(p), parent, bay); return; }
      const position = new THREE.Vector3().fromArray(p.position || [0, 0, 0]);
      const rotation = p.rotation instanceof THREE.Euler ? p.rotation : new THREE.Euler(...(p.rotation || [0, 0, 0]) as [number, number, number]);
      const scale = typeof p.scale === 'number' ? new THREE.Vector3().setScalar(p.scale) : new THREE.Vector3().fromArray(p.scale || [1, 1, 1]);
      const matrix = parent.clone().multiply(new THREE.Matrix4().compose(position, new THREE.Quaternion().setFromEuler(rotation), scale));
      if (type === InteractivePallet) {
        pallets.push({ matrix, data: p.data });
        visit(PalletContent({ data: p.data, isHovered: false }), matrix, bay);
      } else if (type === Text) {
        const { position: _p, rotation: _r, scale: _s, ...props } = p;
        labels.push({ matrix, props });
      } else if (type === Box || type === Plane || type === Cylinder) {
        let material: THREE.Material = p.material;
        if (!material) {
          const nested = React.Children.toArray(p.children).find(c => React.isValidElement(c) && c.type === 'meshBasicMaterial') as React.ReactElement<any> | undefined;
          const color = nested?.props.color || p['material-color'] || '#ffffff';
          const key = String(color);
          material = ownedMaterials.get(key)!;
          if (!material) { material = new THREE.MeshBasicMaterial({ color }); ownedMaterials.set(key, material); }
        }
        // Unit boxes/planes absorb their dimensions into instance matrices.
        // Cylinders keep the original segment count and exact geometry.
        const kind = type === Box ? 'box' : type === Plane ? 'plane' : 'cylinder';
        // Bound each batch to one bay so narrow views do not submit a whole row.
        const key = `${bay}:${kind}:${kind === 'cylinder' ? JSON.stringify(p.args) : ''}:${material.uuid}`;
        if (kind === 'box') matrix.scale(new THREE.Vector3(...p.args as [number, number, number]));
        if (kind === 'plane') matrix.scale(new THREE.Vector3(p.args[0], p.args[1], 1));
        if (!batches.has(key)) batches.set(key, {
          geometry: kind === 'box' ? new THREE.BoxGeometry(1, 1, 1) : kind === 'plane' ? new THREE.PlaneGeometry(1, 1) : new THREE.CylinderGeometry(...p.args as [number, number, number, number]),
          material, matrices: [],
        });
        batches.get(key)!.matrices.push(matrix);
      } else if (type === 'group' || type === React.Fragment) visit(p.children, matrix, bay);
      else throw new Error('Unsupported rack presentation node');
    });
  }
  visit(RackRow({ id, bayCount, materials, position: [0, 0, 0] }));
  return { batches: [...batches.values()], labels, pallets, dispose() {
    batches.forEach(b => b.geometry.dispose());
    ownedMaterials.forEach(m => m.dispose());
  } };
}

function RackInstances({ geometry, material, matrices, ...props }: RackPlan['batches'][number] & Record<string, any>) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const mesh = ref.current;
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [matrices]);
  // Fiber owns the instance buffers. The rack plan separately owns its geometry and materials.
  return <instancedMesh ref={ref} args={[geometry, material, matrices.length]} {...props} />;
}

export function rackSelectionAt(plan: Pick<RackPlan, 'pallets'>, instanceId: number | undefined) {
  return Number.isInteger(instanceId) && instanceId! >= 0 ? plan.pallets[instanceId!]?.data : undefined;
}

function OptimizedRackRow({ id, position, rotation, bayCount, materials }: {
  id: string; position: [number, number, number]; rotation: [number, number, number]; bayCount: number; materials: MaterialData[];
}) {
  const select = useWarehouseStore(state => state.setSelectedMaterial);
  const plan = useMemo(() => buildRackPlan(id, bayCount, materials), [id, bayCount, materials]);
  const hits = useMemo(() => ({
    geometry: new THREE.BoxGeometry(1.2, 1.6, 1.2),
    material: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    matrices: plan.pallets.map(p => p.matrix.clone().multiply(new THREE.Matrix4().makeTranslation(0, .8, 0))),
  }), [plan]);
  useEffect(() => () => { plan.dispose(); hits.geometry.dispose(); hits.material.dispose(); }, [plan, hits]);
  const choose = (instanceId: number | undefined) => { const data = rackSelectionAt(plan, instanceId); if (data) select(data); };
  return <group position={position} rotation={rotation} name={`BatchedRack_${id}`}>
    {plan.batches.map((b, i) => <RackInstances key={i} {...b} raycast={() => null} />)}
    {plan.labels.map(({ matrix, props }, i) => {
      const row = String(props.children).startsWith('ROW ');
      const bay = !row && props.fontSize === .06;
      return <group key={i} matrix={matrix} matrixAutoUpdate={false}>
        <Text font="/assets/fonts/Inter.woff" {...props} material-side={THREE.FrontSide} raycast={() => null}
          {...(row ? { fontSize: .28, maxWidth: 1.85 } : bay ? { fontSize: .042, maxWidth: .43 } : {})}>{props.children}</Text>
      </group>;
    })}
    {hits.matrices.length > 0 && <Interactive onSelect={event => choose(event.intersection?.instanceId)}>
      <RackInstances {...hits} name={`PalletTargets_${id}`} onClick={(event: { instanceId?: number }) => choose(event.instanceId)} />
    </Interactive>}
  </group>;
}
