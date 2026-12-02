import React, { useState } from 'react';
import { RoundedBox, Text, Billboard, Box } from '@react-three/drei';
import { useQCStore } from '../../stores/useQCStore';
import { LabHotspot } from './QCLabRoom';

export const SampleReceivingStation: React.FC<{ position: [number, number, number]; sampleIdentity?: { batch: string; product: string; id?: string }; compact?: boolean }> = ({ position, sampleIdentity = { batch: 'TBL-260512', product: 'Paracetamol 500 mg' }, compact = false }) => {
  const { isSampleReceived, isBatchVerified, setSampleReceived, verifyBatch, setMessage } = useQCStore();
  const [isScanned, setIsScanned] = useState(false);

  const handleScan = () => {
    if (!isSampleReceived) {
      setMessage('Pick up the sample container first.', 'warning');
      return;
    }
    setIsScanned(true);
    verifyBatch(sampleIdentity.batch);
    setMessage(`Barcode scanned. Batch ${sampleIdentity.batch} identified.`, 'success');
  };

  return (
    <group position={position}>
      {/* 1. STAINLESS STEEL RECEIVING TABLE */}
      {!compact && <group position={[0, 0, 0]}>
        <mesh position={[0, 0.85, 0]} receiveShadow>
          <boxGeometry args={[2.5, 0.05, 1.0]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Table Frame & Legs */}
        {[[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.425, z]}>
            <cylinderGeometry args={[0.03, 0.03, 0.85]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>
        ))}
      </group>}

      {/* 2. COMPUTER SYSTEM (QC LOGIN) */}
      {!compact && <group position={[0.5, 0.87, -0.2]} rotation={[0, -0.2, 0]}>
        {/* Monitor */}
        <group position={[0, 0.3, 0]}>
          <mesh><boxGeometry args={[0.6, 0.4, 0.03]} /><meshStandardMaterial color="#1e293b" /></mesh>
          <group position={[0, 0, 0.02]}>
            <mesh><planeGeometry args={[0.58, 0.38]} /><meshStandardMaterial color="#0f172a" /></mesh>
            <Text position={[0, 0.15, 0.01]} fontSize={0.03} color="#38bdf8" fontWeight="bold">QC SAMPLE LOGIN</Text>
            
            {isScanned ? (
              <group position={[-0.26, 0.08, 0.01]}>
                <Text position={[0, 0, 0]} fontSize={0.018} color="#4ade80" anchorX="left">Product: {sampleIdentity.product}</Text>
                <Text position={[0, -0.03, 0]} fontSize={0.018} color="white" anchorX="left">Batch No: {sampleIdentity.batch}</Text>
                <Text position={[0, -0.08, 0]} fontSize={0.014} color="#38bdf8" fontWeight="bold" anchorX="left">REQUIRED TESTS:</Text>
                <Text position={[0, -0.15, 0]} fontSize={0.012} color="#cbd5e1" anchorX="left" maxWidth={0.5}>
                  Appearance, Weight Variation, Hardness, Friability, Disintegration, Dissolution, Assay.
                </Text>
              </group>
            ) : (
              <Text position={[0, -0.05, 0.01]} fontSize={0.02} color="#94a3b8">WAITING FOR SCAN...</Text>
            )}
          </group>
        </group>
        {/* Keyboard */}
        <mesh position={[0, 0.02, 0.3]}><boxGeometry args={[0.4, 0.01, 0.15]} /><meshStandardMaterial color="#475569" /></mesh>
      </group>}

      {/* 3. BARCODE SCANNER & STAND */}
      <group position={[-0.2, 0.87, 0.2]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.02, 0.04, 0.1]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <group 
          position={[0, 0.1, 0]} 
          rotation={[0.5, 0, 0]}
          onClick={handleScan}
          onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = 'default'; }}
        >
          <mesh><boxGeometry args={[0.06, 0.15, 0.1]} /><meshStandardMaterial color="#334155" /></mesh>
          <mesh position={[0, 0.04, 0.051]}><planeGeometry args={[0.04, 0.02]} /><meshBasicMaterial color={isScanned ? "#ef4444" : "#1e293b"} /></mesh>
          <Text position={[0, 0.1, 0]} fontSize={0.015} color="white">SCANNER</Text>
        </group>
      </group>

      {/* 4. SAMPLE CONTAINER (INTERACTIVE) */}
      <group 
        position={[-0.8, 0.87, 0]} 
        onClick={() => setSampleReceived(true)}
        onPointerOver={() => !isSampleReceived && (document.body.style.cursor = 'pointer')}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}
      >
        {!isSampleReceived ? (
          <group>
            <mesh castShadow position={[0, 0.1, 0]}>
              <boxGeometry args={[0.25, 0.2, 0.25]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            {/* Label on Container */}
            <group position={[0, 0.1, 0.126]}>
              <mesh><planeGeometry args={[0.2, 0.15]} /><meshStandardMaterial color="white" /></mesh>
              <Text position={[0, 0.05, 0.01]} fontSize={0.012} color="#1e3a8a" fontWeight="bold">{sampleIdentity.batch}</Text>
              <Text position={[0, 0, 0.01]} fontSize={0.008} color="black" textAlign="center">
                {sampleIdentity.product.toUpperCase()}{"\n"}{sampleIdentity.id ?? 'Status: Under QC Testing'}
              </Text>
            </group>
          </group>
        ) : (
          <Text position={[0, 0.05, 0]} fontSize={0.015} color="#94a3b8">SAMPLE PICKED</Text>
        )}
      </group>

      {/* 5. SAMPLE LOGBOOK & PRINTER */}
      <group position={[-0.8, 0.87, 0.35]}>
        {/* Logbook */}
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI/2, 0, 0.2]}>
          <planeGeometry args={[0.3, 0.4]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <Text position={[0, 0.015, 0]} rotation={[-Math.PI/2, 0, 0.2]} fontSize={0.015} color="#1e3a8a" fontWeight="bold">SAMPLE LOGBOOK</Text>
        
        {/* Label Printer */}
        <group position={[0.3, 0.05, 0]}>
          <mesh><boxGeometry args={[0.2, 0.1, 0.15]} /><meshStandardMaterial color="#475569" /></mesh>
          <mesh position={[0, 0, 0.076]}><planeGeometry args={[0.08, 0.02]} /><meshStandardMaterial color="white" /></mesh>
          <Text position={[0, 0.08, 0]} fontSize={0.012} color="#94a3b8">LABEL PRINTER</Text>
        </group>
      </group>

      {/* 6. DOCUMENT FOLDERS (REQUIRED) */}
      <group position={[1.0, 0.87, 0.3]}>
        {[
          { label: "BATCH RECORD", color: "#1e3a8a" },
          { label: "QC CHECKLIST", color: "#10b981" },
          { label: "COA", color: "#f59e0b" },
          { label: "DEVIATION", color: "#ef4444" }
        ].map((doc, i) => (
          <group key={i} position={[0, i * 0.03, -i * 0.02]}>
            <mesh><boxGeometry args={[0.3, 0.02, 0.4]} /><meshStandardMaterial color={doc.color} /></mesh>
            <Text position={[-0.12, 0.015, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.018} color="white" fontWeight="bold" anchorX="left">{doc.label}</Text>
          </group>
        ))}
      </group>

      {/* 7. EDUCATIONAL PANEL */}
      <LabHotspot 
        position={[0, 2.0, 0]} 
        title="SAMPLE RECEIVING & WEIGHT VARIATION" 
        description="Verify sample identity before testing. Weight variation confirms uniformity of tablet mass."
        sop="Scan barcode to verify batch details. Ensure sample status is 'Under QC Testing'."
      />
    </group>
  );
};

export const GlasswareInventory: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Shelving Unit */}
      <mesh><boxGeometry args={[1.5, 2.0, 0.4]} /><meshStandardMaterial color="#f1f5f9" /></mesh>
      {/* Glassware Rows */}
      {[0.5, 1.0, 1.5].map(y => (
        <group key={y} position={[0, y - 1, 0.21]}>
          <mesh><boxGeometry args={[1.4, 0.02, 0.1]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
          {[-0.5, -0.2, 0.1, 0.4].map(x => (
            <mesh key={x} position={[x, 0.1, 0]}><cylinderGeometry args={[0.03, 0.03, 0.1]} /><meshPhysicalMaterial color="white" transparent opacity={0.3} transmission={1} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
};
