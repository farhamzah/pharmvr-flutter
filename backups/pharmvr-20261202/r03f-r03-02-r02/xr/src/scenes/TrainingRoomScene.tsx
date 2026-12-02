import React, { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { onSceneStarted } from '../learning/scene-flow/sceneFlowService';
import { sessionManager } from '../services/SessionManager';
import { apiClient } from '../services/api/apiClient';
import { isPresentationPaused } from '../features/player-resume-r01/presentationPause';
import { TrainingSpatialModes } from '../components/training-safety/interactives/TrainingModeControls';
import { advancePractice, initialPractice, type PracticeEvent, type TrainingRoomMode } from '../components/training-safety/interactives/trainingRoomModes';

import { TrainingRoomArchitecture } from '../components/training-safety/architecture/TrainingRoomArchitecture';
import { TrainingMainScreen } from '../components/training-safety/interactives/TrainingMainScreen';
import { TrainingOrganizationChart } from '../components/training-safety/interactives/TrainingOrganizationChart';
import { TrainingFlowMap } from '../components/training-safety/interactives/TrainingFlowMap';
import { TrainingSOPPanel } from '../components/training-safety/interactives/TrainingSOPPanel';
import { ViraInstructor } from '../components/training-safety/interactives/ViraInstructor';
import { LobbyCpobOverviewPanel } from '../components/lobby/LobbyCpobOverviewPanel';
import { LobbyTeleportGate } from '../components/lobby/LobbyTeleportGate';
import { TrainingActivityPanel } from '../components/training-safety/interactives/TrainingActivityPanel';
import { KnowledgeHotspot } from '../components/shared/environment/KnowledgeHotspot';

function TrainingTrackingInit() {
  useEffect(() => {
    onSceneStarted('training');
  }, []);
  return null;
}

function trainingSessionKey() {
  const session = sessionManager.getCurrentSession();
  return JSON.stringify([apiClient.getAuthorizationContext(), sessionManager.getTrainingRequestContext(), session.sessionId, session.sceneSlug]);
}

function TrainingPoster({ guided, canRecord }: { guided: boolean; canRecord: () => boolean }) {
  const [enabled, setEnabled] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [status, setStatus] = React.useState('Buka detail, lalu konfirmasi pembacaan.');
  const contextRef = React.useRef('');
  const pendingRef = React.useRef(false);
  const mounted = React.useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useFrame(() => {
    const session = sessionManager.getCurrentSession();
    const allowed = sessionManager.hasActiveAuthorization() && session.sceneSlug === 'training_room' && session.mode === 'backend';
    setEnabled(previous => previous === allowed ? previous : allowed);
    const key = trainingSessionKey();
    if (contextRef.current !== key) {
      contextRef.current = key;
      setStatus(allowed ? 'Buka detail, lalu konfirmasi pembacaan.' : 'Periksa akses sesi Training kembali.');
    }
  });
  const confirmReading = async () => {
    if (pendingRef.current || !canRecord() || !sessionManager.hasActiveAuthorization()) return;
    const context = trainingSessionKey();
    pendingRef.current = true;
    setPending(true);
    setStatus('Memverifikasi penyimpanan...');
    try {
      const result = await sessionManager.trackStepComplete('view_cpob_poster', { kind: 'observe', sceneSlug: 'training_room' });
      if (!mounted.current || context !== trainingSessionKey()) return;
      setStatus(result?.success ? 'Tersimpan — progres parsial.' : 'Belum tersimpan terverifikasi. Coba lagi atau periksa akses.');
    } finally {
      pendingRef.current = false;
      if (mounted.current) setPending(false);
    }
  };
  return <LobbyCpobOverviewPanel position={[6.9, 2.0, 2]} rotation={[0, -Math.PI / 2, 0]}
    readingConfirmation={guided ? { disabled: !enabled || pending, status, onConfirm: confirmReading } : undefined} />;
}

export default function TrainingRoomScene() {
  const { camera } = useThree();
  const [mode, setMode] = React.useState<TrainingRoomMode>('learn');
  const [practice, setPractice] = React.useState(initialPractice);
  const modeRef = React.useRef<TrainingRoomMode>('learn');
  const owner = React.useRef(trainingSessionKey());
  useFrame(() => {
    const key = trainingSessionKey();
    if (owner.current === key) return;
    owner.current = key;
    modeRef.current = 'learn';
    setMode('learn');
    setPractice(initialPractice);
  });
  const canAct = () => !document.hidden && !isPresentationPaused() && owner.current === trainingSessionKey();
  const canRecord = () => canAct() && modeRef.current === 'learn';
  const onModeChange = (next: TrainingRoomMode) => {
    if (!canAct()) return false;
    modeRef.current = next;
    setMode(next);
    return true;
  };
  const onPractice = (event: PracticeEvent) => {
    if (canAct() && modeRef.current === 'practice') setPractice(state => advancePractice(state, event));
  };
  const guided = mode === 'learn';
  const modeControls = { mode, onModeChange, practice, onPractice };

  useEffect(() => {
    // Set entry position facing the main screen
    camera.position.set(0, 1.6, -3);
    camera.lookAt(new THREE.Vector3(0, 1.6, 4));
  }, [camera]);

  return (
    <>
      <color attach="background" args={['#0f172a']} />
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, 8, 5]} intensity={0.8} />
      <directionalLight position={[-3, 6, -4]} intensity={0.4} />
      
      <TrainingTrackingInit />
        
        {/* ── Environment ── */}
        <TrainingRoomArchitecture guided={guided} />
        
        {/* ── Interactives & Panels ── */}
        {/* Front Wall (Main Screen) */}
        <TrainingMainScreen position={[0, 2.0, 4.9]} mode={mode} />
        
        {/* Vira Instructor next to podium */}
        <ViraInstructor position={[4.22, 0, 4.44]} guided={guided} />

        {/* Right Wall (Flow and CPOB) */}
        {mode !== 'assessment' && <TrainingPoster guided={guided} canRecord={canRecord} />}
        <TrainingActivityPanel {...modeControls} canRecord={canRecord} />
        <TrainingSpatialModes {...modeControls} />
        <TrainingFlowMap position={[6.9, 2.0, -2.8]} rotation={[0, -Math.PI / 2, 0]} />

        {/* Left Wall (Org Chart and SOPs) */}
        <TrainingOrganizationChart position={[-6.9, 2.0, 2]} rotation={[0, Math.PI / 2, 0]} />
        <TrainingSOPPanel position={[-6.9, 2.0, -2.8]} rotation={[0, Math.PI / 2, 0]} />
        
        {/* ── Navigation / Teleport Gates ── */}
        {/* Exit back to Lobby */}
        <LobbyTeleportGate 
          position={[-3, 0, -4]} 
          route="/lobby" 
          label="KEMBALI KE LOBBY PREMIUM" 
          subtitle="Keluar ruang training" 
          color="#f43f5e" 
        />
        
        {/* Enter Production Path */}
        <LobbyTeleportGate 
          position={[3, 0, -4]} 
          route="/scene/hygiene" 
          label="MULAI PRODUCTION PATH" 
          subtitle="Menuju Area Hygiene" 
          color="#10b981" 
        />

        {/* ── Knowledge Hotspots ── */}
        <KnowledgeHotspot
          id="hs-training-hvac"
          position={[-2, 0, 4]}
          title="Sistem Tata Udara (HVAC)"
          description="Ruang kelas CNC (Controlled Not Classified) seperti Training Room juga memiliki sistem ventilasi yang memastikan sirkulasi udara cukup untuk kenyamanan personel."
          cpobAspect="Desain fasilitas mempertimbangkan faktor kenyamanan dan keamanan personel."
        />
        
        <KnowledgeHotspot
          id="hs-training-sanitasi"
          position={[5, 0, -4]}
          title="Hygiene Personalia"
          description="Sebelum memasuki area produksi, seluruh personil harus memahami teori dasar sanitasi dan hygiene di ruang training ini."
          cpobAspect="Semua personel yang masuk ke area produksi wajib mengikuti pelatihan hygiene sesuai Bab Personalia CPOB."
        />
        
        <KnowledgeHotspot
          id="hs-training-org"
          position={[-6, 0, 2]}
          title="Independensi QA & QC"
          description="Seperti yang terlihat pada Struktur Organisasi, QA dan QC memiliki wewenang untuk menolak batch yang cacat tanpa campur tangan Produksi."
          cpobAspect="Bagian Pemastian Mutu (QA) dan Pengawasan Mutu (QC) wajib independen dari bagian Produksi."
        />
    </>
  );
}
