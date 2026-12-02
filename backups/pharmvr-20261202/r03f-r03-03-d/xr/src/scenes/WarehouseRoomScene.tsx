import { isVerifiedCompletion } from '../services/sceneEvidence';
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { ContactShadows, Environment, PerspectiveCamera } from '@react-three/drei';

import TeleportPoint from '../components/navigation/TeleportPoint';
import { WarehouseFinishedGoodsArchitecture } from '../components/warehouse/architecture/WarehouseArchitecture';
import WarehouseKnowledgeHotspots, { type WarehouseHotspotId } from '../components/warehouse/WarehouseKnowledgeHotspots';
import { WarehouseFinishedGoodsProps } from '../components/warehouse/props/WarehouseProps';
import WarehousePanels, { type WarehouseState } from '../components/warehouse/ui/WarehousePanels';
import { sessionManager } from '../services/SessionManager';
import {
  warehouseChecklistItems,
  warehouseHotspotDefinitions,
  warehouseSpawnPosition,
  warehouseTeleportPoints,
} from '../data/sceneLayouts/warehouseLayout';

const sceneSlug = 'warehouse';

const warehouseChecklistStepByItemId: Partial<Record<string, string>> = {
  'line-clearance': 'warehouse-checklist-line-clearance',
  'batch-identity': 'warehouse-checklist-batch-identity',
  'status-label': 'warehouse-checklist-status-label',
  'storage-condition': 'warehouse-checklist-storage-condition',
  fefo: 'warehouse-checklist-fefo',
  dispatch: 'warehouse-checklist-dispatch',
};

const warehouseSpecificEventByChecklistItem: Partial<Record<string, string>> = {
  'status-label': 'warehouse.qa_release_checked',
  'storage-condition': 'warehouse.storage_condition_checked',
  'stock-card': 'warehouse.stock_card_checked',
  fefo: 'warehouse.fefo_checked',
  dispatch: 'warehouse.dispatch_checked',
  'reject-hold': 'warehouse.quarantine_inspected',
};

async function ensureWarehouseSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === sceneSlug) return true;
  return sessionManager.startSession(sceneSlug);
}

export default function WarehouseRoomScene() {
  const [warehouseState, setWarehouseState] = useState<WarehouseState>('RECEIVING');
  const [inspectedHotspots, setInspectedHotspots] = useState<Set<string>>(new Set());
  const [checklistDone, setChecklistDone] = useState<Set<string>>(new Set());
  const [reviewOpen, setReviewOpen] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [completionStatus, setCompletionStatus] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const started = await ensureWarehouseSession();
      if (!started || cancelled) return;
      await sessionManager.trackEvent('scene_loaded', {
        event_type: 'scene_loaded',
        scene_slug: sceneSlug,
        scene_title: 'Finished Goods Staging / Transfer Produk Jadi',
        source: 'vrxr',
      });
      await sessionManager.trackEvent('warehouse.state_changed', {
        event_type: 'warehouse.state_changed',
        scene_slug: sceneSlug,
        state: 'RECEIVING',
      });
    };

    init();

    return () => {
      cancelled = true;
    };
  }, []);

  const allChecklistComplete = checklistDone.size >= warehouseChecklistItems.length;
  const completionReady = allChecklistComplete && selectedAnswer === 'status_segregation' && warehouseState === 'DISPATCH_READY';

  const updateWarehouseState = async (nextState: WarehouseState, action: string) => {
    setWarehouseState(nextState);
    await sessionManager.trackEvent('warehouse.state_changed', {
      event_type: 'warehouse.state_changed',
      scene_slug: sceneSlug,
      action,
      state: nextState,
    });
  };

  const triggerWarning = async (warningId: string, message: string) => {
    setWarehouseState('WARNING');
    setWarningMessage(message);
    await sessionManager.trackMistake(warningId, 'warehouse-process', 5);
    await sessionManager.trackEvent('warehouse.warning_triggered', {
      event_type: 'warehouse.warning_triggered',
      scene_slug: sceneSlug,
      warning_id: warningId,
      message,
    });
  };

  const handleBriefing = async () => {
    await ensureWarehouseSession();
    await sessionManager.trackEvent('briefing_viewed', {
      event_type: 'briefing_viewed',
      scene_slug: sceneSlug,
      flow: 'Secondary Packing to Finished Goods Staging',
    });
    await sessionManager.trackStepComplete('warehouse-briefing', 10, 0);
    setCompletionStatus('Briefing viewed. Inspect receiving, status segregation, FEFO, and dispatch.');
  };

  const handleHotspotInspect = async (hotspotId: WarehouseHotspotId, eventType?: string) => {
    await ensureWarehouseSession();
    setInspectedHotspots((current) => new Set(current).add(hotspotId));
    await sessionManager.trackEvent('hotspot_inspected', {
      event_type: 'hotspot_inspected',
      scene_slug: sceneSlug,
      hotspot_id: hotspotId,
      inspected_hotspot_count: inspectedHotspots.size + (inspectedHotspots.has(hotspotId) ? 0 : 1),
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
    await ensureWarehouseSession();
    const wasDone = checklistDone.has(itemId);
    setChecklistDone((current) => {
      const next = new Set(current);
      next.add(itemId);
      return next;
    });
    if (!wasDone) {
      await sessionManager.trackEvent('checklist_item_completed', {
        event_type: 'checklist_item_completed',
        scene_slug: sceneSlug,
        checklist_item_id: itemId,
      });
      const specificEvent = warehouseSpecificEventByChecklistItem[itemId];
      if (specificEvent) {
        await sessionManager.trackEvent(specificEvent, {
          event_type: specificEvent,
          scene_slug: sceneSlug,
          checklist_item_id: itemId,
          source: 'checklist',
        });
      }

      const stepId = warehouseChecklistStepByItemId[itemId];
      if (stepId) {
        await sessionManager.trackStepComplete(stepId, 8, 0);
      }
    }
  };

  const handleProcessAction = async (action: string) => {
    await ensureWarehouseSession();
    await sessionManager.trackEvent('warehouse.process_action', {
      event_type: 'warehouse.process_action',
      scene_slug: sceneSlug,
      action,
      state_before: warehouseState,
    });

    if (action === 'receive_finished_goods') {
      await updateWarehouseState('QUARANTINE', action);
      await sessionManager.trackStepComplete('warehouse-receiving', 12, 0);
      setCompletionStatus('Finished goods received and moved to quarantine status.');
      return;
    }

    if (action === 'assign_quarantine') {
      await updateWarehouseState('QUARANTINE', action);
      await sessionManager.trackStepComplete('warehouse-quarantine', 12, 0);
      setCompletionStatus('Quarantine zone confirmed.');
      return;
    }

    if (action === 'qa_release') {
      if (!checklistDone.has('batch-identity') || !checklistDone.has('status-label')) {
        await triggerWarning('release_before_identity_status_check', 'Verify batch identity and status label before QA release.');
        return;
      }
      await updateWarehouseState('RELEASED', action);
      await sessionManager.trackStepComplete('warehouse-release', 12, 0);
      setWarningMessage(null);
      setCompletionStatus('QA released stock can move to released finished goods storage.');
      return;
    }

    if (action === 'prepare_dispatch') {
      if (warehouseState !== 'RELEASED' || !checklistDone.has('fefo') || !checklistDone.has('stock-card')) {
        await triggerWarning('dispatch_before_release_stock_card_or_fefo', 'Dispatch requires QA release, stock card, and FEFO/FIFO confirmation.');
        return;
      }
      await sessionManager.trackEvent('warehouse.fefo_checked', {
        event_type: 'warehouse.fefo_checked',
        scene_slug: sceneSlug,
        action,
        source: 'process_action',
      });
      await sessionManager.trackEvent('warehouse.stock_card_checked', {
        event_type: 'warehouse.stock_card_checked',
        scene_slug: sceneSlug,
        action,
        source: 'process_action',
      });
      await sessionManager.trackEvent('warehouse.dispatch_checked', {
        event_type: 'warehouse.dispatch_checked',
        scene_slug: sceneSlug,
        action,
        source: 'process_action',
      });
      await updateWarehouseState('DISPATCH_READY', action);
      await sessionManager.trackStepComplete('warehouse-dispatch', 12, 0);
      setWarningMessage(null);
      setCompletionStatus('Dispatch staging ready for released finished goods.');
    }
  };

  const handleOpenReview = async () => {
    await ensureWarehouseSession();
    setReviewOpen(true);
    await sessionManager.trackEvent('mini_review_opened', {
      event_type: 'mini_review_opened',
      scene_slug: sceneSlug,
    });
  };

  const handleAnswerReview = async (answerId: string) => {
    await ensureWarehouseSession();
    setSelectedAnswer(answerId);
    const correct = answerId === 'status_segregation';
    await sessionManager.trackEvent('mini_review_answered', {
      event_type: 'mini_review_answered',
      scene_slug: sceneSlug,
      answer_id: answerId,
      correct,
    });
    if (!correct) {
      await sessionManager.trackEvent('warehouse.mini_review_incorrect', {
        event_type: 'warehouse.mini_review_incorrect',
        scene_slug: sceneSlug,
        answer_id: answerId,
      });
      await sessionManager.trackMistake('warehouse_mini_review_incorrect', 'warehouse-mini-review', 5);
    }
    await sessionManager.trackStepComplete('warehouse-mini-review', correct ? 14 : 8, correct ? 0 : 1);
  };

  const handleComplete = async () => {
    await ensureWarehouseSession();
    if (!completionReady) {
      await triggerWarning('completion_before_dispatch_ready', 'Complete checklist, mini-review, and dispatch readiness before scene completion.');
      return;
    }

    setCompletionStatus('Saving finished goods staging completion...');
    const visitedHotspots = Array.from(inspectedHotspots);
    await sessionManager.trackEvent('scene_completed', {
      event_type: 'scene_completed',
      scene_slug: sceneSlug,
      source: 'vrxr',
      warehouse_state: warehouseState,
      visited_hotspots: visitedHotspots,
      visited_hotspot_count: visitedHotspots.length,
      checklist_completed: Array.from(checklistDone),
      completion_type: 'warehouse_finished_goods_transfer',
    });
    const result = await sessionManager.completeCurrentScene({
      scene_slug: sceneSlug,
      scene_title: 'Finished Goods Staging / Transfer Produk Jadi',
      completion_type: 'warehouse_finished_goods_transfer',
      warehouse_state: warehouseState,
      briefing_completed: true,
      transfer_from_secondary_packing: true,
      quarantine_checked: true,
      qa_release_checked: true,
      fefo_fifo_checked: checklistDone.has('fefo'),
      stock_card_updated: checklistDone.has('stock-card'),
      reject_hold_segregation_checked: checklistDone.has('reject-hold'),
      dispatch_ready: warehouseState === 'DISPATCH_READY',
      visited_hotspots: visitedHotspots,
      visited_hotspot_count: visitedHotspots.length,
      total_hotspots: warehouseHotspotDefinitions.length,
      checklist_completed: Array.from(checklistDone),
      reflection_completed: selectedAnswer !== null,
      reflection_answer: selectedAnswer,
      total_score: 100,
    });

    if (!isVerifiedCompletion(result)) {
      setCompletionStatus('Failed to save completion. Try again.');
      return;
    }
    setWarehouseState('COMPLETED');
    setCompletionStatus('Finished goods staging completed. Transfer evidence saved.');
  };

  const subtleTeleportPoints = useMemo(() => warehouseTeleportPoints, []);

  return (
    <>
      <color attach="background" args={['#edf4fb']} />
      <PerspectiveCamera makeDefault position={warehouseSpawnPosition} fov={60} />
      <Environment preset="city" />
      <ambientLight intensity={0.68} />
      <hemisphereLight intensity={0.5} color="#ffffff" groundColor="#94a3b8" />
      <directionalLight position={[6, 8, 4]} intensity={0.75} castShadow />

      <Suspense fallback={null}>
        <WarehouseFinishedGoodsArchitecture />
        <WarehouseFinishedGoodsProps />
        <WarehouseKnowledgeHotspots onInspect={handleHotspotInspect} />
        <WarehousePanels
          warehouseState={warehouseState}
          checklistDone={checklistDone}
          inspectedCount={inspectedHotspots.size}
          reviewOpen={reviewOpen}
          selectedAnswer={selectedAnswer}
          completionStatus={warningMessage ?? completionStatus}
          onBriefing={handleBriefing}
          onChecklist={handleChecklist}
          onProcessAction={handleProcessAction}
          onOpenReview={handleOpenReview}
          onAnswerReview={handleAnswerReview}
          onComplete={handleComplete}
        />
        {subtleTeleportPoints.map((point) => (
          <TeleportPoint key={point.id} id={`warehouse-${point.id}`} position={point.position} label={point.label} size={0.38} />
        ))}
        <ContactShadows position={[0, 0.01, 0]} opacity={0.25} scale={24} blur={2.5} far={6} />
      </Suspense>
    </>
  );
}
