import React from 'react';
import { Box, Cylinder, Text } from '@react-three/drei';

function StatusTag({
  label,
  color,
  position = [0, 0.7, 0.58],
}: {
  label: string;
  color: string;
  position?: [number, number, number];
}) {
  return (
    <group position={position}>
      <Box args={[1.18, 0.36, 0.04]}>
        <meshStandardMaterial color={color} roughness={0.42} />
      </Box>
      <Text position={[0, 0, 0.03]} fontSize={0.105} color="#ffffff" anchorX="center" anchorY="middle" fontWeight="bold">
        {label}
      </Text>
    </group>
  );
}

function SmallAttachedLabel({
  position,
  title,
  lines,
  color = '#0f172a',
  width = 1.35,
}: {
  position: [number, number, number];
  title: string;
  lines?: string[];
  color?: string;
  width?: number;
}) {
  return (
    <group position={position}>
      <Box args={[width, 0.58, 0.035]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.52} metalness={0.04} />
      </Box>
      <Text position={[0, 0.2, 0.028]} fontSize={0.07} color={color} anchorX="center" anchorY="middle" fontWeight="bold">
        {title}
      </Text>
      {lines?.map((line, index) => (
        <Text key={line} position={[0, 0.04 - index * 0.14, 0.028]} fontSize={0.052} color="#475569" anchorX="center" anchorY="middle">
          {line}
        </Text>
      ))}
    </group>
  );
}

function PalletStack({
  position,
  status,
  statusColor,
  batch,
  cartonColor = '#d6b07a',
}: {
  position: [number, number, number];
  status: string;
  statusColor: string;
  batch: string;
  cartonColor?: string;
}) {
  const packCode = batch.startsWith('PACK') ? batch : batch.replace('FG-', 'PACK-');

  return (
    <group position={position}>
      <Box args={[2.2, 0.18, 1.25]} position={[0, 0.09, 0]}>
        <meshStandardMaterial color="#b45309" roughness={0.65} />
      </Box>
      {[-0.42, 0.42].map((x) => [0.42, 0.9, 1.38].map((y) => (
        <Box key={`${x}-${y}`} args={[0.72, 0.42, 1.02]} position={[x, y, 0]}>
          <meshStandardMaterial color={cartonColor} roughness={0.58} metalness={0.02} />
        </Box>
      )))}
      <Box args={[2.02, 1.48, 1.12]} position={[0, 1.02, 0]}>
        <meshStandardMaterial color="#ffffff" transparent opacity={0.08} roughness={0.2} />
      </Box>
      <StatusTag label={status} color={statusColor} />
      <Text position={[0, 0.34, 0.58]} fontSize={0.12} color="#1e293b" anchorX="center" fontWeight="bold">
        {batch}
      </Text>
      <SmallAttachedLabel
        position={[0, 1.45, 0.58]}
        title={packCode}
        lines={['FINISHED GOODS', 'QTY 120 CTN']}
        color="#075985"
        width={1.08}
      />
    </group>
  );
}

function RackBay({
  position,
  status,
  color,
}: {
  position: [number, number, number];
  status: string;
  color: string;
}) {
  return (
    <group position={position}>
      <Box args={[3.5, 0.12, 0.12]} position={[0, 0.35, 0]}>
        <meshStandardMaterial color="#64748b" metalness={0.45} roughness={0.32} />
      </Box>
      <Box args={[3.5, 0.12, 0.12]} position={[0, 1.45, 0]}>
        <meshStandardMaterial color="#64748b" metalness={0.45} roughness={0.32} />
      </Box>
      {[-1.65, 1.65].map((x) => (
        <Box key={x} args={[0.12, 2.1, 0.12]} position={[x, 1.1, 0]}>
          <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.28} />
        </Box>
      ))}
      <PalletStack position={[-0.88, 0.02, 0.1]} status={status} statusColor={color} batch="FG-001" cartonColor="#d9b77c" />
      <PalletStack position={[0.88, 0.02, 0.1]} status={status} statusColor={color} batch="FG-002" cartonColor="#caa56d" />
    </group>
  );
}

function TabletopDocument({ position, title, subtitle }: { position: [number, number, number]; title: string; subtitle: string }) {
  return (
    <group position={position} rotation={[-0.18, 0, 0]}>
      <Box args={[0.82, 0.04, 1.02]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.48} />
      </Box>
      <Text position={[0, 0.035, 0.22]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.08} color="#0f172a" anchorX="center" fontWeight="bold">
        {title}
      </Text>
      <Text position={[0, 0.036, -0.15]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.055} color="#475569" anchorX="center">
        {subtitle}
      </Text>
    </group>
  );
}

function DocumentFolder({
  position,
  title,
  color = '#e0f2fe',
}: {
  position: [number, number, number];
  title: string;
  color?: string;
}) {
  return (
    <group position={position} rotation={[-0.16, 0, 0]}>
      <Box args={[0.76, 0.045, 0.52]}>
        <meshStandardMaterial color={color} roughness={0.48} />
      </Box>
      <Box args={[0.28, 0.03, 0.08]} position={[-0.2, 0.038, 0.25]}>
        <meshStandardMaterial color={color} roughness={0.48} />
      </Box>
      <Text position={[0, 0.05, 0.02]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.047} color="#0f172a" anchorX="center" fontWeight="bold">
        {title}
      </Text>
    </group>
  );
}

function StatusStamp({ position, label, color }: { position: [number, number, number]; label: string; color: string }) {
  return (
    <group position={position}>
      <Cylinder args={[0.17, 0.17, 0.06, 24]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.04} />
      </Cylinder>
      <Text position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.045} color="#ffffff" anchorX="center" anchorY="middle" fontWeight="bold">
        {label}
      </Text>
    </group>
  );
}

function CompactChecklistBoard({
  position,
  title,
  rows,
  color = '#0f766e',
}: {
  position: [number, number, number];
  title: string;
  rows: string[];
  color?: string;
}) {
  return (
    <group position={position}>
      <Box args={[1.34, 0.94, 0.04]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </Box>
      <Text position={[0, 0.34, 0.03]} fontSize={0.058} color={color} anchorX="center" fontWeight="bold">
        {title}
      </Text>
      {rows.map((row, index) => (
        <Text key={row} position={[0, 0.16 - index * 0.17, 0.03]} fontSize={0.047} color="#334155" anchorX="center">
          {row}
        </Text>
      ))}
    </group>
  );
}

function PalletJackCue({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -0.22, 0]}>
      <Box args={[1.55, 0.08, 0.12]} position={[0, 0.08, -0.22]}>
        <meshStandardMaterial color="#475569" roughness={0.38} metalness={0.28} />
      </Box>
      <Box args={[1.55, 0.08, 0.12]} position={[0, 0.08, 0.22]}>
        <meshStandardMaterial color="#475569" roughness={0.38} metalness={0.28} />
      </Box>
      <Cylinder args={[0.08, 0.08, 0.07, 16]} position={[-0.82, 0.08, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </Cylinder>
      <Cylinder args={[0.08, 0.08, 0.07, 16]} position={[-0.82, 0.08, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </Cylinder>
      <Cylinder args={[0.035, 0.035, 1.15, 12]} position={[0.88, 0.6, 0]} rotation={[0.2, 0, 0]}>
        <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.35} />
      </Cylinder>
      <Text position={[0.1, 0.35, 0.46]} fontSize={0.07} color="#334155" anchorX="center" fontWeight="bold">
        PALLET TRANSFER
      </Text>
    </group>
  );
}

export function WarehouseFinishedGoodsProps() {
  return (
    <group>
      <group position={[-9.2, 0, 2.1]}>
        <Box args={[3.4, 0.42, 2.2]} position={[0, 0.22, 0]}>
          <meshStandardMaterial color="#cbd5e1" roughness={0.45} metalness={0.18} />
        </Box>
        <PalletStack position={[0, 0.46, -0.08]} status="RECEIVED" statusColor="#0369a1" batch="PACK-001" />
        <Box args={[1.78, 0.34, 0.04]} position={[0, 1.62, 1.03]}>
          <meshStandardMaterial color="#f8fafc" roughness={0.54} />
        </Box>
        <Text position={[0, 1.62, 1.06]} fontSize={0.075} color="#0f172a" anchorX="center" anchorY="middle" fontWeight="bold">
          FROM SECONDARY PACKING
        </Text>
        <SmallAttachedLabel
          position={[-1.22, 1.05, 1.08]}
          title="TRANSFER LABEL"
          lines={['PACK-001', 'FINISHED GOODS']}
          color="#075985"
          width={1.42}
        />
        <PalletJackCue position={[1.95, 0.02, 0.2]} />
      </group>

      <RackBay position={[-7.6, 0, -4.55]} status="QUARANTINE" color="#ca8a04" />
      <RackBay position={[-3.9, 0, -4.55]} status="QUARANTINE" color="#ca8a04" />
      <RackBay position={[0.3, 0, -4.55]} status="RELEASED" color="#16a34a" />
      <RackBay position={[4.0, 0, -4.55]} status="RELEASED" color="#16a34a" />

      <group position={[9.6, 0, -4.6]}>
        <Box args={[4.0, 1.8, 1.5]} position={[0, 0.9, 0]}>
          <meshStandardMaterial color="#fee2e2" roughness={0.58} metalness={0.06} />
        </Box>
        <Box args={[4.12, 0.08, 1.62]} position={[0, 1.84, 0]}>
          <meshStandardMaterial color="#991b1b" roughness={0.44} />
        </Box>
        <StatusTag label="HOLD / REJECTED" color="#dc2626" position={[0, 1.36, 0.84]} />
        <PalletStack position={[-0.95, 0.02, 0.08]} status="HOLD" statusColor="#b91c1c" batch="FG-003" cartonColor="#d1d5db" />
        <SmallAttachedLabel
          position={[1.05, 1.0, 0.84]}
          title="DO NOT DISPATCH"
          lines={['DAMAGED CARTON', 'QA HOLD']}
          color="#b91c1c"
          width={1.35}
        />
        <Box args={[0.08, 1.35, 1.75]} position={[0.25, 0.78, 0]}>
          <meshStandardMaterial color="#b91c1c" roughness={0.4} />
        </Box>
        <Box args={[0.66, 0.42, 0.52]} position={[1.02, 0.42, -0.42]} rotation={[0.08, 0.12, 0]}>
          <meshStandardMaterial color="#e5e7eb" roughness={0.58} />
        </Box>
        <Text position={[1.02, 0.68, -0.13]} fontSize={0.055} color="#b91c1c" anchorX="center" fontWeight="bold">
          DAMAGED
        </Text>
      </group>

      <group position={[5.2, 0, 7.15]} rotation={[0, Math.PI, 0]}>
        <Box args={[3.8, 0.12, 1.45]} position={[0, 0.82, 0]}>
          <meshStandardMaterial color="#cbd5e1" roughness={0.38} metalness={0.25} />
        </Box>
        <Box args={[0.12, 1.5, 1.3]} position={[-1.72, 0.78, 0]}>
          <meshStandardMaterial color="#94a3b8" roughness={0.42} metalness={0.25} />
        </Box>
        <Box args={[0.12, 1.5, 1.3]} position={[1.72, 0.78, 0]}>
          <meshStandardMaterial color="#94a3b8" roughness={0.42} metalness={0.25} />
        </Box>
        <TabletopDocument position={[-0.72, 0.93, 0.1]} title="STOCK CARD" subtitle="FG-001 | BAL 120" />
        <TabletopDocument position={[0.36, 0.94, 0.08]} title="BMR/BPR" subtitle="QA REVIEW OK" />
        <Cylinder args={[0.035, 0.035, 0.75, 12]} position={[1.08, 1.02, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color="#1e293b" />
        </Cylinder>
        <StatusStamp position={[1.12, 1.0, 0.25]} label="QA OK" color="#16a34a" />
        <StatusStamp position={[1.5, 0.99, 0.08]} label="RELEASED" color="#059669" />
        <group position={[-1.35, 1.35, -0.68]}>
          <Box args={[1.25, 0.78, 0.045]}>
            <meshStandardMaterial color="#f8fafc" roughness={0.48} />
          </Box>
          {['Batch PACK-001', 'Qty 120 ctn', 'Loc STG-A01', 'Checked QA'].map((row, index) => (
            <Text key={row} position={[0, 0.24 - index * 0.16, 0.03]} fontSize={0.055} color={index === 3 ? '#166534' : '#334155'} anchorX="center">
              {row}
            </Text>
          ))}
        </group>
        <SmallAttachedLabel
          position={[1.18, 1.34, 0.62]}
          title="STATUS LABEL"
          lines={['HOLD -> RELEASED', 'QA SIGNATURE']}
          color="#0f766e"
          width={1.34}
        />
        <CompactChecklistBoard
          position={[0.72, 1.48, -0.66]}
          title="QA DECISION"
          rows={['Batch PACK-001', 'Status: Released', 'Checked by QA']}
          color="#166534"
        />
        <DocumentFolder position={[-1.18, 1.02, 0.45]} title="FG TRANSFER NOTE" color="#dbeafe" />
        <DocumentFolder position={[-0.28, 1.03, 0.46]} title="WH LOGBOOK" color="#fef3c7" />
        <DocumentFolder position={[0.62, 1.04, 0.47]} title="DISPATCH CHECK" color="#dcfce7" />
        <DocumentFolder position={[-1.3, 1.03, -0.28]} title="TEMP/RH LOG" color="#e0f2fe" />
        <DocumentFolder position={[-0.4, 1.04, -0.28]} title="CLEANING LOG" color="#f1f5f9" />
        <Text position={[0, 1.3, -0.76]} fontSize={0.13} color="#0f172a" anchorX="center" fontWeight="bold">
          QA RELEASE / STOCK CARD DESK
        </Text>
      </group>

      <group position={[10.2, 0, 4.9]}>
        <Box args={[4.2, 0.18, 2.0]} position={[0, 0.09, 0]}>
          <meshStandardMaterial color="#94a3b8" roughness={0.45} metalness={0.25} />
        </Box>
        <PalletStack position={[-0.85, 0.22, 0]} status="QA RELEASED" statusColor="#059669" batch="FG-001" cartonColor="#d9b77c" />
        <Box args={[0.72, 1.2, 1.6]} position={[1.35, 0.72, 0]}>
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </Box>
        <Text position={[1.35, 1.38, 0.84]} fontSize={0.11} color="#0f172a" anchorX="center" fontWeight="bold">
          DISPATCH SLIP
        </Text>
        <Text position={[1.35, 1.16, 0.84]} fontSize={0.068} color="#475569" anchorX="center">
          TRANSFER TO FG WAREHOUSE
        </Text>
        <SmallAttachedLabel
          position={[-1.62, 1.55, 0.85]}
          title="DISPATCH READY"
          lines={['QA RELEASED', 'FEFO PRIORITY 1']}
          color="#047857"
          width={1.38}
        />
        <Text position={[0, 1.95, -1.15]} fontSize={0.15} color="#0f766e" anchorX="center" fontWeight="bold">
          FG DISPATCH STAGING
        </Text>
        <CompactChecklistBoard
          position={[1.65, 1.45, -0.9]}
          title="DISPATCH CHECK"
          rows={['QA release OK', 'Stock card OK', 'FEFO/FIFO OK', 'Dispatch note OK']}
          color="#0f766e"
        />
        <Box args={[0.08, 0.08, 2.1]} position={[0, 0.08, -1.28]}>
          <meshStandardMaterial color="#0f766e" roughness={0.38} />
        </Box>
        <Box args={[0.08, 0.08, 2.1]} position={[1.2, 0.08, -1.28]}>
          <meshStandardMaterial color="#0f766e" roughness={0.38} />
        </Box>
      </group>

      <group position={[12.6, 1.45, 1.9]} rotation={[0, -Math.PI / 2, 0]}>
        <Box args={[2.4, 1.5, 0.08]}>
          <meshStandardMaterial color="#f8fafc" roughness={0.48} />
        </Box>
        {['FG-001 EXP 2027-04', 'FG-002 EXP 2027-08', 'FG-003 HOLD'].map((row, index) => (
          <Text key={row} position={[0, 0.44 - index * 0.34, 0.055]} fontSize={0.09} color={index === 2 ? '#b91c1c' : '#14532d'} anchorX="center">
            {row}
          </Text>
        ))}
        <Text position={[0, -0.6, 0.055]} fontSize={0.07} color="#334155" anchorX="center">
          Dispatch Priority: PACK-001
        </Text>
        <Text position={[0, 0.66, 0.055]} fontSize={0.11} color="#0f172a" anchorX="center" fontWeight="bold">
          FEFO/FIFO DISPATCH BOARD
        </Text>
      </group>
    </group>
  );
}
