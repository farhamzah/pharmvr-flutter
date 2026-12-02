import { isVerifiedCompletion } from '../services/sceneEvidence';
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { ContactShadows, Environment, PerspectiveCamera } from '@react-three/drei';

import TeleportPoint from '../components/navigation/TeleportPoint';
import { RawMaterialWarehouseArchitecture } from '../components/rawMaterialWarehouse/architecture/RawMaterialWarehouseArchitecture';
import RawMaterialWarehouseKnowledgeHotspots, {
  type RawMaterialWarehouseHotspotId,
} from '../components/rawMaterialWarehouse/RawMaterialWarehouseKnowledgeHotspots';
import { RawMaterialWarehouseProps } from '../components/rawMaterialWarehouse/props/RawMaterialWarehouseProps';
import RawMaterialWarehousePanels, {
  type RawMaterialWarehouseState,
} from '../components/rawMaterialWarehouse/ui/RawMaterialWarehousePanels';
import {
  rawMaterialWarehouseChecklistItems,
  rawMaterialWarehouseHotspotDefinitions,
  rawMaterialWarehouseSpawnPosition,
  rawMaterialWarehouseTeleportPoints,
} from '../data/sceneLayouts/rawMaterialWarehouseLayout';
import { sessionManager } from '../services/SessionManager';

const sceneSlug = 'raw_material_warehouse';

const checklistStepByItemId: Partial<Record<string, string>> = {
  'reject-hold': 'raw-material-reject-hold',
  fefo: 'raw-material-fefo',
  'stock-card': 'raw-material-stock-card',
  'temp-rh': 'raw-material-temp-rh',
};

const specificEventByChecklistItem: Partial<Record<string, string>> = {
  receiving: 'raw_material_warehouse.receiving_checked',
  quarantine: 'raw_material_warehouse.quarantine_checked',
  'qc-sampling': 'raw_material_warehouse.qc_sampling_checked',
  released: 'raw_material_warehouse.release_checked',
  'reject-hold': 'raw_material_warehouse.reject_hold_checked',
  fefo: 'raw_material_warehouse.fefo_checked',
  'stock-card': 'raw_material_warehouse.stock_card_checked',
  'temp-rh': 'raw_material_warehouse.temp_rh_checked',
  transfer: 'raw_material_warehouse.transfer_to_weighing_checked',
};

async function ensureRawMaterialWarehouseSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === sceneSlug) return true;
  return sessionManager.startSession(sceneSlug);
}

export default function RawMaterialWarehouseScene() {
  const [warehouseState, setWarehouseState] = useState<RawMaterialWarehouseState>('RECEIVING');
  const [inspectedHotspots, setInspectedHotspots] = useState<Set<string>>(new Set());
  const [checklistDone, setChecklistDone] = useState<Set<string>>(new Set());
  const [reviewOpen, setReviewOpen] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Set<string>>(new Set());
  const [completionStatus, setCompletionStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const started = await ensureRawMaterialWarehouseSession();
      if (!started || cancelled) return;
      await sessionManager.trackEvent('scene_loaded', {
        event_type: 'scene_loaded',
        scene_slug: sceneSlug,
        scene_title: 'Raw Material Warehouse / Gudang Bahan Baku',
        source: 'vrxr',
      });
      await sessionManager.trackEvent('raw_material_warehouse.state_changed', {
        event_type: 'raw_material_warehouse.state_changed',
        scene_slug: sceneSlug,
        state: 'RECEIVING',
      });
    };

    init();

    return () => {
      cancelled = true;
    };
  }, []);

  const reviewComplete = selectedAnswers.size >= 3;
  const checklistComplete = checklistDone.size >= rawMaterialWarehouseChecklistItems.length;
  const completionReady = checklistComplete && reviewComplete && warehouseState === 'TRANSFER_READY';

  const updateWarehouseState = async (nextState: RawMaterialWarehouseState, action: string) => {
    setWarehouseState(nextState);
    await sessionManager.trackEvent('raw_material_warehouse.state_changed', {
      event_type: 'raw_material_warehouse.state_changed',
      scene_slug: sceneSlug,
      action,
      state: nextState,
    });
  };

  const handleBriefing = async () => {
    await ensureRawMaterialWarehouseSession();
    await sessionManager.trackEvent('briefing_viewed', {
      event_type: 'briefing_viewed',
      scene_slug: sceneSlug,
      flow: 'Raw Material Warehouse before Weighing / Dispensing',
    });
    await sessionManager.trackStepComplete('raw-material-briefing', 8, 0);
    setCompletionStatus('Briefing viewed. Inspect receiving, quarantine, QC sampling, release, FEFO, and transfer controls.');
  };

  const handleHotspotInspect = async (hotspotId: RawMaterialWarehouseHotspotId, eventType?: string) => {
    await ensureRawMaterialWarehouseSession();
    const nextCount = inspectedHotspots.size + (inspectedHotspots.has(hotspotId) ? 0 : 1);
    setInspectedHotspots((current) => new Set(current).add(hotspotId));
    await sessionManager.trackEvent('hotspot_inspected', {
      event_type: 'hotspot_inspected',
      scene_slug: sceneSlug,
      hotspot_id: hotspotId,
      inspected_hotspot_count: nextCount,
    });
    if (eventType) {
      await sessionManager.trackEvent(eventType, {
        event_type: eventType,
        scene_slug: sceneSlug,
        hotspot_id: hotspotId,
      });
    }
  };

  const handleChecklist = async (itemId: string) => {
    await ensureRawMaterialWarehouseSession();
    const wasDone = checklistDone.has(itemId);
    setChecklistDone((current) => {
      const next = new Set(current);
      next.add(itemId);
      return next;
    });
    if (wasDone) return;

    await sessionManager.trackEvent('checklist_item_completed', {
      event_type: 'checklist_item_completed',
      scene_slug: sceneSlug,
      checklist_item_id: itemId,
    });
    const specificEvent = specificEventByChecklistItem[itemId];
    if (specificEvent) {
      await sessionManager.trackEvent(specificEvent, {
        event_type: specificEvent,
        scene_slug: sceneSlug,
        checklist_item_id: itemId,
        source: 'checklist',
      });
    }
    const stepId = checklistStepByItemId[itemId];
    if (stepId) {
      await sessionManager.trackStepComplete(stepId, 4, 0);
    }
  };

  const handleProcessAction = async (action: string) => {
    await ensureRawMaterialWarehouseSession();
    await sessionManager.trackEvent('raw_material_warehouse.process_action', {
      event_type: 'raw_material_warehouse.process_action',
      scene_slug: sceneSlug,
      action,
      state_before: warehouseState,
    });

    if (action === 'receive_material') {
      await updateWarehouseState('QUARANTINE', action);
      await sessionManager.trackStepComplete('raw-material-receiving', 8, 0);
      setCompletionStatus('RM-001 received and moved to quarantine status.');
      return;
    }

    if (action === 'verify_quarantine') {
      await updateWarehouseState('QUARANTINE', action);
      await sessionManager.trackStepComplete('raw-material-quarantine', 8, 0);
      setCompletionStatus('Quarantine segregation verified. Material cannot be used yet.');
      return;
    }

    if (action === 'qc_sampling') {
      await updateWarehouseState('QC_SAMPLED', action);
      await sessionManager.trackStepComplete('raw-material-qc-sampling', 8, 0);
      setCompletionStatus('QC sample taken and status label checked.');
      return;
    }

    if (action === 'release_material') {
      await updateWarehouseState('RELEASED', action);
      await sessionManager.trackStepComplete('raw-material-release', 8, 0);
      setCompletionStatus('RM-001 released and ready for dispensing transfer after FEFO/stock card checks.');
      return;
    }

    if (action === 'check_reject_hold') {
      await sessionManager.trackStepComplete('raw-material-reject-hold');
      await sessionManager.trackEvent('raw_material_warehouse.reject_hold_checked', {
        event_type: 'raw_material_warehouse.reject_hold_checked',
        scene_slug: sceneSlug,
        source: 'process_action',
      });
      setCompletionStatus('Rejected and hold materials are physically segregated in DO NOT USE zone.');
      return;
    }

    if (action === 'transfer_to_weighing') {
      await sessionManager.trackEvent('raw_material_warehouse.fefo_checked', {
        event_type: 'raw_material_warehouse.fefo_checked',
        scene_slug: sceneSlug,
        source: 'process_action',
      });
      await sessionManager.trackEvent('raw_material_warehouse.stock_card_checked', {
        event_type: 'raw_material_warehouse.stock_card_checked',
        scene_slug: sceneSlug,
        source: 'process_action',
      });
      await sessionManager.trackEvent('raw_material_warehouse.transfer_to_weighing_checked', {
        event_type: 'raw_material_warehouse.transfer_to_weighing_checked',
        scene_slug: sceneSlug,
        source: 'process_action',
      });
      await updateWarehouseState('TRANSFER_READY', action);
      await sessionManager.trackStepComplete('raw-material-transfer-weighing', 8, 0);
      setCompletionStatus('Released raw material is ready for weighing/dispensing transfer.');
    }
  };

  const handleOpenReview = async () => {
    await ensureRawMaterialWarehouseSession();
    setReviewOpen(true);
    await sessionManager.trackEvent('mini_review_opened', {
      event_type: 'mini_review_opened',
      scene_slug: sceneSlug,
    });
  };

  const handleAnswerReview = async (questionId: string, answerId: string) => {
    await ensureRawMaterialWarehouseSession();
    const correctByQuestion: Record<string, string> = {
      quarantine_use: 'no_use',
      stock_card: 'stock_card',
      reject_hold: 'prevent_use',
      transfer_verify: 'transfer_controls',
    };
    const correct = correctByQuestion[questionId] === answerId;
    setSelectedAnswers((current) => new Set(current).add(questionId));
    await sessionManager.trackEvent('mini_review_answered', {
      event_type: 'mini_review_answered',
      scene_slug: sceneSlug,
      question_id: questionId,
      answer_id: answerId,
      correct,
    });
    if (!correct) {
      await sessionManager.trackEvent('raw_material_warehouse.mini_review_incorrect', {
        event_type: 'raw_material_warehouse.mini_review_incorrect',
        scene_slug: sceneSlug,
        question_id: questionId,
        answer_id: answerId,
      });
      await sessionManager.trackMistake('raw_material_warehouse_mini_review_incorrect', undefined, 5);
    }
    // Mini-review is telemetry; it is not a configured completion-rule step.
  };

  const handleComplete = async () => {
    await ensureRawMaterialWarehouseSession();
    if (!completionReady) {
      setCompletionStatus('Complete checklist, mini-review, and transfer readiness before scene completion.');
      return;
    }

    const visitedHotspots = Array.from(inspectedHotspots);
    await sessionManager.trackEvent('scene_completed', {
      event_type: 'scene_completed',
      scene_slug: sceneSlug,
      source: 'vrxr',
      warehouse_state: warehouseState,
      visited_hotspots: visitedHotspots,
      visited_hotspot_count: visitedHotspots.length,
      checklist_completed: Array.from(checklistDone),
      completion_type: 'raw_material_warehouse_mvp',
    });
    const result = await sessionManager.completeCurrentScene({
      scene_slug: sceneSlug,
      scene_title: 'Raw Material Warehouse / Gudang Bahan Baku',
      completion_type: 'raw_material_warehouse_mvp',
      material_code: 'RM-001',
      receiving_checked: checklistDone.has('receiving'),
      quarantine_checked: checklistDone.has('quarantine'),
      qc_sampling_checked: checklistDone.has('qc-sampling'),
      release_checked: checklistDone.has('released'),
      reject_hold_checked: checklistDone.has('reject-hold'),
      fefo_checked: checklistDone.has('fefo'),
      stock_card_checked: checklistDone.has('stock-card'),
      temp_rh_checked: checklistDone.has('temp-rh'),
      transfer_to_weighing_ready: warehouseState === 'TRANSFER_READY',
      visited_hotspots: visitedHotspots,
      visited_hotspot_count: visitedHotspots.length,
      total_hotspots: rawMaterialWarehouseHotspotDefinitions.length,
      checklist_completed: Array.from(checklistDone),
      reflection_completed: true,
      total_score: 100,
    });
    if (!isVerifiedCompletion(result)) { setCompletionStatus('Backend belum memverifikasi completion. Periksa aktivitas wajib dan coba lagi.'); return; }
    setWarehouseState('COMPLETED');
    setCompletionStatus('Raw material warehouse completed. RM-001 transfer readiness evidence saved.');
  };

  const teleportPoints = useMemo(() => rawMaterialWarehouseTeleportPoints, []);

  return (
    <>
      <color attach="background" args={['#edf4fb']} />
      <PerspectiveCamera makeDefault position={rawMaterialWarehouseSpawnPosition} fov={68} />
      <Environment files="/assets/tabletting-hero/cleanroom-reflections.hdr" />
      <ambientLight intensity={0.55} />
      <hemisphereLight intensity={0.65} color="#fffaf1" groundColor="#82908f" />
      <directionalLight position={[6, 8, 4]} intensity={0.4} />

      <Suspense fallback={null}>
        <RawMaterialWarehouseArchitecture />
        <RawMaterialWarehouseProps />
        <RawMaterialWarehouseKnowledgeHotspots onInspect={handleHotspotInspect} />
        <RawMaterialWarehousePanels
          warehouseState={warehouseState}
          checklistDone={checklistDone}
          inspectedCount={inspectedHotspots.size}
          reviewOpen={reviewOpen}
          selectedAnswers={selectedAnswers}
          completionStatus={completionStatus}
          onBriefing={handleBriefing}
          onChecklist={handleChecklist}
          onProcessAction={handleProcessAction}
          onOpenReview={handleOpenReview}
          onAnswerReview={handleAnswerReview}
          onComplete={handleComplete}
        />
        {teleportPoints.map((point) => (
          <TeleportPoint key={point.id} id={`raw-material-warehouse-${point.id}`} position={point.position} label={point.label} size={0.38} />
        ))}
        <ContactShadows position={[0, 0.01, 0]} opacity={0.25} scale={24} blur={2.5} far={6} />
      </Suspense>
    </>
  );
}
