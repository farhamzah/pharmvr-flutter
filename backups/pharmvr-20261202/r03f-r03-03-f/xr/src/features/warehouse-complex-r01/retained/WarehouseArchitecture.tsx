import React from 'react';
import {Box,Plane,Cylinder} from '@react-three/drei';
import {WarehouseText as Text} from '../WarehouseText';
import { getWarehouseMaterials } from './WarehouseMaterials';
import { CCTV, FireExtinguisher, SafetyBollard, VentilationDuct, RollerShutter } from './WarehouseDetails';
import { DigitalStatusBoard, EmergencyExitSign } from './DigitalDisplays';
import {warehouseSurface} from '../warehouseSurfaces';

const mats = getWarehouseMaterials('medium');

export function WarehouseLighting() {
  return (
    <>
      <ambientLight intensity={0.5} color="#ffffff" />
      <directionalLight position={[10, 20, 10]} intensity={0.6} color="#ffffff" />
      <directionalLight position={[-10, 20, -10]} intensity={0.3} color="#cbd5e1" />
      
      {/* LED Panels with subtle glow */}
      {[-15, -5, 5, 15].map(x => (
        [-10, 0, 10].map(z => (
          <group key={`light-${x}-${z}`} position={[x, 11.95, z]}>
            <Box args={[2.5, 0.05, 0.8]}>
              <meshBasicMaterial color="#ffffff" />
            </Box>
            <pointLight position={[0, -1, 0]} intensity={0.4} distance={30} color="#f8fafc" />
          </group>
        ))
      ))}

      {/* Cyan Accent Light at QA Desk Area */}
      <pointLight position={[12, 4, -10]} intensity={0.8} distance={10} color="#00e5ff" />
    </>
  );
}

export function WarehouseFloor() {
  return (
    <group>
      {/* Base Floor - High Gloss Industrial Epoxy */}
      <Plane args={[60, 45]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mats.floor} />
      
      {/* 1. Yellow Forklift Lane (Main Aisle) */}
      <Plane args={[5, 35]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <meshBasicMaterial color="#eab308" transparent opacity={0.15} />
      </Plane>
      <Plane args={[0.2, 35]} rotation={[-Math.PI / 2, 0, 0]} position={[-2.5, 0.03, 0]} material={mats.safetyYellow} />
      <Plane args={[0.2, 35]} rotation={[-Math.PI / 2, 0, 0]} position={[2.5, 0.03, 0]} material={mats.safetyYellow} />

      {/* 2. Blue Pedestrian Lane */}
      <Plane args={[1.5, 35]} rotation={[-Math.PI / 2, 0, 0]} position={[18.5, 0.02, 0]}>
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.15} />
      </Plane>
      <Plane args={[0.1, 35]} rotation={[-Math.PI / 2, 0, 0]} position={[17.7, 0.03, 0]} material={mats.safetyBlue} />

      {/* 3. Red Restricted Boundary (Rejected Area) */}
      <Plane args={[8, 8]} rotation={[-Math.PI / 2, 0, 0]} position={[-15, 0.02, 10]}>
        <meshBasicMaterial color="#ef4444" transparent opacity={0.1} />
      </Plane>
      <Plane args={[8, 0.2]} rotation={[-Math.PI / 2, 0, 0]} position={[-15, 0.03, 6]} material={mats.safetyRed} />
      <Plane args={[0.2, 8]} rotation={[-Math.PI / 2, 0, 0]} position={[-11, 0.03, 10]} material={mats.safetyRed} />

      {/* 4. Green Approved Boundary */}
      <Plane args={[16, 20]} rotation={[-Math.PI / 2, 0, 0]} position={[10, 0.02, 0]}>
        <meshBasicMaterial color="#22c55e" transparent opacity={0.05} />
      </Plane>
    </group>
  );
}

export function WarehouseWalls() {
  return (
    <group>
      {/* Structural Walls - Human Scale eye height is 1.7m, Walls are 12m (High Ceiling) */}
      <Box args={[0.4, 12, 35]} position={[-25, 6, 0]} material={mats.wall} />
      <Box args={[0.4, 12, 35]} position={[25, 6, 0]} material={mats.wall} />
      <Box args={[50, 12, 0.4]} position={[0, 6, -17.5]} material={mats.wall} />
      <Box args={[50, 12, 0.4]} position={[0, 6, 17.5]} material={mats.wall} />

      {/* Large Wall Signage */}
      <Text font="/assets/fonts/Inter.woff" position={[0, 9, -17.2]} fontSize={2} color="#94a3b8" fontWeight="bold">PHARMVR GMP FACILITY | CENTRAL WAREHOUSE</Text>
      <Text font="/assets/fonts/Inter.woff" position={[-24.7, 8, -8]} rotation={[0, Math.PI/2, 0]} fontSize={1.2} color="#eab308" fontWeight="bold">QUARANTINE AREA</Text>
      <Text font="/assets/fonts/Inter.woff" position={[24.7, 8, 5]} rotation={[0, -Math.PI/2, 0]} fontSize={1.2} color="#22c55e" fontWeight="bold">APPROVED MATERIAL</Text>
      <Text font="/assets/fonts/Inter.woff" position={[-24.7, 8, 8]} rotation={[0, Math.PI/2, 0]} fontSize={0.8} color="#ef4444" fontWeight="bold">REJECTED MATERIAL</Text>

      {/* Ventilation Ducts - High up */}
      <VentilationDuct position={[0, 11, -12]} length={48} />
      <VentilationDuct position={[0, 11, 12]} length={48} />

      {/* Roof Beams / Trusses */}
      {[-12, -6, 0, 6, 12].map(z => (
        <group key={`truss-${z}`}>
          <Box args={[50, 0.4, 0.4]} position={[0, 11.8, z]} material={mats.duct} />
          {/* Subtle truss structures */}
          <Box args={[0.2, 2, 0.2]} position={[-15, 11, z]} rotation={[0, 0, Math.PI/4]} material={mats.duct} />
          <Box args={[0.2, 2, 0.2]} position={[15, 11, z]} rotation={[0, 0, -Math.PI/4]} material={mats.duct} />
        </group>
      ))}
    </group>
  );
}

function WallLabel({
  position,
  rotation = [0, 0, 0],
  title,
  subtitle,
  color = '#0f172a',
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  subtitle?: string;
  color?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <Box args={[3.2, 1.0, 0.05]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.5} metalness={0.05} />
      </Box>
      <Text font="/assets/fonts/Inter.woff" position={[0, 0.22, 0.035]} fontSize={0.18} color={color} anchorX="center" anchorY="middle" fontWeight="bold">
        {title}
      </Text>
      {subtitle && (
        <Text font="/assets/fonts/Inter.woff" position={[0, -0.16, 0.035]} fontSize={0.12} color="#475569" anchorX="center" anchorY="middle">
          {subtitle}
        </Text>
      )}
    </group>
  );
}

function CeilingPanel({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 6.13, z]}>
      <Box args={[3.0, 0.08, 1.2]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.55} metalness={0.05} />
      </Box>
      <Box args={[2.25, 0.035, 0.45]} position={[0, -0.055, 0]}>
        <meshStandardMaterial color="#eef8ff" emissive="#dff7ff" emissiveIntensity={0.45} />
      </Box>
    </group>
  );
}

function Diffuser({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Box args={[2.2, 0.08, 1.1]}>
        <meshStandardMaterial color="#dbe4ee" roughness={0.65} metalness={0.2} />
      </Box>
      {[-0.36, 0, 0.36].map((z) => (
        <Box key={z} args={[1.7, 0.025, 0.035]} position={[0, -0.065, z]}>
          <meshStandardMaterial color="#94a3b8" />
        </Box>
      ))}
    </group>
  );
}

export function WarehouseFinishedGoodsArchitecture({complexMode=false}:{complexMode?:boolean}={}) {
  const wallColor = '#e8eef5';
  const coveColor = '#cbd5e1';

  return (
    <group>
      {!complexMode&&<><ambientLight intensity={0.6} color="#f8fbff" /><directionalLight position={[7, 8, 5]} intensity={0.55} /></>}
      <Plane args={[28, 20]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow={complexMode}>
        <meshStandardMaterial color={complexMode?'#c4c9c1':'#d7e2ed'} roughness={complexMode ? .62 : .34} metalness={complexMode ? .02 : .08} {...(complexMode?warehouseSurface('epoxy',14,10):{})}/>
      </Plane>

      <Box args={[28, 0.16, 20]} position={[0, 6.18, 0]}>
        <meshStandardMaterial color="#f1f5f9" roughness={0.62} metalness={0.04} />
      </Box>
      <Box args={[0.32, 6.2, 20]} position={[-14, 3.1, 0]}>
        <meshStandardMaterial color={wallColor} roughness={complexMode ? .94 : .54} metalness={0.03} {...(complexMode?warehouseSurface('paint',7,3):{})}/>
      </Box>
      <Box args={[0.32, 6.2, 20]} position={[14, 3.1, 0]}>
        <meshStandardMaterial color={wallColor} roughness={complexMode ? .94 : .54} metalness={0.03} {...(complexMode?warehouseSurface('paint',7,3):{})}/>
      </Box>
      <Box args={[28, 6.2, 0.32]} position={[0, 3.1, -10]}>
        <meshStandardMaterial color={wallColor} roughness={complexMode ? .94 : .54} metalness={0.03} {...(complexMode?warehouseSurface('paint',7,3):{})}/>
      </Box>
      <Box args={[28, 6.2, 0.32]} position={[0, 3.1, 10]}>
        <meshStandardMaterial color={wallColor} roughness={complexMode ? .94 : .54} metalness={0.03} {...(complexMode?warehouseSurface('paint',7,3):{})}/>
      </Box>

      {[-13.75, 13.75].map((x) => (
        <Box key={`floor-cove-x-${x}`} args={[0.26, 0.26, 19.4]} position={[x, 0.13, 0]}>
          <meshStandardMaterial color={coveColor} roughness={0.48} />
        </Box>
      ))}
      {[-9.75, 9.75].map((z) => (
        <Box key={`floor-cove-z-${z}`} args={[27.4, 0.26, 0.26]} position={[0, 0.13, z]}>
          <meshStandardMaterial color={coveColor} roughness={0.48} />
        </Box>
      ))}
      {[-13.75, 13.75].map((x) => (
        <Box key={`ceiling-cove-x-${x}`} args={[0.24, 0.2, 19.4]} position={[x, 6.03, 0]}>
          <meshStandardMaterial color={coveColor} roughness={0.48} />
        </Box>
      ))}
      {[-9.75, 9.75].map((z) => (
        <Box key={`ceiling-cove-z-${z}`} args={[27.4, 0.2, 0.24]} position={[0, 6.03, z]}>
          <meshStandardMaterial color={coveColor} roughness={0.48} />
        </Box>
      ))}

      {[-8, 0, 8].map((x) => [-5, 4].map((z) => <CeilingPanel key={`ceil-${x}-${z}`} x={x} z={z} />))}
      <Diffuser position={[-6, 6.08, -1.5]} />
      <Diffuser position={[6, 6.08, -1.5]} />
      <Box args={[2.4, 0.08, 1.2]} position={[11.6, 6.05, 3.8]}>
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} metalness={0.18} />
      </Box>
      {[-0.45, 0, 0.45].map((z) => (
        <Box key={`return-${z}`} args={[0.05, 0.05, 0.9]} position={[11.6 + z, 6.0, 3.8]}>
          <meshStandardMaterial color="#64748b" />
        </Box>
      ))}

      <Box args={[3.2, 3.2, 0.18]} position={[-10, 1.6, 9.84]}>
        <meshStandardMaterial color="#dbeafe" roughness={0.35} metalness={0.08} />
      </Box>
      <Box args={[0.08, 0.8, 0.12]} position={[-8.7, 1.35, 9.68]}>
        <meshStandardMaterial color="#0f172a" />
      </Box>
      <WallLabel position={[-10, 3.55, 9.66]} rotation={[0, Math.PI, 0]} title="FG STAGING" subtitle="Dari Secondary Packaging" />

      <Box args={[2.4, 1.6, 0.18]} position={[-4.1, 1.65, 9.82]}>
        <meshStandardMaterial color="#e2e8f0" roughness={0.42} metalness={0.12} />
      </Box>
      <Box args={[1.7, 1.0, 0.06]} position={[-4.1, 1.75, 9.68]}>
        <meshStandardMaterial color="#bfdbfe" transparent opacity={0.55} roughness={0.08} />
      </Box>
      {!complexMode&&<Text font="/assets/fonts/Inter.woff" position={[-4.1, 2.9, 9.62]} rotation={[0, Math.PI, 0]} fontSize={0.14} color="#0f172a" anchorX="center" fontWeight="bold">
        JENDELA DOKUMEN
      </Text>}

      {!complexMode&&<><WallLabel position={[-13.78, 2.6, -1.0]} rotation={[0, Math.PI / 2, 0]} title="TEMP 24.2 C" subtitle="RH 48% | IN RANGE" color="#075985" />
      <WallLabel position={[-13.78, 1.45, 1.75]} rotation={[0, Math.PI / 2, 0]} title="TEMP/RH LOG" subtitle="24.2 C | 48% | QA OK" color="#075985" /></>}
      <WallLabel position={[13.78, 2.45, 0.2]} rotation={[0, -Math.PI / 2, 0]} title="FEFO / FIFO" subtitle={complexMode?"Ikuti expiry dan instruksi batch":"EXP 2027-04 first"} color="#14532d" />
      <WallLabel position={[2.0, 3.5, -9.78]} title="ROOM STATUS" subtitle={complexMode?"SYNTHETIC / QA DISPOSITION REQUIRED":"CLEANED | LINE CLEARED | READY"} color="#166534" />
      <WallLabel position={[10.6, 2.9, 9.78]} rotation={[0, Math.PI, 0]} title="DISPATCH EXIT" subtitle="Released stock only" color="#0f766e" />

      <Plane args={[5.4, 2.6]} rotation={[-Math.PI / 2, 0, 0]} position={[-8.0, 0.025, -4.7]}>
        <meshBasicMaterial color="#facc15" transparent opacity={0.2} />
      </Plane>
      <Plane args={[7.0, 2.6]} rotation={[-Math.PI / 2, 0, 0]} position={[1.4, 0.026, -4.7]}>
        <meshBasicMaterial color="#22c55e" transparent opacity={0.16} />
      </Plane>
      <Plane args={[4.8, 2.5]} rotation={[-Math.PI / 2, 0, 0]} position={[9.7, 0.027, -4.7]}>
        <meshBasicMaterial color="#ef4444" transparent opacity={0.14} />
      </Plane>
      <Plane args={[5.8, 2.6]} rotation={[-Math.PI / 2, 0, 0]} position={[9.5, 0.028, 5.3]}>
        <meshBasicMaterial color="#14b8a6" transparent opacity={0.14} />
      </Plane>

      <Text font="/assets/fonts/Inter.woff" position={[-8.0, 0.06, -6.0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.24} color="#a16207" anchorX="center" fontWeight="bold">
        HOLD FOR QA
      </Text>
      <Text font="/assets/fonts/Inter.woff" position={[1.4, 0.06, -6.0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.24} color="#15803d" anchorX="center" fontWeight="bold">
        QA RELEASED
      </Text>
      <Text font="/assets/fonts/Inter.woff" position={[9.7, 0.06, -6.0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.22} color="#b91c1c" anchorX="center" fontWeight="bold">
        HOLD / REJECT
      </Text>
    </group>
  );
}
