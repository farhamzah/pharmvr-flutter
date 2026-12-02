import React from 'react';
import KnowledgeHotspot from '../hotspot/KnowledgeHotspot';
import { warehouseHotspotDefinitions } from '../../data/sceneLayouts/warehouseLayout';

export type WarehouseHotspotId = typeof warehouseHotspotDefinitions[number]['id'];

const warehouseSpecificEventByHotspot: Partial<Record<WarehouseHotspotId, string>> = {
  'warehouse-receiving-dock': 'warehouse.receiving_checked',
  'warehouse-quarantine-zone': 'warehouse.quarantine_inspected',
  'warehouse-released-zone': 'warehouse.qa_release_checked',
  'warehouse-hold-reject-zone': 'warehouse.quarantine_inspected',
  'warehouse-temp-rh-monitor': 'warehouse.storage_condition_checked',
  'warehouse-fefo-fifo-board': 'warehouse.fefo_checked',
  'warehouse-stock-card': 'warehouse.stock_card_checked',
  'warehouse-dispatch-staging': 'warehouse.dispatch_checked',
  'warehouse-bmr-release-desk': 'warehouse.qa_release_checked',
};

export function WarehouseKnowledgeHotspots({
  onInspect,
}: {
  onInspect?: (hotspotId: WarehouseHotspotId, eventType?: string) => void;
}) {
  return (
    <>
      {warehouseHotspotDefinitions.map((hotspot) => (
        <KnowledgeHotspot
          key={hotspot.id}
          id={hotspot.id}
          sceneId="warehouse"
          position={hotspot.position}
          title={hotspot.title}
          shortDescription={hotspot.shortDescription}
          description={hotspot.description}
          cpobRelevance={hotspot.cpobRelevance}
          riskIfIgnored={hotspot.riskIfIgnored}
          category={hotspot.category}
          onOpen={() => onInspect?.(hotspot.id, warehouseSpecificEventByHotspot[hotspot.id])}
        />
      ))}
    </>
  );
}

export default WarehouseKnowledgeHotspots;
