import React from 'react';
import { Billboard, Text, Plane, Sphere, Box, Html } from '@react-three/drei';
import { useBlisterStore, ApprenticePhase } from '../../../stores/useBlisterStore';

const COLORS = {
  primary: '#0ea5e9',
  bg: 'rgba(15, 23, 42, 0.9)',
  success: '#10b981',
  error: '#ef4444'
};

export const ViraBlisterInstructor: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const { viraMessage, phase, setStatus } = useBlisterStore();

  return (
    <group position={position}>
      {/* Vira Avatar (Stylized) */}
      <group position={[0, 0.75, 0]}>
        <Box args={[0.3, 1, 0.2]}><meshStandardMaterial color={COLORS.primary} /></Box>
        <Sphere args={[0.18, 32, 32]} position={[0, 0.7, 0]}><meshStandardMaterial color="white" /></Sphere>
        <Sphere args={[0.02, 16, 16]} position={[-0.05, 0.72, 0.16]}><meshBasicMaterial color="#00e5ff" /></Sphere>
        <Sphere args={[0.02, 16, 16]} position={[0.05, 0.72, 0.16]}><meshBasicMaterial color="#00e5ff" /></Sphere>
        <Billboard position={[0, 0.95, 0]}>
           <Text fontSize={0.05} color="white" fontWeight="bold">VIRA</Text>
           <Text position={[0, -0.05, 0]} fontSize={0.02} color="#22d3ee">AI MENTOR</Text>
        </Billboard>
      </group>

      {/* Speech Bubble */}
      <Billboard position={[0, 1.8, 0]}>
        <Plane args={[2, 0.6]}><meshBasicMaterial color={COLORS.bg} transparent opacity={0.8} /></Plane>
        <Text position={[0, 0.05, 0.01]} fontSize={0.06} color="white" maxWidth={1.8} textAlign="center">
          {viraMessage}
        </Text>
        {phase === 'MODELING' && (
           <group position={[0, -0.2, 0.01]}>
              <mesh onClick={() => useBlisterStore.setState({ phase: 'COACHING', viraMessage: 'Sekarang, silakan lengkapi Checklist CPOB dan nyalakan mesin.' })}>
                 <planeGeometry args={[0.4, 0.1]} />
                 <meshBasicMaterial color={COLORS.success} />
              </mesh>
              <Text position={[0, 0, 0.01]} fontSize={0.04} color="white">MULAI LATIHAN</Text>
           </group>
        )}
      </Billboard>
    </group>
  );
};

export const ReflectionSummary: React.FC = () => {
  const { showSummary, score, errors, phase } = useBlisterStore();

  if (phase !== 'REFLECTION') return null;

  return (
    <Html center transform distanceFactor={0.8} position={[0, 1.8, 2]}>
      <div style={{
        width: '400px',
        background: COLORS.bg,
        border: `2px solid ${COLORS.primary}`,
        borderRadius: '12px',
        padding: '30px',
        color: 'white',
        fontFamily: 'Inter, sans-serif',
        textAlign: 'center',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
      }}>
        <h2 style={{ color: COLORS.primary, margin: '0 0 10px 0' }}>SIMULATION COMPLETE</h2>
        <div style={{ fontSize: '48px', fontWeight: 'bold', margin: '20px 0' }}>{score} pts</div>
        
        <div style={{ textAlign: 'left', background: 'rgba(0,0,0,0.3)', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', opacity: 0.7 }}>PERFORMANCE LOG:</h4>
          {errors.length > 0 ? (
            <ul style={{ fontSize: '13px', paddingLeft: '20px', color: COLORS.error }}>
              {errors.map((err: string, i: number) => <li key={i}>{err}</li>)}
            </ul>
          ) : (
            <p style={{ color: COLORS.success, fontSize: '13px' }}>Perfect Operation! Zero Errors.</p>
          )}
        </div>

        <button 
          onClick={() => window.location.reload()}
          style={{ width: '100%', padding: '12px', background: COLORS.primary, border: 'none', borderRadius: '6px', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}
        >
          RESTART TRAINING
        </button>
      </div>
    </Html>
  );
};
