import { runtimeConfig } from '../core/config/runtime';
import SceneActivityButton from '../components/shared/learning/SceneActivityButton';
import { createCorridorActivity } from '../services/corridorActivity';
import { isVerifiedCompletion, recordSceneSteps } from '../services/sceneEvidence';
import React, { useEffect, useRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useThree, useFrame } from '@react-three/fiber';
import { Interactive, useXR } from '@react-three/xr';
import { Text, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { CorridorContactShadows as ContactShadows } from '../components/corridor/rendering/CorridorContactShadows';
import { useNavigate } from 'react-router-dom';


import TeleportPoint from '../components/navigation/TeleportPoint';
import { sessionManager } from '../services/SessionManager';
import { CorridorArchitecture } from '../components/corridor/architecture/CorridorArchitecture';
import { CORRIDOR_COLORS, CORRIDOR_DIMENSIONS } from '../data/corridorConstants';
import {
  CorridorKnowledgeHotspots,
  CORRIDOR_HOTSPOTS,
  type CorridorHotspot,
} from '../components/corridor/CorridorKnowledgeHotspots';
import FacilityChecklistPanel from '../components/corridor/FacilityChecklistPanel';
import CorridorViraBriefingPanel from '../components/corridor/CorridorViraBriefingPanel';
import CorridorReflectionPanel from '../components/corridor/CorridorReflectionPanel';
import StandardExitCheckpointPanel, { type ExitCheckpointStatus } from '../components/shared/learning/StandardExitCheckpointPanel';
import { MobileSceneCompletionOverlay } from '../components/mobile/MobileSceneCompletionOverlay';
import { onSceneStarted } from '../learning/scene-flow/sceneFlowService';

const MINIMUM_HOTSPOTS_TO_COMPLETE = 10;
type ReflectionAnswer = 'A' | 'B' | 'C' | 'D';
const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/production_corridor/post';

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
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Production Corridor. Route: ${POSTTEST_ROUTE_LABEL}`);
}

async function ensureProductionCorridorSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === 'production_corridor') return true;
  return sessionManager.startSession('production_corridor');
}

/** Screen presentation only, using the existing separate-DOM-root overlay pattern. */
function CorridorPanelToggle({visible,expanded,onToggle}:{visible:boolean;expanded:boolean;onToggle:()=>void}) {
  const root=useRef<Root|null>(null);
  useEffect(()=>{
    if(!visible)return;
    const host=document.createElement('div');host.dataset.corridorPanelToggle='true';document.body.appendChild(host);
    root.current=createRoot(host);
    return ()=>{const old=root.current;root.current=null;queueMicrotask(()=>{old?.unmount();host.remove();});};
  },[visible]);
  useEffect(()=>{
    if(!visible||!root.current)return;
    const stop=(event:React.SyntheticEvent)=>event.stopPropagation();
    root.current.render(<div style={{position:'fixed',top:72,left:12,right:12,zIndex:1001,display:'flex',justifyContent:'flex-end',pointerEvents:'none'}}>
      <button type="button" aria-label="Tampilan panel Corridor" aria-expanded={expanded}
        onPointerDown={stop} onPointerUp={stop} onPointerCancel={stop}
        onTouchStart={stop} onTouchMove={stop} onTouchEnd={stop} onTouchCancel={stop}
        onKeyDown={stop} onKeyUp={stop} onWheel={stop}
        onClick={event=>{event.stopPropagation();onToggle();}}
        style={{pointerEvents:'auto',minHeight:44,maxWidth:'100%',padding:'10px 14px',border:'1px solid #91a7aa',borderRadius:8,background:'#203f49',color:'#fff',fontSize:14,lineHeight:1.3,cursor:'pointer'}}>
        {expanded ? 'Lihat ruang / sembunyikan panel' : 'Tampilkan panel'}
      </button>
    </div>);
  },[visible,expanded,onToggle]);
  return null;
}

export default function ProductionCorridorScene() {
  const { camera, size } = useThree();
  const { isPresenting } = useXR();
  const navigate = useNavigate();
  const { width } = CORRIDOR_DIMENSIONS;
  const [completionStatus, setCompletionStatus] = useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const [visitedHotspots, setVisitedHotspots] = useState<string[]>([]);
  const [showChecklist, setShowChecklist] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const [cleanView, setCleanView] = useState(false);
  const [briefingCompleted, setBriefingCompleted] = useState(false);
  const [reflectionStarted, setReflectionStarted] = useState(false);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState<ReflectionAnswer | null>(null);
  const [blockedReason, setBlockedReason] = useState('');
  const mobileCompletionInFlight = useRef(false);
  const corridorActivity = useRef(createCorridorActivity());
  const observedPosition = useRef(new THREE.Vector3());
  const [lineClearanceAcknowledged, setLineClearanceAcknowledged] = useState(false);
  useFrame(({ camera, gl }) => {
    const view = gl.xr.isPresenting ? gl.xr.getCamera() : camera;
    view.getWorldPosition(observedPosition.current);
    corridorActivity.current.observePosition(observedPosition.current.x, observedPosition.current.z);
  });

  const visitedCount = visitedHotspots.length;
  const checklistCompleted = visitedCount >= MINIMUM_HOTSPOTS_TO_COMPLETE;
  const canFinishScene = briefingCompleted && checklistCompleted && reflectionCompleted;
  const exitCheckpointStatus: ExitCheckpointStatus = completionStatus === 'completing' ? 'saving' : completionStatus;
  const completionReason = !briefingCompleted
    ? 'Selesaikan briefing Vira.'
    : !checklistCompleted
      ? 'Buka minimal 10 hotspot fasilitas CPOB.'
      : 'Jawab reflection question.';

  useEffect(() => {
    // Spawn user at the beginning of the corridor, looking down towards Z-axis
    onSceneStarted('production_corridor');
    void ensureProductionCorridorSession();
    camera.position.set(0, 1.6, 4);
    camera.lookAt(new THREE.Vector3(0, 1.6, -10));
  }, [camera]);

  const completeStep = (step: string, label: string) => {
    recordSceneSteps('production_corridor', [step]);
    console.log(`Corridor Step ${label} completed!`);
  };

  const handleOpenHotspot = (hotspot: CorridorHotspot) => {
    if (hotspot.id === 'room_class') recordSceneSteps('production_corridor', ['identify_zones']);
    setVisitedHotspots((current) => (
      current.includes(hotspot.id) ? current : [...current, hotspot.id]
    ));

    sessionManager.trackEvent('hotspot_opened', {
      event_type: 'hotspot_opened',
      scene_slug: 'production_corridor',
      hotspot_id: hotspot.id,
      hotspot_title: hotspot.title,
      category: hotspot.category,
    });
  };

  const handleStartInspection = () => {
    setBriefingCompleted(true);
    setShowChecklist(false);
    setShowHotspots(true);
    setCleanView(false);
    sessionManager.trackEvent('vira_briefing_completed', {
      event_type: 'vira_briefing_completed',
      scene_slug: 'production_corridor',
    });
  };

  const handleReflectionAnswered = (answer: ReflectionAnswer, isCorrect: boolean) => {
    setReflectionAnswer(answer);
    sessionManager.trackEvent('reflection_answered', {
      event_type: 'reflection_answered',
      scene_slug: 'production_corridor',
      answer,
      is_correct: isCorrect,
    });

    if (!isCorrect) return;

    setReflectionCompleted(true);
    sessionManager.trackEvent('reflection_completed', {
      event_type: 'reflection_completed',
      scene_slug: 'production_corridor',
      answer,
    });
  };

  useEffect(() => {
    if (!briefingCompleted || !checklistCompleted || reflectionStarted || reflectionCompleted) {
      return;
    }

    setReflectionStarted(true);
    setCleanView(false);
    sessionManager.trackEvent('reflection_started', {
      event_type: 'reflection_started',
      scene_slug: 'production_corridor',
    });
  }, [briefingCompleted, checklistCompleted, reflectionStarted, reflectionCompleted]);

  const handleCompleteScene = async () => {
    if (completionStatus === 'completing') return;

    if (completionStatus === 'success') {
      openPosttest();
      return;
    }

    if (!canFinishScene) {
      const reason = completionReason;
      setBlockedReason(reason);
      setCompletionStatus('error');
      sessionManager.trackEvent('completion_blocked_reason', {
        event_type: 'completion_blocked_reason',
        scene_slug: 'production_corridor',
        reason,
        visited_hotspots: visitedCount,
        briefing_completed: briefingCompleted,
        reflection_completed: reflectionCompleted,
      });
      return;
    }

    const missingHotspots = CORRIDOR_HOTSPOTS
      .filter((hotspot) => !visitedHotspots.includes(hotspot.id))
      .map((hotspot) => hotspot.id);

    setCompletionStatus('completing');
    const hasSession = await ensureProductionCorridorSession();
    if (!hasSession) {
      setCompletionStatus('error');
      return;
    }
    const result = await sessionManager.completeCurrentScene({
      scene_slug: 'production_corridor',
      source: 'vrxr',
      completion_type: 'facility_hotspot_reflection',
      visited_hotspots: visitedHotspots,
      total_hotspots: CORRIDOR_HOTSPOTS.length,
      missing_hotspots: missingHotspots,
      checklist_completed: checklistCompleted,
      briefing_completed: briefingCompleted,
      reflection_completed: reflectionCompleted,
      reflection_answer: reflectionAnswer,
    });

    if (!isVerifiedCompletion(result)) {
      setCompletionStatus('error');
      return;
    }

    setCompletionStatus('success');
  };

  const handleWeighingDoor = async () => {
    if (completionStatus === 'success') {
      openPosttest();
      return;
    }
    if (canFinishScene) {
      await handleCompleteScene();
      return;
    }

    const reason = 'Complete corridor briefing, hotspots, and reflection first.';
    setBlockedReason(reason);
    setCompletionStatus('error');
    sessionManager.trackEvent('weighing_door_blocked', {
      event_type: 'weighing_door_blocked',
      scene_slug: 'production_corridor',
      reason,
      visited_hotspots: visitedCount,
      briefing_completed: briefingCompleted,
      reflection_completed: reflectionCompleted,
    });
  };

  const mobileAction = React.useMemo(() => {
    if (!briefingCompleted) {
      return {
        label: 'Selesaikan Briefing',
        description: 'Mulai inspeksi Production Corridor bersama Vira.',
        debug: `Hotspot: ${visitedCount}/${MINIMUM_HOTSPOTS_TO_COMPLETE}`,
      };
    }
    if (!checklistCompleted) {
      const nextCount = Math.min(MINIMUM_HOTSPOTS_TO_COMPLETE, visitedCount + 1);
      return {
        label: `Catat Hotspot ${nextCount}/${MINIMUM_HOTSPOTS_TO_COMPLETE}`,
        description: 'Shortcut QA mobile untuk mencatat hotspot utama tanpa raycast 3D.',
        debug: `Hotspot: ${visitedCount}/${MINIMUM_HOTSPOTS_TO_COMPLETE}`,
      };
    }
    if (!reflectionCompleted) {
      return {
        label: 'Selesaikan Reflection',
        description: 'Jawab reflection Production Corridor dengan pilihan benar.',
        debug: `Hotspot: ${visitedCount}/${MINIMUM_HOTSPOTS_TO_COMPLETE}`,
      };
    }
    if (completionStatus === 'success') {
      return {
        label: 'Buka Post-Test Production Corridor',
        description: 'Lanjutkan post-test untuk membuka Weighing.',
        debug: `Hotspot: ${visitedCount}/${MINIMUM_HOTSPOTS_TO_COMPLETE}`,
      };
    }
    return {
      label: completionStatus === 'completing' ? 'Menyimpan...' : 'Selesaikan Production Corridor',
      description: 'Selesaikan briefing, hotspot utama, dan reflection untuk membuka Post-Test Production Corridor.',
      debug: `Hotspot: ${visitedCount}/${MINIMUM_HOTSPOTS_TO_COMPLETE}`,
    };
  }, [briefingCompleted, checklistCompleted, completionStatus, reflectionCompleted, visitedCount]);

  const handleMobileAction = async () => {
    if (completionStatus === 'completing') return;

    if (!briefingCompleted) {
      handleStartInspection();
      return;
    }

    if (!checklistCompleted) {
      const nextHotspot = CORRIDOR_HOTSPOTS.find((hotspot) => !visitedHotspots.includes(hotspot.id));
      if (!nextHotspot) return;
      setVisitedHotspots((current) => (
        current.includes(nextHotspot.id) ? current : [...current, nextHotspot.id]
      ));
      sessionManager.trackEvent('hotspot_opened', {
        event_type: 'hotspot_opened',
        scene_slug: 'production_corridor',
        hotspot_id: nextHotspot.id,
        hotspot_title: nextHotspot.title,
        category: nextHotspot.category,
        hotspot_completion_source: 'mobile_overlay',
        mobile_completion_mode: 'guided_shortcut',
      });
      return;
    }

    if (!reflectionCompleted) {
      setReflectionStarted(true);
      handleReflectionAnswered('A', true);
      return;
    }

    if (completionStatus === 'success') {
      openPosttest();
      return;
    }

    if (mobileCompletionInFlight.current) return;
    mobileCompletionInFlight.current = true;
    setCompletionStatus('completing');

    try {
      const hasSession = await ensureProductionCorridorSession();
      if (!hasSession) {
        setCompletionStatus('error');
        mobileCompletionInFlight.current = false;
        return;
      }

      const missingHotspots = CORRIDOR_HOTSPOTS
        .filter((hotspot) => !visitedHotspots.includes(hotspot.id))
        .map((hotspot) => hotspot.id);

      const result = await sessionManager.completeCurrentScene({
        scene_slug: 'production_corridor',
        scene_title: 'Production Corridor',
        completion_type: 'android_mobile_completion',
        source: 'dom_mobile_completion_overlay',
        total_score: 100,
        briefing_completed: briefingCompleted,
        hotspots_visited: visitedHotspots,
        required_hotspots: MINIMUM_HOTSPOTS_TO_COMPLETE,
        total_hotspots: CORRIDOR_HOTSPOTS.length,
        missing_hotspots: missingHotspots,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        mobile_completion_mode: 'guided_shortcut',
        hotspot_completion_source: 'mobile_overlay',
      });

      if (!isVerifiedCompletion(result)) {
        setCompletionStatus('error');
        mobileCompletionInFlight.current = false;
        return;
      }

      setCompletionStatus('success');
      mobileCompletionInFlight.current = false;
    } catch (error) {
      console.error('[ProductionCorridorScene] Mobile completion failed.', error);
      setCompletionStatus('error');
      mobileCompletionInFlight.current = false;
    }
  };

  return (
    <>
      <color attach="background" args={['#f1f5f9']} />
      <MobileSceneCompletionOverlay
        visible={!cleanView && !isPresenting}
        sceneSlug="production_corridor"
        title="PRODUCTION CORRIDOR MOBILE"
        description={mobileAction.description}
        currentStepLabel={
          briefingCompleted
            ? reflectionCompleted
              ? 'Reflection selesai'
              : checklistCompleted
                ? 'Reflection diperlukan'
                : 'Hotspot inspection'
            : 'Briefing diperlukan'
        }
        primaryLabel={mobileAction.label}
        isSubmitting={completionStatus === 'completing'}
        error={completionStatus === 'error' ? (blockedReason || 'Gagal menyimpan completion. Coba lagi atau cek koneksi backend.') : undefined}
        onPrimary={handleMobileAction}
        debugInfo={mobileAction.debug}
      />
      {/* Existing local reflection asset; no sky or external city-HDR dependency indoors. */}
      <Environment files="/assets/tabletting-hero/cleanroom-reflections.hdr" />
      <CorridorPanelToggle visible={!isPresenting} expanded={!cleanView} onToggle={()=>setCleanView(value=>!value)} />
      
        {/* Stable cleanroom lighting for WebXR/mobile */}
        <ambientLight intensity={0.55} />
        <hemisphereLight intensity={0.6} color="#f4f7f3" groundColor="#8e9c9e" />
        <directionalLight position={[0, 3, -3]} intensity={0.5} color="#fffaf2" />

        {/* 3D Architecture */}
        <CorridorArchitecture onWeighingDoorSelect={handleWeighingDoor} canEnterWeighing={canFinishScene} />
        {!briefingCompleted && !cleanView && (
          <CorridorViraBriefingPanel onStartInspection={handleStartInspection} compact={!isPresenting && size.width < 600} />
        )}
        {briefingCompleted && showHotspots && !cleanView && (
          <CorridorKnowledgeHotspots
            visitedHotspots={visitedHotspots}
            onOpenHotspot={handleOpenHotspot}
            labelsEnabled={!cleanView}
          />
        )}
        {briefingCompleted && (
          <FacilityChecklistPanel
            visitedHotspots={visitedHotspots}
            isExpanded={showChecklist}
            showHotspots={showHotspots && !cleanView}
            cleanView={cleanView}
            onToggleExpanded={() => setShowChecklist((value) => !value)}
            onToggleHotspots={() => setShowHotspots((value) => !value)}
            onToggleCleanView={() => {
              setCleanView((value) => !value);
              setShowChecklist(false);
            }}
            minimumRequired={MINIMUM_HOTSPOTS_TO_COMPLETE}
          />
        )}
        {briefingCompleted && reflectionStarted && !reflectionCompleted && !cleanView && (
          <CorridorReflectionPanel onAnswered={handleReflectionAnswered} />
        )}

        {/* Dynamic Shadow for realism (Baked to prevent Quest GPU crash) */}
        <ContactShadows 
          position={[0, 0.01, 0]} 
          opacity={0.4} 
          scale={20} 
          blur={2} 
          far={4.5}
          frames={1}
          resolution={256}
        />

        {/* Removed Information Boards to clear the wall for Environmental Monitoring Set */}

        <SceneActivityButton id="corridor-line-clearance" label={lineClearanceAcknowledged ? 'Pemeriksaan dicatat' : 'Catat pemeriksaan line clearance'}
        position={[1.5, 1.25, -4.8]} rotation={[0, -Math.PI / 2, 0]}
        onSelect={() => { if (corridorActivity.current.acknowledgeLineClearance()) setLineClearanceAcknowledged(true); }} />
      {/* Teleport Points along the corridor */}
        <TeleportPoint position={[0, 0, 4]} label="From Airlock" />
        <TeleportPoint position={[0, 0, 0]} label="Corridor Overview" />
        <TeleportPoint position={[-1.05, 0, 2.4]} label="Pressure Panel" />
        <TeleportPoint position={[0, 0, -1.0]} label="HVAC / Ceiling" />
        <TeleportPoint position={[0, 0, -4.8]} label="Weighing Door" />
        
        {/* Junction Teleport Points */}
        <TeleportPoint position={[0, 0, -16.75]} label="Corridor Junction" />
        <TeleportPoint position={[-3, 0, -16.75]} label="Material Flow View" />
        <TeleportPoint position={[3, 0, -16.75]} label="QC / Packaging View Only" />

        {/* Emergency Interaction */}
        <Interactive onSelect={() => completeStep('find_emergency_exit', 'Emergency Exit')}>
          <group position={[width / 2 - 0.1, 1.2, -13]} rotation={[0, -Math.PI / 2, 0]} onClick={() => completeStep('find_emergency_exit', 'Emergency Exit')}>
            <mesh>
              <boxGeometry args={[0.5, 0.8, 0.05]} />
              <meshStandardMaterial color={CORRIDOR_COLORS.warning} />
            </mesh>
            <Text position={[0, 0.2, 0.03]} fontSize={0.05} color="white" fontWeight="bold">EMERGENCY</Text>
            <Text position={[0, -0.1, 0.03]} fontSize={0.04} color="white" maxWidth={0.4} textAlign="center">Identify Exit Point</Text>
          </group>
        </Interactive>

        {/* Junction Tooltip Panel */}
        <group position={[0, 1.8, -14.8]}>
          <mesh>
            <boxGeometry args={[3, 0.4, 0.05]} />
            <meshStandardMaterial color="#1e293b" transparent opacity={0.8} />
          </mesh>
          <Text position={[0, 0.08, 0.03]} fontSize={0.08} color="#38bdf8" fontWeight="bold">
            PILIH JALUR SESUAI ALUR
          </Text>
          <Text position={[0, -0.08, 0.03]} fontSize={0.05} color="#cbd5e1" maxWidth={2.8} textAlign="center">
            Patuhi alur personel & material CPOB untuk mencegah kontaminasi silang.
          </Text>
        </group>

        {!cleanView && (
          <StandardExitCheckpointPanel
            title="EXIT CHECKPOINT"
            statusText={canFinishScene ? 'Siap menyelesaikan Production Corridor' : 'Belum lengkap'}
            reasonText={blockedReason || completionReason}
            canFinish={canFinishScene}
            completionStatus={exitCheckpointStatus}
            onFinish={handleCompleteScene}
            buttonLabels={{
              ready: 'FINISH',
              disabled: 'BELUM LENGKAP',
              saving: 'MENYIMPAN...',
              success: 'SELESAI',
              error: 'COBA LAGI',
            }}
            position={[1.68, 1.08, -12.5]}
            rotation={[0, -Math.PI / 2, 0]}
            variant="compact"
            width={0.92}
            height={0.36}
            fontSize={0.026}
            enableGaze
          />
        )}

        {/* EXIT Interaction back to PAL/Airlock */}
        <Interactive onSelect={() => navigate('/scene/airlock')}>
          <group position={[0, 0.5, 4.5]} onClick={() => navigate('/scene/airlock')}>
            <mesh>
              <boxGeometry args={[1.5, 0.3, 0.05]} />
              <meshStandardMaterial color={CORRIDOR_COLORS.warning} transparent opacity={0.7} />
            </mesh>
            <Text position={[0, 0, 0.03]} fontSize={0.06} color="white" fontWeight="bold">RETURN TO AIRLOCK</Text>
          </group>
        </Interactive>
    </>
  );
}
