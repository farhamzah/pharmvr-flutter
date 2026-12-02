import React from 'react';
import { Text, Sphere, Box } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useBlisterStore, SampleDefect } from '../../../stores/useBlisterStore';

const COLORS = {
  stainless: '#cbd5e1',
  pvc: '#e2e8f0',
  alu: '#94a3b8',
  pill: '#f8fafc',
  broken: '#e2e8f0',
};

export const BlisterSample: React.FC<{ position: [number, number, number], defect: SampleDefect }> = ({ position, defect }) => {
  const { grabSample, heldSample } = useBlisterStore();
  const isHeld = heldSample === defect;

  if (isHeld) return null; // Don't show on conveyor if held

  const handleGrab = () => {
    grabSample(defect);
  };

  return (
    <Interactive onSelect={handleGrab}>
      <group position={position} onClick={handleGrab}>
        {/* Blister Card Base */}
        <mesh castShadow>
          <boxGeometry args={[0.15, 0.005, 0.1]} />
          <meshStandardMaterial color={COLORS.alu} metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Cavities / Pills */}
        {[[-0.04, -0.025], [0.04, -0.025], [-0.04, 0.025], [0.04, 0.025]].map((p, i) => {
           // Logic for defects
           const isEmpty = defect === 'EMPTY_CAVITY' && i === 3;
           const isBroken = defect === 'BROKEN_TABLET' && i === 1;
           
           if (isEmpty) return null;

           return (
             <group key={i} position={[p[0], 0.01, p[1]]}>
               {/* Cavity Bubble */}
               <mesh scale={[1, 0.4, 1]}>
                 <sphereGeometry args={[0.018, 16, 16]} />
                 <meshStandardMaterial color={COLORS.pvc} transparent opacity={0.4} />
               </mesh>
               {/* Pill Inside */}
               <mesh scale={[1, 0.3, 1]}>
                 <sphereGeometry args={[0.014, 16, 16]} />
                 <meshStandardMaterial color={isBroken ? '#cbd5e1' : 'white'} />
                 {isBroken && (
                    <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI/4]}>
                       <boxGeometry args={[0.03, 0.005, 0.005]} />
                       <meshBasicMaterial color="#94a3b8" />
                    </mesh>
                 )}
               </mesh>
             </group>
           );
        })}

        {/* Batch Number Label */}
        <Text 
          position={[0, 0.005, -0.04]} 
          fontSize={0.008} 
          color={defect === 'ILLEGIBLE_BATCH' ? '#cbd5e1' : 'black'} 
          rotation={[-Math.PI/2, 0, 0]}
        >
          {defect === 'ILLEGIBLE_BATCH' ? '...' : 'B:BL24001 ED:12/26'}
        </Text>
        
        {/* Poor Sealing Visual */}
        {defect === 'POOR_SEALING' && (
           <mesh position={[0.07, 0, 0]} rotation={[0, 0, 0.2]}>
              <boxGeometry args={[0.01, 0.01, 0.1]} />
              <meshBasicMaterial color="#ef4444" transparent opacity={0.5} />
           </mesh>
        )}
      </group>
    </Interactive>
  );
};

// --- Reject/Success Zones ---
export const DisposalZones: React.FC = () => {
  const { dropInReject, dropInSuccess, heldSample } = useBlisterStore();

  if (!heldSample) return null;

  return (
    <group>
      {/* Reject Bin Trigger Area */}
      <Interactive onSelect={dropInReject}>
        <group position={[2.2, 1.2, 0.8]} onClick={dropInReject}>
           <mesh>
              <sphereGeometry args={[0.3, 16, 16]} />
              <meshBasicMaterial color="#ef4444" transparent opacity={0.3} />
           </mesh>
           <Text position={[0, 0.4, 0]} fontSize={0.1} color="#ef4444" fontWeight="bold">DROP TO REJECT</Text>
        </group>
      </Interactive>

      {/* Success/Secondary Packaging Trigger Area */}
      <Interactive onSelect={dropInSuccess}>
        <group position={[5, 1.2, 2.5]} onClick={dropInSuccess}>
           <mesh>
              <sphereGeometry args={[0.3, 16, 16]} />
              <meshBasicMaterial color="#10b981" transparent opacity={0.3} />
           </mesh>
           <Text position={[0, 0.4, 0]} fontSize={0.1} color="#10b981" fontWeight="bold">SEND TO SECONDARY</Text>
        </group>
      </Interactive>
    </group>
  );
};
