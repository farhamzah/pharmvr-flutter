import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Box} from '@react-three/drei';
import {WarehouseText as Text} from '../WarehouseText';
import {warehouseSurface} from '../warehouseSurfaces';

function WallLabel({ position, rotation, title, subtitle }: {
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  subtitle: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <Box args={[2.6, 0.72, 0.06]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.55} />
      </Box>
      <Text font="/assets/fonts/Inter.woff" position={[0, 0.14, 0.04]} fontSize={0.095} color="#075985" anchorX="center" fontWeight="bold">
        {title}
      </Text>
      <Text font="/assets/fonts/Inter.woff" position={[0, -0.11, 0.04]} fontSize={0.048} color="#475569" anchorX="center" maxWidth={2.25} textAlign="center">
        {subtitle}
      </Text>
    </group>
  );
}

/** Scene05-only manufactured structure. Envelope, station coordinates and domain labels stay unchanged.
 * Geometry is batched by finish; ceiling diffusers are emissive surfaces, not extra lights.
 */
function WarehouseStructure() {
  const batches = useMemo(() => {
    const parts: THREE.BufferGeometry[][] = [[], [], [], []];
    const box = (batch: number, size: [number,number,number], at: [number,number,number], angle=0) => {
      const g=new THREE.BoxGeometry(...size);g.rotateZ(angle);g.translate(...at);parts[batch].push(g);
    };
    for (const z of [-14,-7,0,7,14]) {
      box(0,[49.2,.16,.18],[0,7.75,z]);
      box(0,[49.2,.10,.12],[0,7.20,z]);
      for(let x=-22;x<24;x+=4) box(0,[4.02,.065,.065],[x,7.475,z],Math.atan2(.55,4)*(Math.round(x/4)%2 ? 1 : -1));
      for(const x of [-24.55,24.55]) {
        box(0,[.26,7.6,.28],[x,3.8,z]);
        box(1,[.40,.12,.42],[x,.06,z]);
      }
    }
    // Shallow panel joints and a restrained impact-resistant lower wall band.
    for(const x of [-24.80,24.80]) {
      box(1,[.035,.65,34.1],[x,.37,0]);
      for(let z=-16;z<=16;z+=2)box(1,[.018,7.4,.012],[x,4.4,z]);
      box(1,[.018,.024,34.1],[x,3.1,0]);
    }
    for(const z of [-17.29,17.29]) {
      box(1,[49.2,.65,.035],[0,.37,z]);
      for(let x=-24;x<=24;x+=2) {
        if(z<0&&x>-20&&x<-12)continue;
        box(1,[.012,7.4,.018],[x,4.4,z]);
      }
      box(1,[49.2,.024,.018],[0,6.65,z]);
    }
    for(const z of [-12,-4,5,13])for(const x of [-18,-8,8,18]) {
      box(0,[3.8,.09,.38],[x,7.94,z]);
      box(3,[3.35,.025,.24],[x,7.88,z]);
      for(const dx of [-1.45,1.45])box(0,[.025,.2,.025],[x+dx,8.07,z]);
    }
    // Existing receiving-door perimeter, recessed tracks and manufactured slat edges.
    for(const x of [-19.8,-12.2])box(0,[.20,5.85,.22],[x,2.925,-17.07]);
    box(0,[7.8,.20,.24],[-16,5.85,-17.07]);
    for(let y=.32;y<5.65;y+=.32)box(1,[7.3,.018,.035],[-16,y,-17.19]);
    // No new openings, access claims or interlock behaviour.
    for(const x of [-19.14,-17.86])box(0,[.055,2.18,.06],[x,1.35,17.20]);
    box(0,[1.34,.055,.06],[-18.5,2.44,17.20]);
    box(2,[1.08,.42,.025],[-18.5,.55,17.23]);
    return parts.map(list=>{const g=mergeGeometries(list);list.forEach(p=>p.dispose());return g;});
  },[]);
  useEffect(()=>()=>batches.forEach(g=>g.dispose()),[batches]);
  return <group name="Scene05 manufactured shell detailing">
    {batches.map((geometry,i)=><mesh key={i} geometry={geometry}>
      <meshStandardMaterial color={['#53656d','#b2bebc','#8b989b','#f3f3e6'][i]} roughness={i===2?.48:.72} metalness={i===2?.45:.15} envMapIntensity={.3} emissive={i===3?'#f7efda':'#000000'} emissiveIntensity={i===3?.3:0}/>
    </mesh>)}
  </group>;
}

export function RawMaterialWarehouseArchitecture({complexMode=false}:{complexMode?:boolean}={}) {
  return (
    <group>
      <Box args={[50, 0.16, 35]} position={[0, -0.08, 0]} receiveShadow={complexMode}>
        <meshStandardMaterial color={complexMode?'#bec5bc':'#a6b2b0'} roughness={complexMode ? .62 : .82} metalness={0.02} {...(complexMode?warehouseSurface('epoxy',25,17.5):{})}/>
      </Box>
      <Box args={[50, 0.16, 35]} position={[0, 8.2, 0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.58} side={2} />
      </Box>

      <Box args={[50, 8.2, 0.36]} position={[0, 4.1, -17.5]}>
        <meshStandardMaterial color="#e4e8e4" roughness={complexMode ? .94 : .56} {...(complexMode?warehouseSurface('paint',12,4):{})}/>
      </Box>
      <Box args={[50, 8.2, 0.36]} position={[0, 4.1, 17.5]}>
        <meshStandardMaterial color="#e4e8e4" roughness={complexMode ? .94 : .56} {...(complexMode?warehouseSurface('paint',12,4):{})}/>
      </Box>
      <Box args={[0.36, 8.2, 35]} position={[-25, 4.1, 0]}>
        <meshStandardMaterial color="#e4e8e4" roughness={complexMode ? .94 : .56} {...(complexMode?warehouseSurface('paint',8,4):{})}/>
      </Box>
      <Box args={[0.36, 8.2, 35]} position={[25, 4.1, 0]}>
        <meshStandardMaterial color="#e4e8e4" roughness={complexMode ? .94 : .56} {...(complexMode?warehouseSurface('paint',8,4):{})}/>
      </Box>

      {[
        [0, 0.1, -17.25, 0, 0, 0, 49.2, 0.18, 0.18],
        [0, 0.1, 17.25, 0, 0, 0, 49.2, 0.18, 0.18],
        [-24.75, 0.1, 0, 0, 0, 0, 0.18, 0.18, 34.3],
        [24.75, 0.1, 0, 0, 0, 0, 0.18, 0.18, 34.3],
        [0, 8.03, -17.25, 0, 0, 0, 49.2, 0.18, 0.18],
        [0, 8.03, 17.25, 0, 0, 0, 49.2, 0.18, 0.18],
        [-24.75, 8.03, 0, 0, 0, 0, 0.18, 0.18, 34.3],
        [24.75, 8.03, 0, 0, 0, 0, 0.18, 0.18, 34.3],
      ].map(([x, y, z, rx, ry, rz, sx, sy, sz], index) => (
        <Box key={index} args={[sx, sy, sz]} position={[x, y, z]} rotation={[rx, ry, rz]}>
          <meshStandardMaterial color="#cbd5e1" roughness={0.62} />
        </Box>
      ))}

      <WarehouseStructure />

      {[
        [-12, 8.1, -6],
        [10, 8.1, -6],
        [-12, 8.1, 8],
        [10, 8.1, 8],
      ].map(([x, y, z]) => (
        <group key={`${x}-${z}`} position={[x, y, z]}>
          <Box args={[1.65, 0.05, 1.0]}>
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </Box>
          <Box args={[1.2, 0.04, 0.55]} position={[0, -0.03, 0]}>
            <meshStandardMaterial color="#bfdbfe" roughness={0.55} />
          </Box>
        </group>
      ))}

      {!complexMode&&<WallLabel
        position={[-24.78, 2.35, -1.2]}
        rotation={[0, Math.PI / 2, 0]}
        title="TEMP/RH OK"
        subtitle="Warehouse Condition Log"
      />}
      <WallLabel
        position={[24.78, 2.35, 0.3]}
        rotation={[0, -Math.PI / 2, 0]}
        title="FEFO"
        subtitle={complexMode?"Ikuti expiry dan instruksi batch":"RM-001 | EXP 2027-05 | Priority 1"}
      />
      <WallLabel
        position={[18.0, 2.35, 17.28]}
        rotation={[0, Math.PI, 0]}
        title={complexMode?"TRANSFER RM KE PENIMBANGAN":"TO WEIGHING / DISPENSING"}
        subtitle={complexMode?"Jalur barang terkontrol; bukan akses personel":"Released material transfer only"}
      />

      <group position={[-18.5, 2.5, 17.28]} rotation={[0, Math.PI, 0]}>
        <Box args={[2.8, 1.5, 0.1]}>
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </Box>
        <Text font="/assets/fonts/Inter.woff" position={[0, 0.46, 0.08]} fontSize={0.095} color="#0f766e" anchorX="center" fontWeight="bold">
          ROOM STATUS
        </Text>
        <Text font="/assets/fonts/Inter.woff" position={[0, 0.12, 0.08]} fontSize={0.052} color="#0f172a" anchorX="center">
          {complexMode?"STORAGE ZONING / LOCAL PREVIEW":"CLEANED | LINE CLEARED | READY"}
        </Text>
        <Text font="/assets/fonts/Inter.woff" position={[0, -0.2, 0.08]} fontSize={0.046} color="#475569" anchorX="center">
          {complexMode?"Kondisi sesuai master data tervalidasi":"Pressure +12 Pa | RH 48%"}
        </Text>
      </group>

      <group position={[-18.5, 1.35, 17.32]} rotation={[0, Math.PI, 0]}>
        <Box args={[1.2, 2.1, 0.12]}>
          <meshStandardMaterial color="#e5e7eb" roughness={0.45} />
        </Box>
        <Box args={[0.38, 0.48, 0.04]} position={[0, 0.42, 0.08]}>
          <meshStandardMaterial color="#bfdbfe" roughness={0.4} transparent opacity={0.72} />
        </Box>
        <Box args={[0.08, 0.08, 0.06]} position={[0.42, -0.2, 0.09]}>
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </Box>
      </group>

      <Box args={[7.4, 5.7, 0.24]} position={[-16, 2.85, -17.34]}>
        <meshStandardMaterial color="#cbd5e1" roughness={0.48} metalness={0.2} />
      </Box>
      {[-18.8, -17.6, -16.4, -15.2, -14.0, -12.8].map((x) => (
        <Box key={`dock-panel-${x}`} args={[0.06, 5.45, 0.04]} position={[x, 2.85, -17.17]}>
          <meshStandardMaterial color="#94a3b8" roughness={0.52} />
        </Box>
      ))}
      {[1.1, 2.25, 3.4, 4.55].map((y) => (
        <Box key={`dock-slat-${y}`} args={[7.2, 0.055, 0.05]} position={[-16, y, -17.15]}>
          <meshStandardMaterial color="#94a3b8" roughness={0.52} />
        </Box>
      ))}
      <Box args={[0.28, 0.9, 0.32]} position={[-19.9, 0.55, -17.03]}>
        <meshStandardMaterial color="#111827" roughness={0.45} />
      </Box>
      <Box args={[0.28, 0.9, 0.32]} position={[-12.1, 0.55, -17.03]}>
        <meshStandardMaterial color="#111827" roughness={0.45} />
      </Box>
      <group position={[-16, 6.23, -17.02]}>
        <Box args={[4.1, 0.52, 0.08]}>
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.1} />
        </Box>
        <Text font="/assets/fonts/Inter.woff" position={[0, 0, 0.065]} fontSize={0.24} color="#facc15" anchorX="center" anchorY="middle" fontWeight="bold">
          RECEIVING DOCK 01
        </Text>
      </group>

      <Box args={[5.2, 0.035, 31]} position={[0, 0.025, 0]}>
        <meshBasicMaterial color="#eab308" transparent opacity={0.16} />
      </Box>
      <Box args={[0.18, 0.04, 31]} position={[-2.7, 0.045, 0]}>
        <meshBasicMaterial color="#eab308" />
      </Box>
      <Box args={[0.18, 0.04, 31]} position={[2.7, 0.045, 0]}>
        <meshBasicMaterial color="#eab308" />
      </Box>
      {[-13, -8, -3, 2, 7, 12].map((z) => (
        <group key={`aisle-chevron-${z}`} position={[0, 0.065, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <Box args={[1.15, 0.06, 0.05]} position={[-0.38, 0, 0]} rotation={[0, 0, 0.55]}>
            <meshBasicMaterial color="#ca8a04" transparent opacity={0.82} />
          </Box>
          <Box args={[1.15, 0.06, 0.05]} position={[0.38, 0, 0]} rotation={[0, 0, -0.55]}>
            <meshBasicMaterial color="#ca8a04" transparent opacity={0.82} />
          </Box>
        </group>
      ))}
      <Text font="/assets/fonts/Inter.woff" position={[0, 0.08, 14.5]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.34} color="#854d0e" anchorX="center" fontWeight="bold">
        FORKLIFT AISLE - KEEP CLEAR
      </Text>

      <Box args={[2.2, 0.035, 31]} position={[complexMode?-20.5:-5.15, 0.052, 0]}>
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.11} />
      </Box>
      {[-15, -11, -7, -3, 1, 5, 9, 13].map((z) => (
        <Box key={`walkway-stripe-${z}`} args={[1.7, 0.04, 0.08]} position={[complexMode?-20.5:-5.15, 0.075, z]} rotation={[0, 0.45, 0]}>
          <meshBasicMaterial color="#0ea5e9" transparent opacity={0.55} />
        </Box>
      ))}

      <Box args={[7.5, 0.035, 6.5]} position={[-16, 0.03, -3.8]}>
        <meshBasicMaterial color="#facc15" transparent opacity={0.18} />
      </Box>
      <Box args={[21, 0.035, 18]} position={[8, 0.032, 0]}>
        <meshBasicMaterial color="#22c55e" transparent opacity={0.08} />
      </Box>
      <Box args={[6.5, 0.035, 6.5]} position={[-18.6, 0.034, 10.5]}>
        <meshBasicMaterial color="#ef4444" transparent opacity={0.12} />
      </Box>
    </group>
  );
}

export default RawMaterialWarehouseArchitecture;
