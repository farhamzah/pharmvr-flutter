import { Box, RoundedBox } from '@react-three/drei';
import { CanvasSign } from '../../lobby/AtriumPrimitives';
import StandardCleanroomShell from '../../shared/layout/StandardCleanroomShell';

type Position = [number, number, number];

function Bench({ position, rotation, width }: { position: Position; rotation: number; width: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RoundedBox args={[width - 0.1, 0.13, 0.59]} position={[0, 0.095, 0]} radius={0.04} smoothness={2}>
        <meshStandardMaterial color="#213d48" roughness={0.6} />
      </RoundedBox>
      <RoundedBox args={[width, 0.33, 0.73]} position={[0, 0.29, 0]} radius={0.09} smoothness={3}>
        <meshStandardMaterial color="#dbd6cc" roughness={0.74} />
      </RoundedBox>
      {[-1, 1].map(side => (
        <RoundedBox key={side} args={[width / 2 - 0.07, 0.12, 0.67]} position={[side * width / 4, 0.49, 0.012]} radius={0.052} smoothness={3}>
          <meshStandardMaterial color="#216270" roughness={0.88} />
        </RoundedBox>
      ))}
      <RoundedBox args={[width - 0.08, 0.31, 0.15]} position={[0, 0.66, -0.27]} rotation={[-0.11, 0, 0]} radius={0.065} smoothness={3}>
        <meshStandardMaterial color="#194754" roughness={0.87} />
      </RoundedBox>
    </group>
  );
}

function BriefingCeiling() {
  return (
    <group position={[0, 4.19, 2.38]}>
      <RoundedBox args={[8.64, 0.25, 3.65]} radius={0.12} smoothness={3}>
        <meshStandardMaterial color="#dedbd1" roughness={0.75} />
      </RoundedBox>
      <RoundedBox args={[8.25, 0.11, 3.24]} position={[0, -0.13, 0]} radius={0.045} smoothness={2}>
        <meshStandardMaterial color="#294954" roughness={0.78} />
      </RoundedBox>
      {[-1, 1].map(side => (
        <group key={side}>
          <Box args={[7.86, 0.018, 0.042]} position={[0, -0.19, side * 1.43]}>
            <meshBasicMaterial color="#ffe5bb" />
          </Box>
          <Box args={[0.04, 0.018, 2.86]} position={[side * 3.93, -0.19, 0]}>
            <meshBasicMaterial color="#ffe5bb" />
          </Box>
        </group>
      ))}
      {[-2.3, 0, 2.3].map(x => (
        <mesh key={x} position={[x, -0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.13, 24]} />
          <meshBasicMaterial color="#fff1d9" />
        </mesh>
      ))}
    </group>
  );
}

function OrientationFloor() {
  return (
    <group position={[0, 0.015, 1.48]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1.52, 0.75, 1]}>
        <circleGeometry args={[2.52, 64]} />
        <meshStandardMaterial color="#c3d4d1" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.52, 0.75, 1]}>
        <ringGeometry args={[2.45, 2.49, 64]} />
        <meshBasicMaterial color="#528688" />
      </mesh>
      <mesh position={[0, -0.002, -3.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.045, 2.52]} />
        <meshBasicMaterial color="#73969a" />
      </mesh>
      <mesh position={[4.6, 0, 0.52]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.65, 0.045]} />
        <meshBasicMaterial color="#528688" />
      </mesh>
    </group>
  );
}

export function TrainingRoomArchitecture({ guided = true }: { guided?: boolean }) {
  return (
    <StandardCleanroomShell width={14} depth={10} height={4.5} roomName="RUANG ORIENTASI PHARMVR"
      roomClass="Orientasi personel" showCovedCorners showHVAC showThermohygrometer showLights>
      <BriefingCeiling />
      <OrientationFloor />
      <Bench position={[-6.05, 0, 0.2]} rotation={Math.PI / 2} width={2.46} />
      <Bench position={[-3.86, 0, 4.09]} rotation={Math.PI} width={2.35} />

      {/* The briefing counter sits behind the walkable floor. The poster side stays open. */}
      <group position={[4.22, 0, 3.91]}>
        <RoundedBox args={[1.58, 0.13, 0.65]} position={[0, 0.075, 0]} radius={0.045} smoothness={2}>
          <meshStandardMaterial color="#1b3843" metalness={0.27} roughness={0.57} />
        </RoundedBox>
        <RoundedBox args={[1.72, 0.9, 0.65]} position={[0, 0.53, 0]} radius={0.1} smoothness={3}>
          <meshStandardMaterial color="#dcd7c9" roughness={0.68} />
        </RoundedBox>
        <RoundedBox args={[1.83, 0.075, 0.75]} position={[0, 1.01, 0]} radius={0.035} smoothness={3}>
          <meshStandardMaterial color="#1e4654" metalness={0.13} roughness={0.49} />
        </RoundedBox>
        <CanvasSign text="Vira" sub="Meja briefing" width={1.28} height={0.34} position={[0, 0.57, -0.333]} rotation={[0, Math.PI, 0]} />
      </group>

      <group position={[0, 2.12, 4.93]}>
        <RoundedBox args={[10.85, 3.98, 0.07]} radius={0.03} smoothness={2}>
          <meshStandardMaterial color="#254653" roughness={0.84} />
        </RoundedBox>
        {[-1, 1].map(side => (
          <group key={side} position={[side * 4.55, 0, -0.052]}>
            <Box args={[1.26, 3.7, 0.033]}>
              <meshStandardMaterial color="#948474" roughness={0.82} />
            </Box>
            {[-0.48, -0.24, 0, 0.24, 0.48].map(x => (
              <Box key={x} args={[0.023, 3.61, 0.022]} position={[x, 0, -0.028]}>
                <meshStandardMaterial color="#665b51" roughness={0.9} />
              </Box>
            ))}
          </group>
        ))}
        <Box args={[10.45, 0.019, 0.015]} position={[0, 1.93, -0.047]}>
          <meshBasicMaterial color="#ffe2b1" />
        </Box>
      </group>
      {guided && <CanvasSign text="Mulai di sini" sub="Poster CPOB · dinding kiri" width={1.74} height={0.44}
        position={[5.82, 2.83, 4.77]} rotation={[0, Math.PI, 0]} />}
    </StandardCleanroomShell>
  );
}
