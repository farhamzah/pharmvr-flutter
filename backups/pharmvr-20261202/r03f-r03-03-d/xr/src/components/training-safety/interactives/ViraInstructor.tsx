import { Suspense } from 'react';
import { Billboard, RoundedBox, Text } from '@react-three/drei';
import { ViraGLBInner } from '../../lobby/ViraGLB';
import { useTrainingSafetyStore } from '../../../stores/useTrainingSafetyStore';

export function ViraInstructor({ position = [3.5, 0, 3], guided = true }: { position?: [number, number, number]; guided?: boolean }) {
  const message = useTrainingSafetyStore(state => state.viraMessage);
  return (
    <group position={position}>
      <group rotation={[0, Math.PI + 0.45, 0]}>
        <Suspense fallback={null}>
          <ViraGLBInner scale={0.92} runtimeState="idle" grounded />
        </Suspense>
      </group>
      {guided && <Billboard position={[0, 2.12, 0]}>
        <RoundedBox args={[1.82, 0.39, 0.028]} radius={0.026} smoothness={3}>
          <meshBasicMaterial color="#163b4b" />
        </RoundedBox>
        <Text position={[0, 0.106, 0.018]} fontSize={0.067} color="#9be4e2">Vira · Pemandu latihan</Text>
        <Text position={[0, -0.058, 0.018]} fontSize={0.050} maxWidth={1.68} lineHeight={1.18} textAlign="center" color="#f5fbff">
          {message && message !== 'Selamat datang di Ruang Training dan Safety Instruction PharmVR.'
            ? message : 'Dekati poster CPOB di kiri. Buka satu topik, lalu pilih Saya sudah membaca.'}
        </Text>
      </Billboard>}
    </group>
  );
}
