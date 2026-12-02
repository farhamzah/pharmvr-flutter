import React from 'react';
import { Html } from '@react-three/drei';
import KnowledgeHotspot from '../hotspot/KnowledgeHotspot';
import { rawMaterialWarehouseHotspotDefinitions } from '../../data/sceneLayouts/rawMaterialWarehouseLayout';

export type RawMaterialWarehouseHotspotId = typeof rawMaterialWarehouseHotspotDefinitions[number]['id'];

const rawMaterialEventByHotspot: Partial<Record<RawMaterialWarehouseHotspotId, string>> = {
  rm_receiving_area: 'raw_material_warehouse.receiving_checked',
  rm_quarantine_zone: 'raw_material_warehouse.quarantine_checked',
  rm_qc_sampling_area: 'raw_material_warehouse.qc_sampling_checked',
  rm_released_zone: 'raw_material_warehouse.release_checked',
  rm_reject_hold_zone: 'raw_material_warehouse.reject_hold_checked',
  rm_fefo_board: 'raw_material_warehouse.fefo_checked',
  rm_stock_card: 'raw_material_warehouse.stock_card_checked',
  rm_temp_rh_monitor: 'raw_material_warehouse.temp_rh_checked',
  rm_transfer_to_weighing: 'raw_material_warehouse.transfer_to_weighing_checked',
};

const inspectButtonStyle: React.CSSProperties = {
  width: 34,
  height: 34,
  borderRadius: 999,
  border: '1px solid rgba(14, 116, 144, 0.55)',
  background: 'rgba(240, 249, 255, 0.92)',
  color: '#075985',
  fontSize: 13,
  fontWeight: 800,
  lineHeight: '32px',
  textAlign: 'center',
  cursor: 'pointer',
  boxShadow: '0 6px 18px rgba(15, 23, 42, 0.16)',
  pointerEvents: 'auto',
  userSelect: 'none',
};

export function RawMaterialWarehouseKnowledgeHotspots({
  onInspect,
}: {
  onInspect?: (hotspotId: RawMaterialWarehouseHotspotId, eventType?: string) => void;
}) {
  return (
    <>
      {rawMaterialWarehouseHotspotDefinitions.map((hotspot) => (
        <group key={hotspot.id} position={hotspot.position}>
          <KnowledgeHotspot
            id={hotspot.id}
            sceneId="raw_material_warehouse"
            position={[0, 0, 0]}
            title={hotspot.title}
            shortDescription={hotspot.shortDescription}
            description={hotspot.description}
            cpobRelevance={hotspot.cpobRelevance}
            riskIfIgnored={hotspot.riskIfIgnored}
            category={hotspot.category}
            hitAreaSize={1.15}
            scale={0.42}
            onOpen={() => onInspect?.(hotspot.id, rawMaterialEventByHotspot[hotspot.id])}
          />
          <Html
            position={[0, 0.34, 0]}
            center
            distanceFactor={9}
            occlude={false}
            zIndexRange={[12, 0]}
          >
            <button
              type="button"
              data-testid={`raw-material-hotspot-${hotspot.id}`}
              aria-label={`Inspect ${hotspot.title}`}
              title={hotspot.title}
              style={inspectButtonStyle}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onInspect?.(hotspot.id, rawMaterialEventByHotspot[hotspot.id]);
              }}
            >
              i
            </button>
          </Html>
        </group>
      ))}
    </>
  );
}

export default RawMaterialWarehouseKnowledgeHotspots;
