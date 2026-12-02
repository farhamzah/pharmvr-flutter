import React from 'react';
import { Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useCoatingStore } from '../../../stores/useCoatingStore';

const COLORS = {
  panel: '#1e293b',
  header: '#38bdf8',
  text: '#f8fafc',
  accent: '#0ea5e9',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  border: '#334155'
};

const PanelBase: React.FC<{ args: [number, number], title: string, children: React.ReactNode }> = ({ args, title, children }) => (
  <group>
    <mesh castShadow>
      <planeGeometry args={args} />
      <meshStandardMaterial color={COLORS.panel} transparent opacity={0.9} />
    </mesh>
    <mesh position={[0, args[1]/2, 0.005]}>
      <planeGeometry args={[args[0], 0.08]} />
      <meshStandardMaterial color={COLORS.accent} emissive={COLORS.accent} emissiveIntensity={0.2} />
      <Text position={[0, 0, 0.01]} fontSize={0.04} color="white" fontWeight="bold">{title}</Text>
    </mesh>
    {/* Subtle Glow Border */}
    <mesh position={[0, 0, -0.005]}>
      <planeGeometry args={[args[0] + 0.02, args[1] + 0.02]} />
      <meshBasicMaterial color={COLORS.accent} transparent opacity={0.1} />
    </mesh>
    {children}
  </group>
);

export const RoomStatusPanel: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { step, completeRoomCheck } = useCoatingStore();
  
  return (
    <group position={position} rotation={rotation}>
      <Interactive onSelect={completeRoomCheck}>
        <PanelBase args={[0.8, 0.6]} title="ROOM STATUS">
          <group position={[-0.35, 0.15, 0.01]}>
             <Text fontSize={0.03} color={COLORS.header} anchorX="left" fontWeight="bold">STATUS:</Text>
             <Text position={[0, -0.05, 0]} fontSize={0.05} color={step === 'idle' ? COLORS.warning : COLORS.success} anchorX="left" fontWeight="bold">
               {step === 'idle' ? 'CHECKING...' : 'CLEANED'}
             </Text>
             
             <Text position={[0, -0.15, 0]} fontSize={0.03} color={COLORS.header} anchorX="left" fontWeight="bold">PROCESS:</Text>
             <Text position={[0, -0.2, 0]} fontSize={0.04} color="white" anchorX="left">TABLET COATING</Text>
             
             <Text position={[0, -0.3, 0]} fontSize={0.03} color={COLORS.header} anchorX="left" fontWeight="bold">BATCH:</Text>
             <Text position={[0, -0.35, 0]} fontSize={0.04} color="white" anchorX="left">COA-001</Text>
             
             {step === 'idle' && <Text position={[0, -0.45, 0]} fontSize={0.025} color={COLORS.accent} anchorX="left">TAP TO VERIFY ROOM STATUS</Text>}
          </group>
        </PanelBase>
      </Interactive>
    </group>
  );
};

export const LineClearanceChecklist: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { checklist, updateChecklist, completeLineClearance } = useCoatingStore();
  
  const items = [
    { key: 'previousProductRemoved', label: "Previous product removed" },
    { key: 'areaCleaned', label: "Area cleaned & inspected" },
    { key: 'equipmentCleaned', label: "Equipment cleaned & calibrated" },
    { key: 'batchRecordReady', label: "Batch document available" },
    { key: 'materialApproved', label: "Material status: APPROVED" }
  ];

  return (
    <group position={position} rotation={rotation}>
      <PanelBase args={[1.0, 0.8]} title="LINE CLEARANCE CHECKLIST">
        <group position={[-0.45, 0.25, 0.01]}>
          {items.map((item, i) => (
            <Interactive key={i} onSelect={() => updateChecklist(item.key as any, !checklist[item.key as keyof typeof checklist])}>
              <group position={[0, -i * 0.12, 0]}>
                 <mesh position={[0.02, 0, 0]}><planeGeometry args={[0.05, 0.05]} /><meshStandardMaterial color={checklist[item.key as keyof typeof checklist] ? COLORS.success : COLORS.border} /></mesh>
                 <Text position={[0.02, 0, 0.01]} fontSize={0.04} color="white">{checklist[item.key as keyof typeof checklist] ? "✓" : ""}</Text>
                 <Text position={[0.1, 0, 0]} fontSize={0.035} color="white" anchorX="left">{item.label}</Text>
              </group>
            </Interactive>
          ))}
          
          <Interactive onSelect={completeLineClearance}>
             <mesh position={[0.45, -0.65, 0]}>
                <planeGeometry args={[0.4, 0.1]} />
                <meshStandardMaterial color={COLORS.accent} />
                <Text position={[0, 0, 0.01]} fontSize={0.03} color="white" fontWeight="bold">COMPLETE LC</Text>
             </mesh>
          </Interactive>
        </group>
      </PanelBase>
    </group>
  );
};

export const CoatingFlowPanel: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <PanelBase args={[2.0, 0.6]} title="TABLET COATING PROCESS FLOW">
      <group position={[-0.9, 0, 0.01]}>
        {[
          "Uncoated", "Loading", "Preheat", "Spraying", "Drying", "Cooling", "Discharge", "QC"
        ].map((step, i) => (
          <group key={i} position={[i * 0.25, 0, 0]}>
             <mesh><circleGeometry args={[0.08, 32]} /><meshStandardMaterial color={COLORS.accent} /></mesh>
             <Text position={[0, 0, 0.01]} fontSize={0.02} color="white" fontWeight="bold">{i+1}</Text>
             <Text position={[0, -0.15, 0]} fontSize={0.025} color="white" fontWeight="bold">{step}</Text>
             {i < 7 && <Text position={[0.12, 0, 0]} fontSize={0.05} color={COLORS.header}>→</Text>}
          </group>
        ))}
      </group>
    </PanelBase>
  </group>
);

export const SafetySignage: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <group position={[-0.3, 0, 0]}>
       <mesh><planeGeometry args={[0.5, 0.5]} /><meshStandardMaterial color="#facc15" /></mesh>
       <Text position={[0, 0.15, 0.01]} fontSize={0.06} color="black" fontWeight="bold">CAUTION</Text>
       <Text position={[0, -0.05, 0.01]} fontSize={0.025} color="black" textAlign="center">
         MOVING PARTS{"\n"}DURING OPERATION{"\n"}WEAR PROPER PPE
       </Text>
    </group>
    <group position={[0.3, 0, 0]}>
       <mesh><planeGeometry args={[0.5, 0.5]} /><meshStandardMaterial color="#3b82f6" /></mesh>
       <Text position={[0, 0.15, 0.01]} fontSize={0.05} color="white" fontWeight="bold">NOTICE</Text>
       <Text position={[0, -0.05, 0.01]} fontSize={0.025} color="white" textAlign="center">
         CHECK BATCH RECORD{"\n"}REPORT DEVIATIONS{"\n"}TO QA IMMEDIATELY
       </Text>
    </group>
  </group>
);

export const QualityParameters: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { performQC, qcResults } = useCoatingStore();

  return (
    <group position={position} rotation={rotation}>
      <Interactive onSelect={performQC}>
        <PanelBase args={[0.86, 0.72]} title="QUALITY CHECK">
           <group position={[-0.38, 0.22, 0.01]}>
              {[
                ["Appearance", qcResults.appearance],
                ["Weight gain", qcResults.weightGain],
                ["Color uniformity", qcResults.uniformity],
                ["Defects", qcResults.defects.length > 0 ? qcResults.defects.join(', ') : 'None'],
                ["BMR status", qcResults.appearance === 'Pending' ? 'Pending IPC' : 'Ready to record']
              ].map((pair, i) => (
                <group key={i} position={[0, -i * 0.088, 0]}>
                   <Text fontSize={0.021} color={COLORS.header} anchorX="left" fontWeight="bold" maxWidth={0.28}>{pair[0]}:</Text>
                   <Text position={[0.34, 0, 0]} fontSize={0.021} color="white" anchorX="left" maxWidth={0.4}>{pair[1]}</Text>
                </group>
              ))}
              <Text position={[0, -0.48, 0]} fontSize={0.021} color={COLORS.accent} anchorX="left">TAP TO PERFORM IPC SAMPLING</Text>
           </group>
        </PanelBase>
      </Interactive>
    </group>
  );
};
