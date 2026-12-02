import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Box, Cylinder, Text } from '@react-three/drei';
import { generateDummyMaterials } from '../../../data/warehouseMaterials';
import { RackRow } from '../../warehouse/storage/WarehouseRacks';

/** Local fixture supports and rack-end finish; shared RackRow geometry/data are untouched. */
function WarehouseFixtureDetail() {
  const batches=useMemo(()=>{
    const parts: THREE.BufferGeometry[][]=[[],[],[]];
    const box=(i:number,size:[number,number,number],at:[number,number,number])=>{
      const g=new THREE.BoxGeometry(...size);g.translate(...at);parts[i].push(g);
    };
    for(const [x,z,width,depth,top] of [[-12.4,-12.6,2.4,.9,.58],[-12,5.6,2.6,1,.56],[11,8.8,2,.86,.56],[13.8,-12.15,3.2,.95,.58],[19.15,9.25,1.05,.68,.76]]) {
      for(const dx of [-width/2+.12,width/2-.12])for(const dz of [-depth/2+.1,depth/2-.1]) {
        box(0,[.055,top-.06,.055],[x+dx,(top-.06)/2,z+dz]);
        box(1,[.08,.035,.08],[x+dx,.018,z+dz]);
      }
      box(0,[width-.18,.055,.04],[x,.16,z-depth/2+.1]);
      box(0,[width-.18,.055,.04],[x,.16,z+depth/2-.1]);
      box(0,[width,.04,.025],[x,top+.02,z+depth/2]);
    }
    // Receiving pallets have fork entries, not solid floating slabs. Existing load positions retained.
    for(const [x,z] of [[-17.4,-11.4],[-15.7,-10.8],[-20.7,9.75],[-19.1,10.55],[17.52,11.55]]) {
      for(const dx of [-.65,0,.65])box(2,[.18,.09,.95],[x+dx,.045,z]);
      for(const [dx,dz] of [[-.42,-.14],[.16,.12]])for(const y of [.19,.86]) {
        const g=new THREE.CylinderGeometry(.258,.258,.035,24);g.translate(x+dx,y,z+dz);parts[0].push(g);
      }
    }
    // Front/back rails and shelves complete the two local low racks within their existing footprints.
    for(const [x,z] of [[-13.8,-5],[-17,10.2]]) {
      for(const dx of [-2.1,2.1])box(0,[.1,1.65,.1],[x+dx,.825,z-.72]);
      for(const y of [.38,1.18])box(0,[4.7,.045,.75],[x,y-.04,z-.36]);
    }
    // Existing main rack aisle markers gain actual brackets, no extra labels or status decisions.
    for(const z of [-8.05,-1.85,4.35,10.55])box(0,[.07,.75,.07],[2.8,2.85,z]);
    // Sampling booth panel edging, not a claim about containment/filter performance.
    for(const x of [-13.55,-10.45])box(0,[.045,2.15,.045],[x,1.08,6.395]);
    box(0,[3.1,.06,.06],[-12,2.18,6.37]);
    return parts.map(list=>{const g=mergeGeometries(list);list.forEach(p=>p.dispose());return g;});
  },[]);
  useEffect(()=>()=>batches.forEach(g=>g.dispose()),[batches]);
  return <group name="Scene05 fixture construction">
    {batches.map((geometry,i)=><mesh key={i} geometry={geometry}>
      <meshStandardMaterial color={['#8b999e','#343d42','#9a794e'][i]} roughness={i===0?.48:.8} metalness={i===0?.55:0} envMapIntensity={.4}/>
    </mesh>)}
  </group>;
}

function ZoneFloor({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <Box args={[5.2, 0.035, 2.7]} position={position}>
      <meshStandardMaterial color={color} roughness={0.74} transparent opacity={0.34} />
    </Box>
  );
}

function StatusTag({ position, label, color }: { position: [number, number, number]; label: string; color: string }) {
  return (
    <group position={position}>
      <Box args={[1.3, 0.32, 0.04]}>
        <meshStandardMaterial color={color} roughness={0.5} />
      </Box>
      <Text position={[0, 0, 0.035]} fontSize={0.055} color="#ffffff" anchorX="center" anchorY="middle" fontWeight="bold">
        {label}
      </Text>
    </group>
  );
}

function Pallet({ position, color = '#d6b979', label, statusColor }: {
  position: [number, number, number];
  color?: string;
  label: string;
  statusColor: string;
}) {
  return (
    <group position={position}>
      <Box args={[1.65, 0.05, 0.95]} position={[0, 0.115, 0]}>
        <meshStandardMaterial color="#c0843d" roughness={0.75} />
      </Box>
      <Cylinder args={[0.25, 0.25, 0.75, 28]} position={[-0.42, 0.55, -0.14]}>
        <meshStandardMaterial color={color} roughness={0.54} metalness={0.08} />
      </Cylinder>
      <Cylinder args={[0.25, 0.25, 0.75, 28]} position={[0.16, 0.55, 0.12]}>
        <meshStandardMaterial color={color} roughness={0.54} metalness={0.08} />
      </Cylinder>
      <Box args={[0.45, 0.5, 0.42]} position={[0.58, 0.44, -0.12]}>
        <meshStandardMaterial color="#f1e4bb" roughness={0.68} />
      </Box>
      <StatusTag position={[0, 0.88, 0.52]} label={label} color={statusColor} />
    </group>
  );
}

function Rack({ position, label, labelColor, zoneLabel }: {
  position: [number, number, number];
  label: string;
  labelColor: string;
  zoneLabel: string;
}) {
  return (
    <group position={position}>
      <Box args={[4.7, 0.12, 0.16]} position={[0, 0.38, 0]}>
        <meshStandardMaterial color="#334155" roughness={0.55} />
      </Box>
      <Box args={[4.7, 0.12, 0.16]} position={[0, 1.18, 0]}>
        <meshStandardMaterial color="#334155" roughness={0.55} />
      </Box>
      {[-2.1, -0.7, 0.7, 2.1].map((x) => (
        <Box key={x} args={[0.1, 1.65, 0.12]} position={[x, 0.8, 0]}>
          <meshStandardMaterial color="#334155" roughness={0.55} />
        </Box>
      ))}
      <Text position={[0, 1.48, 0.04]} fontSize={0.06} color={labelColor} anchorX="center" fontWeight="bold">
        {label}
      </Text>
      <Text position={[0, 1.34, 0.04]} fontSize={0.035} color="#475569" anchorX="center">
        {zoneLabel}
      </Text>
    </group>
  );
}

function Board({ position, rotation, title, lines, color = '#075985' }: {
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  lines: string[];
  color?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <Box args={[2.55, 1.35, 0.08]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.52} />
      </Box>
      <Text position={[0, 0.48, 0.06]} fontSize={0.085} color={color} anchorX="center" fontWeight="bold">
        {title}
      </Text>
      {lines.map((line, index) => (
        <Text key={line} position={[-1.06, 0.24 - index * 0.17, 0.06]} fontSize={0.044} color="#334155" anchorX="left">
          {line}
        </Text>
      ))}
    </group>
  );
}

function CompactProcessCard({ position, rotation, title, lines, color = '#075985' }: {
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  lines: string[];
  color?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <Box args={[1.65, 0.84, 0.055]}>
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </Box>
      <Box args={[1.65, 0.14, 0.06]} position={[0, 0.35, 0.012]}>
        <meshStandardMaterial color={color} roughness={0.42} />
      </Box>
      <Text position={[0, 0.35, 0.055]} fontSize={0.05} color="#ffffff" anchorX="center" anchorY="middle" fontWeight="bold">
        {title}
      </Text>
      {lines.map((line, index) => (
        <Text key={line} position={[-0.72, 0.18 - index * 0.13, 0.055]} fontSize={0.033} color="#334155" anchorX="left">
          {line}
        </Text>
      ))}
    </group>
  );
}

function MaterialStatusCard({ position, rotation, status, color, code = 'RM-001', batch = 'RM-2406-A', date = '2026-06-26' }: {
  position: [number, number, number];
  rotation?: [number, number, number];
  status: string;
  color: string;
  code?: string;
  batch?: string;
  date?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <Box args={[0.86, 0.5, 0.045]}>
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </Box>
      <Box args={[0.86, 0.12, 0.05]} position={[0, 0.19, 0.01]}>
        <meshStandardMaterial color={color} roughness={0.42} />
      </Box>
      <Text position={[0, 0.19, 0.05]} fontSize={0.032} color="#ffffff" anchorX="center" anchorY="middle" fontWeight="bold">
        {status}
      </Text>
      <Text position={[-0.36, 0.05, 0.05]} fontSize={0.022} color="#0f172a" anchorX="left">
        Material: {code}
      </Text>
      <Text position={[-0.36, -0.045, 0.05]} fontSize={0.022} color="#0f172a" anchorX="left">
        Batch: {batch}
      </Text>
      <Text position={[-0.36, -0.14, 0.05]} fontSize={0.022} color="#475569" anchorX="left">
        Date: {date} | Init: QA
      </Text>
    </group>
  );
}

function FloorFlowStep({ position, label, color }: { position: [number, number, number]; label: string; color: string }) {
  return (
    <group position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <Box args={[1.55, 0.48, 0.04]}>
        <meshBasicMaterial color={color} transparent opacity={0.24} />
      </Box>
      <Box args={[0.62, 0.14, 0.05]} position={[0.78, 0, 0]} rotation={[0, 0, 0.78]}>
        <meshBasicMaterial color={color} transparent opacity={0.64} />
      </Box>
      <Box args={[0.62, 0.14, 0.05]} position={[0.78, 0, 0]} rotation={[0, 0, -0.78]}>
        <meshBasicMaterial color={color} transparent opacity={0.64} />
      </Box>
      <Text position={[-0.12, 0, 0.04]} fontSize={0.13} color="#0f172a" anchorX="center" anchorY="middle" fontWeight="bold">
        {label}
      </Text>
    </group>
  );
}

function ProcessFlowPath() {
  return (
    <group>
      <FloorFlowStep position={[-16.4, 0.085, -8.0]} label="RECEIVING" color="#0284c7" />
      <FloorFlowStep position={[-16.0, 0.086, -1.05]} label="QUARANTINE" color="#eab308" />
      <FloorFlowStep position={[-12.2, 0.087, 3.1]} label="QC SAMPLE" color="#2563eb" />
      <FloorFlowStep position={[2.2, 0.088, 10.9]} label="RELEASED" color="#16a34a" />
      <FloorFlowStep position={[15.5, 0.089, 10.9]} label="TO DISPENSING" color="#0f766e" />
    </group>
  );
}

function Forklift({ position, rotation = [0, 0, 0] }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <Box args={[1.45, 0.85, 1.9]} position={[0, 0.62, 0]}>
        <meshStandardMaterial color="#f59e0b" roughness={0.42} metalness={0.15} />
      </Box>
      <Box args={[1.0, 1.25, 0.9]} position={[0.05, 1.38, -0.2]}>
        <meshStandardMaterial color="#1f2937" roughness={0.45} metalness={0.25} />
      </Box>
      <Box args={[0.82, 0.82, 0.04]} position={[0.05, 1.42, 0.27]}>
        <meshStandardMaterial color="#dbeafe" transparent opacity={0.48} roughness={0.15} />
      </Box>
      <Box args={[0.16, 3.3, 0.12]} position={[-0.58, 1.75, -1.08]}>
        <meshStandardMaterial color="#111827" roughness={0.38} metalness={0.5} />
      </Box>
      <Box args={[0.16, 3.3, 0.12]} position={[0.58, 1.75, -1.08]}>
        <meshStandardMaterial color="#111827" roughness={0.38} metalness={0.5} />
      </Box>
      <Box args={[1.25, 0.12, 0.14]} position={[0, 3.2, -1.08]}>
        <meshStandardMaterial color="#111827" roughness={0.38} metalness={0.5} />
      </Box>
      <Box args={[0.18, 0.08, 1.6]} position={[-0.38, 0.18, -1.65]}>
        <meshStandardMaterial color="#374151" roughness={0.35} metalness={0.55} />
      </Box>
      <Box args={[0.18, 0.08, 1.6]} position={[0.38, 0.18, -1.65]}>
        <meshStandardMaterial color="#374151" roughness={0.35} metalness={0.55} />
      </Box>
      {[[-0.6, 0.32, 0.75], [0.6, 0.32, 0.75], [-0.6, 0.32, -0.72], [0.6, 0.32, -0.72]].map(([x, y, z]) => (
        <Cylinder key={`${x}-${z}`} args={[0.28, 0.28, 0.22, 24]} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color="#111827" roughness={0.55} />
        </Cylinder>
      ))}
      <Text position={[0, 1.05, 0.97]} fontSize={0.16} color="#111827" anchorX="center" fontWeight="bold">
        RM FORKLIFT
      </Text>
    </group>
  );
}

function SafetyBollard({ position, color = '#f59e0b' }: { position: [number, number, number]; color?: string }) {
  return (
    <group position={position}>
      <Cylinder args={[0.08, 0.08, 0.8, 18]} position={[0, 0.4, 0]}>
        <meshStandardMaterial color={color} roughness={0.48} metalness={0.18} />
      </Cylinder>
      <Box args={[0.22, 0.025, 0.22]} position={[0, 0.02, 0]}>
        <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.35} />
      </Box>
    </group>
  );
}

function GuardRail({ position, rotation = [0, 0, 0], width = 4.8, color = '#f59e0b' }: {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  color?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      {[-width / 2, width / 2].map((x) => (
        <SafetyBollard key={x} position={[x, 0, 0]} color={color} />
      ))}
      <Box args={[width, 0.07, 0.07]} position={[0, 0.7, 0]}>
        <meshStandardMaterial color={color} roughness={0.45} metalness={0.12} />
      </Box>
      <Box args={[width, 0.055, 0.055]} position={[0, 0.36, 0]}>
        <meshStandardMaterial color={color} roughness={0.45} metalness={0.12} />
      </Box>
    </group>
  );
}

function RackLocationSign({ position, label, color = '#1e40af' }: {
  position: [number, number, number];
  label: string;
  color?: string;
}) {
  return (
    <group position={position}>
      <Box args={[1.0, 0.3, 0.05]}>
        <meshStandardMaterial color={color} roughness={0.46} metalness={0.08} />
      </Box>
      <Text position={[0, 0.02, 0.04]} fontSize={0.075} color="#ffffff" anchorX="center" anchorY="middle" fontWeight="bold">
        {label}
      </Text>
    </group>
  );
}

function ReceivingStation() {
  return (
    <group position={[-12.4, 0, -12.6]}>
      <Box args={[2.4, 0.12, 0.9]} position={[0, 0.58, 0]}>
        <meshStandardMaterial color="#d1d5db" roughness={0.48} metalness={0.25} />
      </Box>
      <Box args={[0.74, 0.08, 0.52]} position={[-0.55, 0.68, 0.02]}>
        <meshStandardMaterial color="#ffffff" roughness={0.55} />
      </Box>
      <Box args={[0.35, 0.22, 0.28]} position={[0.32, 0.76, 0.0]}>
        <meshStandardMaterial color="#475569" roughness={0.45} />
      </Box>
      <Box args={[0.52, 0.34, 0.06]} position={[0.82, 0.83, -0.08]} rotation={[0.35, 0, 0]}>
        <meshStandardMaterial color="#0f172a" roughness={0.42} />
      </Box>
      <Text position={[0, 1.14, 0.03]} fontSize={0.08} color="#0369a1" anchorX="center" fontWeight="bold">
        SUPPLIER DOC CHECK
      </Text>
      <Text position={[0, 0.99, 0.03]} fontSize={0.044} color="#334155" anchorX="center">
        Receiving label station
      </Text>
      <CompactProcessCard
        position={[1.55, 1.02, 0.08]}
        title="RECEIVING CHECK"
        color="#0284c7"
        lines={['RM-001', 'Batch RM-2406-A', 'Supplier Checked', 'Container intact']}
      />
    </group>
  );
}

function SamplingBooth() {
  return (
    <group position={[-12.0, 0, 5.6]}>
      <Box args={[3.05, 2.15, 0.08]} position={[0, 1.08, -0.72]}>
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} metalness={0.15} />
      </Box>
      <Box args={[0.08, 2.15, 1.55]} position={[-1.55, 1.08, 0.02]}>
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} metalness={0.15} />
      </Box>
      <Box args={[0.08, 2.15, 1.55]} position={[1.55, 1.08, 0.02]}>
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} metalness={0.15} />
      </Box>
      <Box args={[2.85, 0.08, 1.35]} position={[0, 2.18, 0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.42} />
      </Box>
      <Box args={[2.65, 0.045, 0.52]} position={[0, 2.12, 0.02]}>
        <meshStandardMaterial color="#dbeafe" emissive="#bfdbfe" emissiveIntensity={0.18} roughness={0.35} />
      </Box>
      <Box args={[2.6, 0.12, 1.0]} position={[0, 0.56, 0]}>
        <meshStandardMaterial color="#d1d5db" roughness={0.48} metalness={0.25} />
      </Box>
      <Box args={[0.42, 0.42, 0.42]} position={[-0.62, 0.83, 0.0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.55} />
      </Box>
      <Cylinder args={[0.16, 0.16, 0.26, 24]} position={[0.1, 0.8, 0.02]}>
        <meshStandardMaterial color="#e0f2fe" roughness={0.35} transparent opacity={0.82} />
      </Cylinder>
      <Cylinder args={[0.035, 0.035, 0.9, 12]} position={[0.62, 0.82, 0.04]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color="#64748b" roughness={0.42} metalness={0.35} />
      </Cylinder>
      <Box args={[0.55, 0.04, 0.4]} position={[0.72, 0.82, 0]}>
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </Box>
      <StatusTag position={[0, 1.45, 0.72]} label="QC SAMPLING" color="#0369a1" />
      <Text position={[0, 1.24, 0.72]} fontSize={0.05} color="#334155" anchorX="center">
        Sample thief | Sample Taken
      </Text>
      <CompactProcessCard
        position={[-1.05, 1.05, 0.78]}
        title="QC TESTING"
        color="#2563eb"
        lines={['Sample label applied', 'Sampling log signed', 'Status: SAMPLE TAKEN', 'Await QC result']}
      />
    </group>
  );
}

function PalletJack({ position, rotation = [0, 0, 0] }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <Box args={[0.16, 0.08, 1.55]} position={[-0.22, 0.14, 0]}>
        <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.45} />
      </Box>
      <Box args={[0.16, 0.08, 1.55]} position={[0.22, 0.14, 0]}>
        <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.45} />
      </Box>
      <Box args={[0.72, 0.12, 0.18]} position={[0, 0.24, 0.58]}>
        <meshStandardMaterial color="#f59e0b" roughness={0.45} metalness={0.12} />
      </Box>
      <Cylinder args={[0.035, 0.035, 1.15, 12]} position={[0, 0.8, 0.66]} rotation={[0.28, 0, 0]}>
        <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.45} />
      </Cylinder>
      {[-0.32, 0.32].map((x) => (
        <Cylinder key={x} args={[0.09, 0.09, 0.08, 16]} position={[x, 0.1, -0.65]} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color="#111827" roughness={0.55} />
        </Cylinder>
      ))}
    </group>
  );
}

function ReleaseDecisionStation() {
  return (
    <group position={[11.0, 0, 8.8]}>
      <Box args={[2.0, 0.12, 0.86]} position={[0, 0.56, 0]}>
        <meshStandardMaterial color="#d1d5db" roughness={0.48} metalness={0.22} />
      </Box>
      <Box args={[0.72, 0.08, 0.5]} position={[-0.44, 0.67, 0.02]}>
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </Box>
      <Box args={[0.52, 0.1, 0.38]} position={[0.48, 0.7, 0]}>
        <meshStandardMaterial color="#dcfce7" roughness={0.48} />
      </Box>
      <Text position={[0.48, 0.77, 0.21]} fontSize={0.055} color="#047857" anchorX="center" fontWeight="bold">
        RELEASED
      </Text>
      <CompactProcessCard
        position={[0, 1.28, 0.04]}
        title="QA/QC RELEASE"
        color="#0f766e"
        lines={['QC Result: PASS', 'Status: RELEASED', 'Ready for Dispensing', 'QA/QC checked']}
      />
    </group>
  );
}

function RejectReasonBoard() {
  return (
    <CompactProcessCard
      position={[-17.0, 1.05, 9.0]}
      title="HOLD REASON"
      color="#dc2626"
      lines={['QC FAILED / DAMAGED PACK', 'DO NOT USE', 'Segregated by QA', 'Movement blocked']}
    />
  );
}

function TransferChecklistStation() {
  return (
    <group position={[18.2, 0, 9.25]}>
      <CompactProcessCard
        position={[0, 1.35, 0.05]}
        title="TRANSFER CHECK"
        color="#0f766e"
        lines={['Released status verified', 'FEFO priority checked', 'Stock card updated', 'Temp/RH OK', 'Transfer note completed']}
      />
      <Box args={[1.05, 0.06, 0.68]} position={[0.95, 0.76, 0]}>
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </Box>
      <Text position={[0.95, 0.82, 0.36]} fontSize={0.045} color="#0f766e" anchorX="center" fontWeight="bold">
        REQUISITION OK
      </Text>
    </group>
  );
}

function DocumentationStation() {
  return (
    <group position={[13.8, 0, -12.15]}>
      <Box args={[3.2, 0.12, 0.95]} position={[0, 0.58, 0]}>
        <meshStandardMaterial color="#d1d5db" roughness={0.48} metalness={0.24} />
      </Box>
      <Box args={[0.78, 0.08, 0.52]} position={[-0.98, 0.7, 0.02]}>
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </Box>
      <Box args={[0.78, 0.08, 0.52]} position={[-0.18, 0.71, 0.02]}>
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </Box>
      <Box args={[0.78, 0.08, 0.52]} position={[0.62, 0.72, 0.02]}>
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </Box>
      <Box args={[0.46, 0.14, 0.34]} position={[1.25, 0.78, 0.0]}>
        <meshStandardMaterial color="#334155" roughness={0.42} />
      </Box>
      <CompactProcessCard
        position={[0, 1.34, 0.05]}
        title="RAW MATERIAL DOCUMENTATION"
        color="#075985"
        lines={['Traceability Record', 'Supplier + receiving record', 'Sampling + QC release record', 'Stock card + Temp/RH log', 'Transfer note to dispensing']}
      />
      {['SUPPLIER', 'SAMPLING', 'QC RELEASE'].map((label, index) => (
        <Text key={label} position={[-0.98 + index * 0.8, 0.79, 0.31]} fontSize={0.028} color="#334155" anchorX="center" fontWeight="bold">
          {label}
        </Text>
      ))}
    </group>
  );
}

export function RawMaterialWarehouseProps() {
  const approvedA = useMemo(() => generateDummyMaterials('RM-A', 5), []);
  const approvedB = useMemo(() => generateDummyMaterials('RM-B', 5), []);
  const approvedC = useMemo(() => generateDummyMaterials('RM-C', 5), []);
  const releasedMaterials = useMemo(
    () => generateDummyMaterials('REL-01', 4).map((material) => ({ ...material, status: 'Approved' as const })),
    [],
  );
  const quarantineMaterials = useMemo(() => generateDummyMaterials('QUA-01', 2), []);

  return (
    <group>
      <WarehouseFixtureDetail />
      <ProcessFlowPath />
      <ZoneFloor position={[-16.0, 0.025, -11.0]} color="#bae6fd" />
      <ZoneFloor position={[-16.0, 0.026, -3.8]} color="#fde68a" />
      <ZoneFloor position={[-12.0, 0.027, 5.6]} color="#dbeafe" />
      <ZoneFloor position={[18.0, 0.03, 11.5]} color="#ccfbf1" />

      <Pallet position={[-17.4, 0, -11.4]} label="RECEIVED" statusColor="#0284c7" />
      <Pallet position={[-15.7, 0, -10.8]} label="RM-001" statusColor="#0369a1" />
      <MaterialStatusCard position={[-17.35, 1.15, -10.75]} status="RECEIVED" color="#0284c7" />
      <CompactProcessCard
        position={[-17.2, 1.25, -10.0]}
        title="WAITING QUARANTINE"
        color="#0284c7"
        lines={['Received label applied', 'Supplier docs checked', 'Not yet released']}
      />
      <ReceivingStation />
      <GuardRail position={[-16.0, 0, -8.85]} width={6.8} color="#0284c7" />
      <RackLocationSign position={[-18.7, 1.52, -8.95]} label="RECEIVING" color="#0369a1" />
      <RackRow optimized id="QUA-01" position={[-18.6, 0, -4.8]} rotation={[0, Math.PI / 2, 0]} bayCount={2} materials={quarantineMaterials} />
      <Rack position={[-13.8, 0, -5.0]} label="QUARANTINE" labelColor="#ca8a04" zoneLabel="Awaiting QC Sampling / Release" />
      <MaterialStatusCard position={[-15.25, 1.15, -4.05]} status="QUARANTINE" color="#ca8a04" />
      <CompactProcessCard
        position={[-13.7, 1.18, -3.75]}
        title="NOT FOR USE"
        color="#ca8a04"
        lines={['Before QC Release', 'No weighing transfer', 'Yellow status card']}
      />
      <GuardRail position={[-16.0, 0, -1.7]} width={6.5} color="#eab308" />
      <RackLocationSign position={[-18.9, 1.62, -1.82]} label="QTN-01" color="#ca8a04" />

      <SamplingBooth />
      <MaterialStatusCard position={[-10.25, 1.16, 5.75]} status="SAMPLE TAKEN" color="#2563eb" />

      <RackRow optimized id="RM-A" position={[4.0, 0, -6.2]} bayCount={5} materials={approvedA} />
      <RackRow optimized id="RM-B" position={[4.0, 0, 0.0]} bayCount={5} materials={approvedB} />
      <RackRow optimized id="RM-C" position={[4.0, 0, 6.2]} bayCount={5} materials={approvedC} />
      <RackRow optimized id="REL-01" position={[4.0, 0, 12.4]} bayCount={4} materials={releasedMaterials} />
      <RackLocationSign position={[2.8, 3.2, -8.05]} label="RM-A01" />
      <RackLocationSign position={[2.8, 3.2, -1.85]} label="RM-B01" />
      <RackLocationSign position={[2.8, 3.2, 4.35]} label="RM-C01" />
      <RackLocationSign position={[2.8, 3.2, 10.55]} label="REL-01" color="#0f766e" />
      <GuardRail position={[2.0, 0, 14.55]} width={20} color="#16a34a" />
      <ReleaseDecisionStation />
      <MaterialStatusCard position={[9.9, 1.08, 10.15]} status="RELEASED" color="#0f766e" />

      <Pallet position={[-20.7, 0, 9.75]} label="HOLD" statusColor="#dc2626" color="#f8fafc" />
      <Pallet position={[-19.1, 0, 10.55]} label="REJECT" statusColor="#b91c1c" color="#e5e7eb" />
      <MaterialStatusCard position={[-20.0, 1.15, 11.25]} status="HOLD" color="#ca8a04" batch="RM-2406-H" />
      <MaterialStatusCard position={[-18.55, 1.15, 11.25]} status="REJECTED" color="#dc2626" batch="RM-2406-R" />
      <Rack position={[-17.0, 0, 10.2]} label="REJECTED / HOLD" labelColor="#dc2626" zoneLabel="DO NOT USE" />
      <GuardRail position={[-18.2, 0, 7.25]} width={5.6} color="#dc2626" />
      <GuardRail position={[-15.35, 0, 10.2]} rotation={[0, Math.PI / 2, 0]} width={5.6} color="#dc2626" />
      <RejectReasonBoard />

      <Board
        position={[24.72, 2.3, 0.4]}
        rotation={[0, -Math.PI / 2, 0]}
        title="FEFO PRIORITY"
        color="#0f766e"
        lines={['1. RM-001 | EXP 2027-05', '2. RM-002 | EXP 2027-08', '3. RM-003 | EXP 2028-01', 'RM-001 = transfer priority']}
      />
      <Board
        position={[16.8, 2.0, 17.22]}
        rotation={[0, Math.PI, 0]}
        title="STOCK CARD"
        lines={['Code: RM-001', 'Batch: RM-2406-A', 'Qty: 125 kg', 'Loc: REL-01-L01P1', 'Status: RELEASED', 'Checked: QA/QC']}
      />
      <Board
        position={[10.2, 1.78, -10.6]}
        title="STOCK CARD"
        lines={['RM-001 | RM-2406-A', 'Qty 125 kg', 'Loc REL-01-L01P1', 'Status RELEASED', 'Signed QA/QC']}
      />
      <Board
        position={[13.4, 1.78, -10.6]}
        title="FEFO PRIORITY"
        color="#0f766e"
        lines={['1. RM-001 | EXP 2027-05', '2. RM-002 | EXP 2027-08', '3. RM-003 | EXP 2028-01', 'Use priority 1 first']}
      />
      <DocumentationStation />

      <group position={[18.0, 0, 11.5]}>
        <Box args={[2.2, 0.12, 0.9]} position={[0, 0.52, 0]}>
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} metalness={0.2} />
        </Box>
        <Pallet position={[-0.48, 0, 0.05]} label="ISSUE OK" statusColor="#0f766e" />
        <Box args={[0.22, 0.9, 1.1]} position={[1.25, 0.55, 0]}>
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </Box>
        <Box args={[0.9, 0.12, 0.08]} position={[1.25, 0.22, 0.42]}>
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </Box>
        <Text position={[0, 1.28, 0.02]} fontSize={0.08} color="#0f766e" anchorX="center" fontWeight="bold">
          TRANSFER TO DISPENSING
        </Text>
      </group>
      <PalletJack position={[20.3, 0, 11.15]} rotation={[0, -Math.PI / 2, 0]} />
      <GuardRail position={[18.0, 0, 8.1]} width={5.8} color="#0f766e" />
      <TransferChecklistStation />
      <Board
        position={[18.6, 1.78, 8.6]}
        title="TO WEIGHING"
        color="#0f766e"
        lines={['Released status only', 'FEFO checked', 'Stock card updated', 'Material requisition OK']}
      />
      <Forklift position={[0.4, 0, 8.6]} rotation={[0, Math.PI, 0]} />
    </group>
  );
}

export default RawMaterialWarehouseProps;
