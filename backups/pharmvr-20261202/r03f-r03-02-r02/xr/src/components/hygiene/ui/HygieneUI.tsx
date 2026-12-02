import React from 'react';
import { Text, RoundedBox, Billboard, Sphere, Cylinder } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useHygieneStore, RubbingHotspot } from '../../../stores/useHygieneStore';
import { HYGIENE_ACTION_ANCHORS as A } from '../architecture/stationLayout';

const C = {
  bg: '#0B3A5B', accent: '#00D4FF', textMain: '#ffffff',
  textMuted: '#B8C2C8', success: '#36D399', warning: '#FBBF24', error: '#EF4444',
};

// ── Progress Panel ────────────────────────────────────────────────────────────
export function HygieneProgressPanel({ position, rotation }: { position: [number,number,number]; rotation: [number,number,number] }) {
  const { currentStep } = useHygieneStore();
  const steps = [
    { key: 'WET_HANDS', label: '1. Wet hands' },
    { key: 'APPLY_SOAP', label: '2. Apply soap' },
    { key: 'RUB_HANDS', label: '3. Rub surfaces' },
    { key: 'RINSE', label: '4. Rinse well' },
    { key: 'DRY', label: '5. Dry hands' },
    { key: 'SANITIZE', label: '6. Sanitize' },
    { key: 'APD_CHECK', label: '7. PPE Check' },
  ];
  const ORDER = ['ENTRY','WET_HANDS','APPLY_SOAP','RUB_HANDS','RINSE','DRY','SANITIZE','APD_CHECK','QUIZ','READY'];
  const curIdx = ORDER.indexOf(currentStep);
  const getStatus = (k: string) => {
    const idx = ORDER.indexOf(k);
    if (curIdx > idx) return 'DONE';
    if (curIdx === idx) return 'ACTIVE';
    return 'PENDING';
  };
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[1.3, 1.55, 0.05]} radius={0.03}><meshStandardMaterial color={C.bg} roughness={0.4} /></RoundedBox>
      <Text position={[0, 0.65, 0.03]} fontSize={0.08} color={C.accent} fontWeight="bold" anchorX="center">HYGIENE STATUS</Text>
      <mesh position={[0, 0.55, 0.03]}><planeGeometry args={[1.1, 0.005]} /><meshBasicMaterial color={C.accent} /></mesh>
      <mesh position={[0, 0.44, 0.03]}><planeGeometry args={[1.1, 0.14]} /><meshStandardMaterial color="#051f33" /></mesh>
      <Text position={[0, 0.44, 0.04]} fontSize={0.065} color={currentStep === 'READY' ? C.success : C.warning} fontWeight="bold" anchorX="center">
        {currentStep === 'READY' ? 'READY' : 'IN PROGRESS'}
      </Text>
      {steps.map((item, idx) => {
        const st = getStatus(item.key);
        const dotColor = st === 'DONE' ? C.success : st === 'ACTIVE' ? C.warning : '#1e3a5f';
        const txtColor = st === 'DONE' ? C.textMain : st === 'ACTIVE' ? C.warning : C.textMuted;
        return (
          <group key={item.key} position={[-0.55, 0.28 - idx * 0.135, 0.03]}>
            <mesh><boxGeometry args={[0.07, 0.07, 0.015]} /><meshStandardMaterial color={dotColor} /></mesh>
            <Text position={[0.12, 0, 0.01]} fontSize={0.058} color={txtColor} anchorX="left">{item.label}</Text>
          </group>
        );
      })}
    </group>
  );
}

// ── Hand Rubbing Game ─────────────────────────────────────────────────────────
export function HandRubbingGame({ position, rotation }: { position: [number,number,number]; rotation: [number,number,number] }) {
  const { currentStep, rubbingProgress, completeRubbingSpot } = useHygieneStore();
  if (currentStep !== 'RUB_HANDS') return null;
  const spots: { id: RubbingHotspot; label: string; pos: [number,number,number] }[] = [
    { id: 'palm', label: 'Palms', pos: [0, 0.2, 0.05] },
    { id: 'back', label: 'Back', pos: [0, 0.5, 0.05] },
    { id: 'fingers', label: 'Interdigital', pos: [0.3, 0.3, 0.05] },
    { id: 'nails', label: 'Nails', pos: [-0.3, 0.3, 0.05] },
    { id: 'thumb', label: 'Thumbs', pos: [0.4, 0, 0.05] },
    { id: 'wrist', label: 'Wrists', pos: [0, -0.3, 0.05] },
  ];
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[1.5, 1.5, 0.05]} radius={0.03}><meshStandardMaterial color="#051f33" roughness={0.4} /></RoundedBox>
      <Text position={[0, 0.62, 0.03]} fontSize={0.09} color={C.accent} fontWeight="bold" anchorX="center">HAND SCRUBBING</Text>
      <Text position={[0, 0.5, 0.03]} fontSize={0.055} color={C.textMuted} anchorX="center">Tap all 6 areas</Text>
      {spots.map(spot => {
        const done = rubbingProgress[spot.id];
        return (
          <Interactive key={spot.id} onSelect={() => completeRubbingSpot(spot.id)}>
            <group position={spot.pos} onClick={() => completeRubbingSpot(spot.id)}>
              <Sphere args={[0.08, 16, 16]}>
                <meshStandardMaterial color={done ? C.success : C.warning} emissive={done ? C.success : C.warning} emissiveIntensity={0.5} transparent opacity={0.85} />
              </Sphere>
              <Text position={[0, -0.13, 0]} fontSize={0.045} color={done ? C.success : C.textMain} anchorX="center">{spot.label}</Text>
            </group>
          </Interactive>
        );
      })}
    </group>
  );
}

// ── Sink Interactives ─────────────────────────────────────────────────────────
export function SinkInteractives({ position, rotation, guided = true }: { position: [number,number,number]; rotation: [number,number,number]; guided?: boolean }) {
  const { currentStep, setStep, applySoap, rinseHands, dryHands, applySanitizer } = useHygieneStore();
  return (
    <group position={position} rotation={rotation}>
      <Interactive onSelect={() => { if (currentStep === 'ENTRY') setStep('WET_HANDS'); else if (currentStep === 'RINSE') rinseHands(); }}>
        <group position={A.water} onClick={() => { if (currentStep === 'ENTRY') setStep('WET_HANDS'); else if (currentStep === 'RINSE') rinseHands(); }}>
          <mesh visible={false}><boxGeometry args={[0.16, 0.16, 0.16]} /></mesh>
          {guided && (currentStep === 'ENTRY' || currentStep === 'RINSE') && (
            <Billboard position={[0, 0.18, 0]}>
              <Text fontSize={0.035} color="#225966" fontWeight="bold">KERAN SENSOR</Text>
            </Billboard>
          )}
        </group>
      </Interactive>
      {currentStep === 'WET_HANDS' && (
        <Interactive onSelect={applySoap}>
          <group position={A.soap} onClick={applySoap}>
            <mesh visible={false}><boxGeometry args={[0.15, 0.18, 0.12]} /></mesh>
            {guided && <Billboard position={[0, 0.15, 0]}><Text fontSize={0.035} color="#225966" fontWeight="bold">PRESS SOAP</Text></Billboard>}
          </group>
        </Interactive>
      )}
      {currentStep === 'SANITIZE' && (
        <Interactive onSelect={applySanitizer}>
          <group position={A.sanitizer} onClick={applySanitizer}>
            <mesh visible={false}><boxGeometry args={[0.15, 0.18, 0.12]} /></mesh>
            {guided && <Billboard position={[0, 0.15, 0]}><Text fontSize={0.035} color="#225966" fontWeight="bold">PRESS SANITIZER</Text></Billboard>}
          </group>
        </Interactive>
      )}
      {currentStep === 'DRY' && (
        <Interactive onSelect={dryHands}>
          <group position={A.dryer} onClick={dryHands}>
            <mesh visible={false}><boxGeometry args={[0.22, 0.2, 0.12]} /></mesh>
            {guided && <Billboard position={[0, 0.35, 0]}><Text fontSize={0.035} color="#225966" fontWeight="bold">USE DRYER</Text></Billboard>}
          </group>
        </Interactive>
      )}
    </group>
  );
}

// ── APD Check + Quiz ──────────────────────────────────────────────────────────
export function ApdCheckAndQuiz({ position, rotation, onIncorrect }: { position: [number,number,number]; rotation: [number,number,number]; onIncorrect?: () => void }) {
  const { currentStep, completeApdCheck, passQuiz } = useHygieneStore();
  if (currentStep !== 'APD_CHECK' && currentStep !== 'QUIZ') return null;
  return (
    <group position={position} rotation={rotation}>
      {currentStep === 'APD_CHECK' && (
        <group>
          <RoundedBox args={[1.8, 1.3, 0.05]} radius={0.03}><meshStandardMaterial color={C.bg} roughness={0.4} /></RoundedBox>
          <Text position={[0, 0.5, 0.03]} fontSize={0.1} color={C.warning} fontWeight="bold" anchorX="center">PPE FINAL INSPECTION</Text>
          <Text position={[0, 0.25, 0.03]} fontSize={0.062} color={C.textMain} maxWidth={1.6} textAlign="center" anchorX="center">
            Verify: Hair cover, Mask, Coverall, and Gloves are correctly fitted.
          </Text>
          <Interactive onSelect={completeApdCheck}>
            <group position={[0, -0.2, 0.03]} onClick={completeApdCheck}>
              <RoundedBox args={[1.4, 0.25, 0.03]} radius={0.02}><meshStandardMaterial color={C.success} roughness={0.4} /></RoundedBox>
              <Text position={[0, 0, 0.025]} fontSize={0.085} color="white" fontWeight="bold" anchorX="center">VERIFY AND PROCEED</Text>
            </group>
          </Interactive>
        </group>
      )}
      {currentStep === 'QUIZ' && (
        <group>
          <RoundedBox args={[2.2, 1.4, 0.05]} radius={0.03}><meshStandardMaterial color={C.bg} roughness={0.4} /></RoundedBox>
          <Text position={[0, 0.55, 0.03]} fontSize={0.1} color={C.accent} fontWeight="bold" anchorX="center">HYGIENE KNOWLEDGE</Text>
          <Text position={[0, 0.3, 0.03]} fontSize={0.068} color={C.textMain} maxWidth={2.0} textAlign="center" anchorX="center">
            Tujuan utama prosedur hygiene sebelum masuk area produksi adalah?
          </Text>
          <Interactive onSelect={onIncorrect}>
            <group position={[0, 0.0, 0.03]} onClick={onIncorrect}>
              <RoundedBox args={[2.0, 0.2, 0.02]} radius={0.02}><meshStandardMaterial color="#051f33" roughness={0.5} /></RoundedBox>
              <Text position={[0, 0, 0.015]} fontSize={0.058} color={C.textMain} anchorX="center">A. Mencatat waktu masuk karyawan</Text>
            </group>
          </Interactive>
          <Interactive onSelect={passQuiz}>
            <group position={[0, -0.28, 0.03]} onClick={passQuiz}>
              <RoundedBox args={[2.0, 0.2, 0.02]} radius={0.02}><meshStandardMaterial color="#051f33" roughness={0.5} /></RoundedBox>
              <Text position={[0, 0, 0.015]} fontSize={0.058} color={C.textMain} anchorX="center">B. Mencegah kontaminasi produk</Text>
            </group>
          </Interactive>
          <Interactive onSelect={onIncorrect}>
            <group position={[0, -0.56, 0.03]} onClick={onIncorrect}>
              <RoundedBox args={[2.0, 0.2, 0.02]} radius={0.02}><meshStandardMaterial color="#051f33" roughness={0.5} /></RoundedBox>
              <Text position={[0, 0, 0.015]} fontSize={0.058} color={C.textMain} anchorX="center">C. Mempercepat proses produksi</Text>
            </group>
          </Interactive>
        </group>
      )}
    </group>
  );
}

// ── Vira Guide ────────────────────────────────────────────────────────────────
export function HygieneVIRA({ position, rotation }: { position: [number,number,number]; rotation: [number,number,number] }) {
  const { currentStep } = useHygieneStore();
  const dialogues: Partial<Record<string, string>> = {
    ENTRY: 'Kenali stasiun di sisi kiri dan tujuan latihan Hygiene.',
    WET_HANDS: 'Tahap lokal: gunakan keran sensor.',
    APPLY_SOAP: 'Tahap lokal: gunakan dispenser sabun.',
    RUB_HANDS: 'Tahap lokal: pilih tiap area pada panel tindakan.',
    RINSE: 'Tahap lokal: gunakan keran untuk bilas.',
    DRY: 'Tahap lokal: gunakan penyedia pengeringan.',
    SANITIZE: 'Tahap lokal: gunakan dispenser sanitizer.',
    APD_CHECK: 'Tahap lokal: lakukan pemeriksaan pada cermin.',
    QUIZ: 'Pilih sendiri jawaban pada panel latihan.',
    READY: 'Tahap prosedur lokal siap ditinjau. Hasil resmi berasal dari backend.',
  };
  const text = dialogues[currentStep] ?? 'Tinjau tahap latihan Hygiene.';
  return (
    <group position={position} rotation={rotation}>
      <Cylinder args={[0.2, 0.25, 0.1, 32]} position={[0, 0.05, 0]}><meshStandardMaterial color="#b8c2c8" metalness={0.75} roughness={0.22} /></Cylinder>
      <Cylinder args={[0.15, 0.15, 0.11, 32]} position={[0, 0.05, 0]}><meshStandardMaterial color="#0B3A5B" roughness={0.5} /></Cylinder>
      <group position={[0, 0.8, 0]}>
        <Sphere args={[0.15, 16, 16]} position={[0, 0.3, 0]}>
          <meshStandardMaterial color={C.accent} transparent opacity={0.7} emissive={C.accent} emissiveIntensity={0.8} />
        </Sphere>
        <Cylinder args={[0.2, 0.2, 0.02, 32]} position={[0, -0.1, 0]}>
          <meshStandardMaterial color={C.accent} transparent opacity={0.3} emissive={C.accent} />
        </Cylinder>
      </group>
      <Billboard position={[0, 1.9, 0]}>
        <RoundedBox args={[1.8, 0.55, 0.02]} radius={0.02}><meshStandardMaterial color={C.bg} transparent opacity={0.88} roughness={0.5} /></RoundedBox>
        <Text position={[0, 0.15, 0.015]} fontSize={0.065} color={C.accent} fontWeight="bold" anchorX="center">VIRA — Hygiene Guide</Text>
        <Text position={[0, -0.05, 0.015]} fontSize={0.052} color={C.textMain} maxWidth={1.65} textAlign="center" anchorX="center">{text}</Text>
      </Billboard>
    </group>
  );
}
