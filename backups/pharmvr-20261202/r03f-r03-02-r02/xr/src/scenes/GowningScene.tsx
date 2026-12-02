import { runtimeConfig } from '../core/config/runtime';
import { isVerifiedCompletion } from '../services/sceneEvidence';
import React, { useEffect, useState, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Interactive } from '@react-three/xr';
import { Box, Text, Plane, Billboard } from '@react-three/drei';
import * as THREE from 'three';


import TeleportPoint from '../components/navigation/TeleportPoint';
import { GowningRoom, GOWNING_ROOM } from '../components/gowning/architecture/GowningRoom';
import { GowningProgressPanel, GowningHotspot } from '../components/gowning/ui/GowningUI';
import { useGowningStore } from '../stores/useGowningStore';
import { PPEPickup, HandHygieneSink } from '../components/gowning/interactives/PPEItems';
import { ViraGowningGuide } from '../components/gowning/interactives/ViraGowningGuide';
import { useNavigate } from 'react-router-dom';
import { sessionManager } from '../services/SessionManager';
import { onSceneStarted } from '../learning/scene-flow/sceneFlowService';

const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/gowning/post';

function getPosttestUrl() {
  const baseUrl = String(MAIN_APP_BASE_URL || '').trim().replace(/\/$/, '');
  if (!baseUrl || baseUrl.includes('localhost:3000')) return null;
  return `${baseUrl}${POSTTEST_ROUTE_LABEL}`;
}

function openPosttest() {
  const url = getPosttestUrl();
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Gowning. Route: ${POSTTEST_ROUTE_LABEL}`);
}

// ── Collision Guard ───────────────────────────────────────────────────────────
const MARGIN = 0.5;
function GowningCollisionGuard() {
  const { camera } = useThree();
  const lastSafe = useRef(new THREE.Vector3(0, 1.6, -4.0));

  useFrame(() => {
    const minX = -GOWNING_ROOM.W / 2 + MARGIN;
    const maxX = GOWNING_ROOM.W / 2 - MARGIN;
    const minZ = -GOWNING_ROOM.D / 2 + MARGIN;
    const maxZ = GOWNING_ROOM.D / 2 - MARGIN;

    let nx = THREE.MathUtils.clamp(camera.position.x, minX, maxX);
    let nz = THREE.MathUtils.clamp(camera.position.z, minZ, maxZ);

    camera.position.x = nx;
    camera.position.z = nz;
    lastSafe.current.set(nx, camera.position.y, nz);
  });
  return null;
}

function ProductionDoor() {
  const currentStep = useGowningStore(state => state.currentStep);
  const passQuiz = useGowningStore(state => state.passQuiz);
  const navigate = useNavigate();
  const [showQuiz, setShowQuiz] = useState(false);

  const handleDoorInteract = async () => {
    if (currentStep === 'MIRROR_CHECK') {
      setShowQuiz(true);
    } else if (currentStep === 'PASSED') {
      const result = await sessionManager.completeCurrentScene({ scene_slug: 'gowning' });
      if (isVerifiedCompletion(result)) openPosttest();
      else window.alert('Backend belum memverifikasi completion. Selesaikan aktivitas wajib dan coba lagi.');
    }
  };

  return (
    <group position={[0, 1.5, 5.35]}>
      {/* Door Status Panel */}
      <Box args={[1.5, 0.8, 0.1]} position={[0, 0.8, -0.1]}>
        <meshStandardMaterial color="#0f172a" />
      </Box>
      <Text position={[0, 1.0, -0.04]} fontSize={0.15} color="#0ea5e9" fontWeight="bold">
        PRODUCTION AREA
      </Text>
      <Text position={[0, 0.7, -0.04]} fontSize={0.1} color={currentStep === 'PASSED' ? '#22c55e' : '#ef4444'}>
        {currentStep === 'PASSED' ? 'ACCESS GRANTED' : 'ACCESS DENIED: INCOMPLETE PPE'}
      </Text>

      <Interactive onSelect={handleDoorInteract}>
        <group position={[0, 0.3, -0.04]} onClick={handleDoorInteract}>
          <Box args={[0.8, 0.3, 0.05]} material-color={currentStep === 'PASSED' ? '#22c55e' : '#334155'} />
          <Text position={[0, 0, 0.03]} fontSize={0.1} color="white">
            {currentStep === 'PASSED' ? 'ENTER PRODUCTION' : 'REQUEST ACCESS'}
          </Text>
        </group>
      </Interactive>

      {/* Mini Quiz Modal */}
      {showQuiz && (
        <Billboard position={[0, 1.5, -1]}>
          <Box args={[2, 1.5, 0.1]} material-color="#0f172a" />
          <Text position={[0, 0.5, 0.06]} fontSize={0.12} color="#facc15" fontWeight="bold">CPOB KNOWLEDGE CHECK</Text>
          <Text position={[0, 0.2, 0.06]} fontSize={0.08} color="white" maxWidth={1.8} textAlign="center">
            Mengapa APD digunakan sebelum masuk area produksi?
          </Text>

          <Interactive onSelect={() => setShowQuiz(false)}>
            <group position={[0, -0.2, 0.06]} onClick={() => setShowQuiz(false)}>
              <Box args={[1.6, 0.2, 0.01]} material-color="#ef4444" />
              <Text position={[0, 0, 0.01]} fontSize={0.06} color="white">A. Agar terlihat rapi</Text>
            </group>
          </Interactive>

          <Interactive onSelect={() => { passQuiz(); setShowQuiz(false); }}>
            <group position={[0, -0.5, 0.06]} onClick={() => { passQuiz(); setShowQuiz(false); }}>
              <Box args={[1.6, 0.2, 0.01]} material-color="#3b82f6" />
              <Text position={[0, 0, 0.01]} fontSize={0.06} color="white">B. Mencegah kontaminasi silang</Text>
            </group>
          </Interactive>
        </Billboard>
      )}
    </group>
  );
}

function GowningCompletionPanel() {
  const currentStep = useGowningStore(state => state.currentStep);
  const [status, setStatus] = useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const canComplete = currentStep === 'PASSED';

  const handleComplete = async () => {
    if (status === 'success') {
      openPosttest();
      return;
    }
    if (!canComplete || status === 'completing') return;
    setStatus('completing');
    const result = await sessionManager.completeCurrentScene({
      scene_slug: 'gowning',
      source: 'vrxr',
      completion_type: 'mvp_trigger',
      gowning_step: currentStep,
    });

    if (!isVerifiedCompletion(result)) {
      setStatus('error');
      return;
    }

    setStatus('success');
  };

  return (
    <group position={[0, 2.35, GOWNING_ROOM.D / 2 - 1.0]} rotation={[0, Math.PI, 0]}>
      <Box args={[2.0, 0.58, 0.08]} material-color="#102033" />
      <Text position={[0, 0.17, 0.06]} fontSize={0.075} color="#E2E8F0" fontWeight="bold">
        MVP COMPLETION
      </Text>
      <Interactive onSelect={handleComplete}>
        <group position={[0, -0.1, 0.07]} onClick={handleComplete}>
          <Box args={[1.55, 0.22, 0.08]} material-color={!canComplete ? '#64748B' : status === 'completing' ? '#64748B' : '#22C55E'} />
          <Text position={[0, 0, 0.06]} fontSize={0.052} color="white" fontWeight="bold">
            {!canComplete ? 'SELESAIKAN GOWNING DULU' : status === 'completing' ? 'MENYIMPAN...' : status === 'success' ? 'BUKA POSTTEST GOWNING' : status === 'error' ? 'COBA LAGI' : 'SELESAIKAN GOWNING'}
          </Text>
        </group>
      </Interactive>
      <Text position={[0, -0.27, 0.06]} fontSize={0.045} color="#94a3b8" anchorX="center" maxWidth={1.75} textAlign="center">
        Setelah Gowning selesai, kerjakan Post-Test Gowning di aplikasi utama untuk membuka Airlock.
      </Text>
    </group>
  );
}

function GowningMobileControls() {
  const currentStep = useGowningStore(state => state.currentStep);
  const wornItems = useGowningStore(state => state.wornItems);
  const completedHygiene = useGowningStore(state => state.completedHygiene);
  const wearItem = useGowningStore(state => state.wearItem);
  const completeHygieneStep = useGowningStore(state => state.completeHygieneStep);
  const passQuiz = useGowningStore(state => state.passQuiz);
  const [completionStatus, setCompletionStatus] = useState<'idle' | 'completing' | 'success' | 'error'>('idle');

  const action = React.useMemo(() => {
    switch (currentStep) {
      case 'ENTERED':
        return { label: 'Pakai Sepatu', hint: 'Mulai dari cleanroom shoes.', disabled: false };
      case 'HAND_HYGIENE':
        return { label: 'Selesaikan Hand Hygiene', hint: 'Soap, wash, rinse, dry, sanitizer.', disabled: false };
      case 'PPE_HAIR':
        return { label: 'Pakai Hair Cover', hint: 'Ikuti urutan APD head-to-toe.', disabled: false };
      case 'PPE_MASK':
        return { label: 'Pakai Masker', hint: 'Lanjutkan urutan APD.', disabled: false };
      case 'PPE_GOWN':
        return { label: 'Pakai Coverall', hint: 'Pastikan gown bersih dan tertutup.', disabled: false };
      case 'PPE_GLOVES':
        return { label: 'Pakai Sarung Tangan', hint: 'Langkah APD terakhir.', disabled: false };
      case 'MIRROR_CHECK':
      case 'QUIZ':
        return { label: 'Lulus Mirror Check', hint: 'Validasi APD dan knowledge check.', disabled: false };
      case 'PASSED':
        return {
          label: completionStatus === 'success' ? 'Buka Post-Test Gowning' : completionStatus === 'completing' ? 'Menyimpan...' : 'Selesaikan Gowning',
          hint: completionStatus === 'success' ? 'Lanjutkan post-test untuk membuka Airlock.' : 'Simpan completion Gowning.',
          disabled: completionStatus === 'completing',
        };
      default:
        return { label: 'Lanjut', hint: 'Lanjutkan prosedur gowning.', disabled: false };
    }
  }, [completionStatus, currentStep]);

  const advance = async () => {
    if (action.disabled) return;
    if (currentStep === 'ENTERED') wearItem('shoes');
    if (currentStep === 'HAND_HYGIENE') {
      (['soap', 'wash', 'rinse', 'dry', 'sanitizer'] as const).forEach(completeHygieneStep);
    }
    if (currentStep === 'PPE_HAIR') wearItem('hair');
    if (currentStep === 'PPE_MASK') wearItem('mask');
    if (currentStep === 'PPE_GOWN') wearItem('gown');
    if (currentStep === 'PPE_GLOVES') wearItem('gloves');
    if (currentStep === 'MIRROR_CHECK' || currentStep === 'QUIZ') passQuiz();
    if (currentStep === 'PASSED') {
      if (completionStatus === 'success') {
        openPosttest();
        return;
      }
      setCompletionStatus('completing');
      const result = await sessionManager.completeCurrentScene({
        scene_slug: 'gowning',
        scene_title: 'Gowning',
        completion_type: 'android_mobile_completion',
        gowning_step: currentStep,
        worn_items: wornItems,
        hygiene_steps: completedHygiene,
        source: 'mobile_touch_overlay',
      });
      if (!isVerifiedCompletion(result)) {
        setCompletionStatus('error');
        return;
      }
      setCompletionStatus('success');
    }
  };

  return (
    <Billboard position={[0, 3.0, GOWNING_ROOM.D / 2 - 1.0]} follow renderOrder={999}>
      <Box args={[1.92, 0.68, 0.08]} material-color="#0f172a">
        <meshStandardMaterial color="#0f172a" roughness={0.45} transparent opacity={0.96} depthTest={false} />
      </Box>
      <Text position={[-0.82, 0.20, 0.06]} fontSize={0.07} color="#93c5fd" fontWeight="bold" anchorX="left">
        GOWNING MOBILE
      </Text>
      <Text position={[-0.82, 0.05, 0.06]} fontSize={0.055} color="#cbd5e1" anchorX="left">
        {`Step: ${currentStep}`}
      </Text>
      <Text position={[-0.82, -0.12, 0.06]} fontSize={0.045} color="#cbd5e1" anchorX="left" maxWidth={0.96}>
        {action.hint}
      </Text>
      <Interactive onSelect={advance}>
        <group position={[0.42, 0.0, 0.08]} onClick={advance}>
          <Box args={[1.04, 0.31, 0.06]} material-color={action.disabled ? '#64748b' : completionStatus === 'success' ? '#2563eb' : '#16a34a'}>
            <meshStandardMaterial color={action.disabled ? '#64748b' : completionStatus === 'success' ? '#2563eb' : '#16a34a'} roughness={0.4} depthTest={false} />
          </Box>
          <Text position={[0, 0, 0.045]} fontSize={0.052} color="white" fontWeight="bold" anchorX="center" maxWidth={0.9} textAlign="center">
            {action.label}
          </Text>
        </group>
      </Interactive>
      {completionStatus === 'error' && (
        <Text position={[0, -0.33, 0.06]} fontSize={0.043} color="#fecaca" anchorX="center" maxWidth={1.8} textAlign="center">
          Gagal menyimpan completion. Coba lagi atau cek koneksi backend.
        </Text>
      )}
    </Billboard>
  );
}

export default function GowningScene() {
  const { camera } = useThree();
  const reset = useGowningStore(state => state.reset);
  const navigate = useNavigate();

  useEffect(() => {
    reset();
    onSceneStarted('gowning');
    camera.position.set(0, 1.6, -4.0);
    camera.lookAt(new THREE.Vector3(0, 1.6, 0));
  }, [camera, reset]);

  return (
    <>
      <color attach="background" args={['#f0f4f7']} />
      <GowningMobileControls />

      <GowningRoom />
      <GowningCollisionGuard />

      {/* AI Guide — entry area */}
      <ViraGowningGuide position={[3.0, 0, -4.0]} rotation={[0, -Math.PI / 4, 0]} />

      {/* Gowning Progress Panel — right wall, near shoe change */}
      <GowningProgressPanel position={[GOWNING_ROOM.W / 2 - 0.08, 1.6, -1.0]} rotation={[0, -Math.PI / 2, 0]} />

      {/* Teleport Points */}
      <TeleportPoint position={[0, 0, -4.0]} label="ENTRY" size={0.5} />
      <TeleportPoint position={[0, 0, -2.5]} label="SHOE CHANGE" size={0.5} />
      <TeleportPoint position={[-2.8, 0, -0.5]} label="HAND WASH" size={0.5} />
      <TeleportPoint position={[2.8, 0, 1.75]} label="PPE CABINET" size={0.5} />
      <TeleportPoint position={[-2.8, 0, 3.5]} label="MIRROR CHECK" size={0.5} />
      <TeleportPoint position={[0, 0, 4.2]} label="EXIT" size={0.5} />

      {/* Interactive Zones — PPE pickups aligned with cabinet shelves */}
      <PPEPickup type="shoes" position={[3.2, 0.6, -2.2]} label="Cleanroom Shoes" />

      <PPEPickup type="hair" position={[GOWNING_ROOM.W / 2 - 0.6, 0.5, 1.5]} label="Hair Cover" />
      <PPEPickup type="mask" position={[GOWNING_ROOM.W / 2 - 0.6, 1.05, 1.5]} label="Face Mask" />
      <PPEPickup type="gown" position={[GOWNING_ROOM.W / 2 - 0.6, 1.6, 1.75]} label="Coverall Gown" />
      <PPEPickup type="gloves" position={[GOWNING_ROOM.W / 2 - 0.6, 2.15, 2.0]} label="Sterile Gloves" />

      <ProductionDoor />
      <GowningCompletionPanel />

      {/* Back to Hygiene */}
      <Interactive onSelect={() => navigate('/scene/hygiene')}>
        <group position={[0, 1.5, -GOWNING_ROOM.D / 2 + 0.5]} onClick={() => navigate('/scene/hygiene')}>
          <Box args={[1.5, 0.35, 0.08]} material-color="#0f172a" />
          <Text position={[0, 0, 0.05]} fontSize={0.09} color="#94a3b8" fontWeight="bold">BACK TO HYGIENE</Text>
        </group>
      </Interactive>
    </>
  );
}
