import { useThree } from '@react-three/fiber';
import { Text, RoundedBox } from '@react-three/drei';
import type { TrainingRoomMode } from './trainingRoomModes';

const displayWidth = 6.24;
const displayHeight = displayWidth * 9 / 16;

const displayVertexShader = `
  varying vec2 vPanelUv;
  void main() {
    vPanelUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const displayFragmentShader = `
  varying vec2 vPanelUv;
  void main() {
    vec2 grid = vPanelUv * vec2(256.0, 144.0);
    float pixelFade = 1.0 - smoothstep(0.28, 0.65, max(fwidth(grid.x), fwidth(grid.y)));
    float pixel = 1.0 - smoothstep(0.20, 0.47, length(fract(grid) - 0.5));
    float sheen = 0.08 * smoothstep(0.65, 1.05, vPanelUv.y + vPanelUv.x * 0.24);
    float light = clamp(0.12 + vPanelUv.y * 0.68 + sheen, 0.0, 1.0);
    vec3 panel = mix(vec3(0.003, 0.010, 0.024), vec3(0.008, 0.047, 0.072), light);
    gl_FragColor = vec4(panel * (1.0 - 0.16 * pixelFade * (1.0 - pixel)), 1.0);
    #include <colorspace_fragment>
  }
`;

export function TrainingMainScreen({ position = [0, 2.2, 4.9], mode = 'learn' }: { position?: [number, number, number]; mode?: TrainingRoomMode }) {
  const portrait = useThree(({ size }) => size.width < size.height * 0.76);
  const textWidth = portrait ? 3.35 : 5.52;
  return (
    <group position={position} rotation={[0, Math.PI, 0]} name="Training.MainScreen">
      <RoundedBox args={[6.19, 3.51, 0.08]} position={[0, 0, 0.016]} radius={0.035} smoothness={2}>
        <meshStandardMaterial color="#0b141b" roughness={0.63} />
      </RoundedBox>
      <RoundedBox args={[6.34, 3.66, 0.085]} position={[0, -0.022, 0.073]} radius={0.035} smoothness={3}>
        <meshStandardMaterial color="#222e37" roughness={0.37} metalness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0, 0.117]}>
        <planeGeometry args={[displayWidth, displayHeight]} />
        <shaderMaterial vertexShader={displayVertexShader} fragmentShader={displayFragmentShader} />
      </mesh>
      <mesh position={[2.92, -1.794, 0.117]}>
        <circleGeometry args={[0.014, 12]} />
        <meshBasicMaterial color="#93ece6" toneMapped={false} />
      </mesh>
      <group position={[-textWidth / 2, 0, 0.125]}>
        <Text position={[0, 1.21, 0]} fontSize={0.16} color="#83e1dc" anchorX="left">PharmVR / Ruang Orientasi</Text>
        <Text position={[0, 0.84, 0]} fontSize={portrait ? 0.26 : 0.32} color="#f3fbff" anchorX="left" fontWeight="bold">
          {mode === 'learn' ? 'Pengantar CPOB dan K3' : mode === 'practice' ? 'Praktik Mandiri' : 'Asesmen Kinerja'}
        </Text>
        <mesh position={[textWidth / 2, 0.55, 0]}>
          <planeGeometry args={[textWidth, 0.012]} />
          <meshBasicMaterial color="#518393" />
        </mesh>
        {mode !== 'learn' && <Text position={[0, 0.27, 0]} fontSize={0.20} color="#e9f1f5" anchorX="left" anchorY="top" maxWidth={textWidth} lineHeight={1.35}>
          {mode === 'practice' ? 'Siapkan pengarahan untuk peserta baru.' : 'Asesmen XR belum tersedia.'}
        </Text>}
        {mode === 'learn' && <>
          <Text position={[0, 0.30, 0]} fontSize={0.19} color="#83e1dc" anchorX="left">Apa itu CPOB?</Text>
          <Text position={[0, 0.05, 0]} fontSize={0.17} color="#e9f1f5" anchorX="left" anchorY="top" maxWidth={textWidth} lineHeight={1.24}>
            {portrait ? 'Pedoman untuk menghasilkan obat dengan mutu yang konsisten.' : 'Cara Pembuatan Obat yang Baik memastikan obat diproduksi dan dikendalikan secara konsisten sesuai standar mutu dan izin edar.'}
          </Text>
          <Text position={[0, portrait ? -0.57 : -0.52, 0]} fontSize={0.19} color="#83e1dc" anchorX="left">Mengapa penting?</Text>
          <Text position={[0, portrait ? -0.81 : -0.76, 0]} fontSize={portrait ? 0.14 : 0.17} color="#e9f1f5" anchorX="left" anchorY="top" maxWidth={textWidth} lineHeight={1.34}>
            {portrait ? 'Melindungi pasien dan mengurangi risiko kontaminasi.' : 'Melindungi pasien, mencegah kontaminasi silang, dan menjaga keterlacakan sehingga masalah mutu dapat ditangani.'}
          </Text>
          <Text position={[0, portrait ? -1.38 : -1.30, 0]} fontSize={0.15} color="#acdce1" anchorX="left" maxWidth={textWidth}>{portrait ? 'Mulai dari poster CPOB di dinding samping.' : 'Mulai dari poster CPOB di dinding samping, lalu buka Aktivitas Training.'}</Text>
        </>}
      </group>
    </group>
  );
}
