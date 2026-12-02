import React, { useState, useRef } from 'react';
import { Text, Billboard, RoundedBox, Ring, Sphere } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSecondaryPackingStore, PackingStep, RejectReason } from '../../../stores/useSecondaryPackingStore';
import { COLORS } from '../props/SecondaryPackingEnvironment';

// --- TELEPORT POINT COMPONENT ---

export const TeleportPoint: React.FC<{ 
  position: [number, number, number], 
  label: string, 
  index: number,
  targetPos: [number, number, number],
  targetLook: [number, number, number],
  stepIndex?: number
}> = ({ position, label, index, targetPos, targetLook, stepIndex }) => {
  const { camera } = useThree();
  const { setActiveStepIndex } = useSecondaryPackingStore();
  const [hovered, setHovered] = useState(false);
  const [gazeProgress, setGazeProgress] = useState(0);
  const gazeTimer = useRef<NodeJS.Timeout | null>(null);

  const handleTeleport = () => {
    // Smooth transition logic (Simplified fade-like snap)
    camera.position.set(...targetPos);
    camera.lookAt(...targetLook);
    setHovered(false);
    setGazeProgress(0);
    
    // Sync with training step if provided
    if (stepIndex !== undefined) {
      setActiveStepIndex(stepIndex);
    }
  };

  // Keyboard Shortcuts (1-9)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === (index + 1).toString()) handleTeleport();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [index, targetPos, targetLook]);

  // Gaze Logic
  const startGaze = () => {
    setHovered(true);
    gazeTimer.current = setInterval(() => {
      setGazeProgress(prev => {
        if (prev >= 1) {
          handleTeleport();
          clearInterval(gazeTimer.current!);
          return 0;
        }
        return prev + 0.02; // ~1.5s total
      });
    }, 30);
  };

  const endGaze = () => {
    setHovered(false);
    setGazeProgress(0);
    if (gazeTimer.current) clearInterval(gazeTimer.current);
  };

  return (
    <group position={position}>
       {/* 1. FLOOR RING (Glowing Cyan Pulse) */}
       <mesh 
         position={[0, 0.006, 0]}
         rotation={[-Math.PI/2, 0, 0]} 
         onClick={handleTeleport}
         onPointerOver={startGaze}
         onPointerOut={endGaze}
       >
          <ringGeometry args={[0.22, 0.28, 32]} />
          <meshBasicMaterial 
            color="#22d3ee" 
            transparent 
            opacity={hovered ? 0.72 : 0.24} 
            depthWrite={false}
          />
       </mesh>
       
       {/* Pulse Effect */}
       <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.007, 0]}>
          <ringGeometry args={[0.02, 0.24 * (1 + Math.sin(Date.now()/500)*0.05), 32]} />
          <meshBasicMaterial color="#0ea5e9" transparent opacity={0.1} depthWrite={false} />
       </mesh>

       {/* 2. VERTICAL PIN MARKER */}
       <group position={[0, 0.5, 0]}>
          <mesh position={[0, 0, 0]}>
             <cylinderGeometry args={[0.005, 0.005, 1, 8]} />
             <meshBasicMaterial color="#22d3ee" transparent opacity={0.3} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
             <sphereGeometry args={[0.04, 16, 16]} />
             <meshBasicMaterial color="#22d3ee" />
          </mesh>
          <Billboard position={[0, 0.65, 0]}>
             <Text fontSize={0.12} color="white" fontWeight="bold" outlineWidth={0.02} outlineColor="#0891b2">
                {index + 1}
             </Text>
          </Billboard>
       </group>
       
       {/* 3. FLOOR LABEL */}
       <Text 
         position={[0, 0.014, 0.42]} 
         rotation={[-Math.PI/2, 0, 0]} 
         fontSize={0.06} 
         color="#22d3ee" 
         fontWeight="bold"
       >
          {label.toUpperCase()}
       </Text>

       {/* 4. TOOLTIP & GAZE PROGRESS */}
       {hovered && (
         <Billboard position={[0, 1.2, 0]}>
            <RoundedBox args={[1.2, 0.3, 0.01]} radius={0.04}>
               <meshStandardMaterial color="#0f172a" opacity={0.9} transparent />
            </RoundedBox>
            <Text position={[0, 0, 0.02]} fontSize={0.05} color="white" fontWeight="bold">
               Go to {label}
            </Text>
            {/* Gaze Progress Bar */}
            <mesh position={[0, -0.1, 0.02]}>
               <planeGeometry args={[0.8 * gazeProgress, 0.02]} />
               <meshBasicMaterial color="#38bdf8" />
            </mesh>
         </Billboard>
       )}
    </group>
  );
};

// --- LINE CLEARANCE CHECKPOINT ---

export const LineClearanceCheckpoint: React.FC<{ 
  position: [number, number, number], 
  id: keyof ReturnType<typeof useSecondaryPackingStore.getState>['checklist'],
  label: string 
}> = ({ position, id, label }) => {
  const { checklist, toggleChecklist, currentStep } = useSecondaryPackingStore();
  const isChecked = checklist[id];
  const isActive = currentStep === 'LINE_CLEARANCE';

  if (!isActive) return null;

  return (
    <group position={position}>
       <mesh onClick={() => toggleChecklist(id)}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial 
            color={isChecked ? COLORS.successGreen : COLORS.safetyYellow} 
            emissive={isChecked ? COLORS.successGreen : COLORS.safetyYellow}
            emissiveIntensity={1.5}
          />
       </mesh>
       <Billboard position={[0, 0.2, 0]}>
          <Text fontSize={0.045} color="white" outlineWidth={0.005} outlineColor="black">
            {label} {isChecked ? '✓' : '?'}
          </Text>
       </Billboard>
    </group>
  );
};

// --- EDUCATIONAL HOTSPOT ---

export const EducationalHotspot: React.FC<{ 
  position: [number, number, number], 
  id: string, 
  title: string, 
  description: string 
}> = ({ position, id, title, description }) => {
  const { setActiveHotspot, activeHotspot, visitHotspot } = useSecondaryPackingStore();
  const [hovered, setHovered] = useState(false);
  const [gazeProgress, setGazeProgress] = useState(0);
  const gazeTimer = useRef<NodeJS.Timeout | null>(null);

  const isActive = activeHotspot === id;

  const handleActivate = () => {
    setActiveHotspot(isActive ? null : id);
    if (!isActive) visitHotspot(id);
    setGazeProgress(0);
  };

  const startGaze = () => {
    setHovered(true);
    gazeTimer.current = setInterval(() => {
      setGazeProgress(prev => {
        if (prev >= 1) {
          handleActivate();
          clearInterval(gazeTimer.current!);
          return 0;
        }
        return prev + 0.02; // ~1.5s total
      });
    }, 30);
  };

  const endGaze = () => {
    setHovered(false);
    setGazeProgress(0);
    if (gazeTimer.current) clearInterval(gazeTimer.current);
  };

  return (
    <group position={position}>
       {/* High-Fidelity Pulsing Hotspot Icon */}
       <mesh 
         onClick={handleActivate}
         onPointerOver={startGaze}
         onPointerOut={endGaze}
       >
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial 
            color={isActive ? "#facc15" : "#22d3ee"} 
            emissive={isActive ? "#facc15" : "#22d3ee"} 
            emissiveIntensity={isActive ? 2 : (hovered ? 1.5 : 0.8)} 
          />
       </mesh>
       
       <mesh position={[0, 0, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <ringGeometry args={[0.12, 0.15, 32]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.3} />
       </mesh>

       {/* Gaze Progress Ring */}
       {hovered && !isActive && (
          <mesh rotation={[0, 0, 0]} position={[0, 0, 0.01]}>
             <ringGeometry args={[0.085, 0.095, 32, 1, 0, Math.PI * 2 * gazeProgress]} />
             <meshBasicMaterial color="white" />
          </mesh>
       )}

       <Billboard position={[0, 0.25, 0]}>
          <Text fontSize={0.045} color="white" fontWeight="bold">
             {isActive ? "CLOSE" : "INFO"}
          </Text>
       </Billboard>

       {/* INFO PANEL (Modern Semi-Transparent) */}
       {isActive && (
         <Billboard position={[0, 0.8, 0]}>
            <RoundedBox args={[1.5, 0.6, 0.02]} radius={0.05}>
               <meshStandardMaterial color="#0f172a" opacity={0.9} transparent />
            </RoundedBox>
            <group position={[0, 0.1, 0.02]}>
               <Text position={[0, 0.12, 0]} fontSize={0.08} color="#22d3ee" fontWeight="bold">{title.toUpperCase()}</Text>
               <Text position={[0, -0.05, 0]} fontSize={0.045} color="white" maxWidth={1.3} textAlign="center" lineHeight={1.4}>
                  {description}
               </Text>
               <Text position={[0, -0.22, 0]} fontSize={0.025} color="#94a3b8" fontWeight="bold">[ KLIK HOTSPOT UNTUK TUTUP ]</Text>
            </group>
         </Billboard>
       )}
    </group>
  );
};
// --- REJECT SELECTION PANEL ---

export const RejectSelectionUI: React.FC = () => {
  const { currentStep, selectRejectReason } = useSecondaryPackingStore();
  if (currentStep !== 'REJECT_ACTION') return null;

  const REASONS: { id: RejectReason; label: string }[] = [
    { id: 'WRONG_CODE', label: 'Kode Tidak Sesuai' },
    { id: 'WRONG_WEIGHT', label: 'Berat Tidak Sesuai' },
    { id: 'DAMAGED_CARTON', label: 'Carton Rusak' },
  ];

  return (
    <group position={[3.5, 1.2, 0.8]}>
       <Billboard>
          <RoundedBox args={[1.8, 1, 0.05]} radius={0.05}>
             <meshStandardMaterial color="#0f172a" opacity={0.95} transparent />
          </RoundedBox>
          <Text position={[0, 0.35, 0.03]} fontSize={0.06} color="#38bdf8" fontWeight="bold">Pilih Alasan Reject:</Text>
          {REASONS.map((r, i) => (
             <group key={i} position={[0, 0.1 - i * 0.22, 0.03]} onClick={() => selectRejectReason(r.id)}>
                <RoundedBox args={[1.5, 0.18, 0.01]} radius={0.02}><meshStandardMaterial color="#1e293b" /></RoundedBox>
                <Text position={[0, 0, 0.01]} fontSize={0.045} color="white">{r.label}</Text>
             </group>
          ))}
       </Billboard>
    </group>
  );
};

// --- DOCUMENTATION POPUP ---

export const DocumentationUI: React.FC = () => {
  const { currentStep, completeDocumentation } = useSecondaryPackingStore();
  if (currentStep !== 'DOCUMENTATION') return null;

  return (
    <group position={[0, 1.8, 4.5]}>
       <Billboard>
          <RoundedBox args={[2, 1, 0.05]} radius={0.05}>
             <meshStandardMaterial color="#0f172a" opacity={0.95} transparent />
          </RoundedBox>
          <Text position={[0, 0.3, 0.03]} fontSize={0.06} color="#38bdf8" fontWeight="bold">Dokumentasi Batch Record</Text>
          <Text position={[0, 0, 0.03]} fontSize={0.04} color="white" maxWidth={1.8} textAlign="center">
            Catat temuan penyimpangan: "Salah Kode Batch pada stasiun koding."
          </Text>
          <group position={[0, -0.3, 0.03]} onClick={completeDocumentation}>
             <RoundedBox args={[1.2, 0.2, 0.01]} radius={0.05}><meshStandardMaterial color="#22c55e" /></RoundedBox>
             <Text position={[0, 0, 0.01]} fontSize={0.05} color="white" fontWeight="bold">SIMPAN & SELESAI</Text>
          </group>
       </Billboard>
    </group>
  );
};

// --- MAIN TRAINING UI PANEL (RIGHT SIDE) ---

export const SecondaryPackingUI: React.FC = () => {
  const { 
    viraMessage, 
    startTraining, 
    trainingChecklist,
    activeStepIndex,
    lastWarning,
    trainingMode 
  } = useSecondaryPackingStore();

  const checklistItems = [
    { key: 'line_clearance', label: '1. Line Clearance' },
    { key: 'cartoning_process', label: '2. Cartoning Process' },
    { key: 'coding_vision', label: '3. Coding & Vision' },
    { key: 'checkweigher_reject', label: '4. Checkweigher & Reject' },
    { key: 'manual_inspection', label: '5. Manual Inspection' },
    { key: 'documentation', label: '6. Documentation' },
    { key: 'finished_goods', label: '7. Palletizing / Finished Goods' }
  ];

  if (trainingMode === 'IDLE') {
    return (
      <Billboard position={[0, 1.5, -4]}>
        <RoundedBox args={[2.5, 1.2, 0.05]} radius={0.1}>
          <meshStandardMaterial color="#1e293b" opacity={0.85} transparent />
        </RoundedBox>
        <group position={[0, 0, 0.01]}>
           {/* Border */}
           <mesh position={[0, 0, -0.01]}><planeGeometry args={[2.52, 1.22]} /><meshBasicMaterial color="#38bdf8" /></mesh>
           <Text position={[0, 0.35, 0.03]} fontSize={0.15} color="#38bdf8" fontWeight="bold">PHARMANAVIGATOR</Text>
           <Text position={[0, 0.1, 0.03]} fontSize={0.07} color="white">SECONDARY PACKAGING MODULE</Text>
           <Text position={[0, -0.05, 0.03]} fontSize={0.035} color="#94a3b8">Interactive CPOB Training Simulation</Text>
           <group position={[0, -0.35, 0.03]} onClick={startTraining}>
             <RoundedBox args={[1.0, 0.25, 0.02]} radius={0.05}>
               <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={0.5} />
             </RoundedBox>
             <Text position={[0, 0, 0.012]} fontSize={0.06} color="white" fontWeight="bold">START TRAINING</Text>
           </group>
        </group>
      </Billboard>
    );
  }

  return (
    <group position={[6.5, 2.2, 1.5]} rotation={[0, -0.6, 0]}>
      <Billboard>
        {/* Main Panel Background */}
        <RoundedBox args={[2.0, 2.4, 0.05]} radius={0.04}>
           <meshStandardMaterial color="#0f172a" opacity={0.85} transparent />
        </RoundedBox>
        {/* Border Frame */}
        <mesh position={[0, 0, -0.02]}><planeGeometry args={[2.02, 2.42]} /><meshBasicMaterial color="#38bdf8" /></mesh>

        <group position={[0, 1.0, 0.03]}>
           <Text position={[0, 0.08, 0]} fontSize={0.12} color="#38bdf8" fontWeight="bold">PACKING SEKUNDER</Text>
           <Text position={[0, -0.02, 0]} fontSize={0.045} color="#94a3b8" fontWeight="bold">Secondary Packaging Training</Text>
           <mesh position={[0, -0.08, 0]}><planeGeometry args={[1.7, 0.005]} /><meshBasicMaterial color="#334155" /></mesh>
        </group>

        {/* Checklist Steps */}
        <group position={[-0.8, 0.65, 0.03]}>
           {checklistItems.map((item, idx) => {
              const isDone = trainingChecklist[item.key as keyof typeof trainingChecklist];
              const isActive = idx === activeStepIndex;
              const isLocked = idx > activeStepIndex && !isDone;
              
              let statusColor = "#475569"; // Grey (locked)
              if (isDone) statusColor = "#22c55e"; // Green
              else if (isActive) statusColor = "#facc15"; // Yellow
              else if (!isLocked) statusColor = "#334155"; // Unstarted
              
              return (
                 <group key={item.key} position={[0, -idx * 0.16, 0]}>
                    <mesh position={[0, 0, 0]}>
                       <circleGeometry args={[0.04, 32]} />
                       <meshBasicMaterial color={statusColor} />
                    </mesh>
                    <Text 
                      position={[0.1, 0, 0]} 
                      fontSize={0.055} 
                      color={isDone ? "#22c55e" : isActive ? "#facc15" : isLocked ? "#64748b" : "#f8fafc"} 
                      anchorX="left"
                      fontWeight={isActive ? "bold" : "normal"}
                    >
                       {item.label} {isDone ? "✓" : ""}
                    </Text>
                 </group>
              );
           })}
        </group>

        {/* Vira Guidance Footer */}
        <group position={[0, -0.85, 0.03]}>
           <RoundedBox args={[1.8, 0.45, 0.02]} radius={0.04}>
              <meshStandardMaterial color={lastWarning ? "#854d0e" : "#1e293b"} opacity={0.9} transparent />
           </RoundedBox>
           <Text position={[0, 0.12, 0.02]} fontSize={0.04} color="#38bdf8" fontWeight="bold">INSTRUCTION</Text>
           <Text position={[0, -0.04, 0.02]} fontSize={0.035} color="white" maxWidth={1.6} textAlign="center" lineHeight={1.1}>
              {viraMessage}
           </Text>
        </group>
      </Billboard>
    </group>
  );
};
