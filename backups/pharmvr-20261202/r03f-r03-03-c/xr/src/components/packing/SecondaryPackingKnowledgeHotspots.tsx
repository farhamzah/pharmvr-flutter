import React from 'react';
import KnowledgeHotspot from '../hotspot/KnowledgeHotspot';

import { SECONDARY_PACKING_HOTSPOTS, type SecondaryPackingHotspot } from '../../data/secondaryPackingHotspots';
export { SECONDARY_PACKING_HOTSPOTS, type SecondaryPackingHotspot } from '../../data/secondaryPackingHotspots';

const CATEGORY_COLORS: Record<SecondaryPackingHotspot['category'], string> = {
  material: '#fcd34d',
  machine: '#93c5fd',
  process: '#67e8f9',
  quality: '#86efac',
  documentation: '#fbbf24',
  safety: '#fca5a5',
};

type SecondaryPackingKnowledgeHotspotsProps = {
  visible?: boolean;
  labelsEnabled?: boolean;
  onHotspotOpen: (hotspot: SecondaryPackingHotspot) => void;
};

export const SecondaryPackingKnowledgeHotspots: React.FC<SecondaryPackingKnowledgeHotspotsProps> = ({
  visible = true,
  labelsEnabled = true,
  onHotspotOpen,
}) => {
  if (!visible) return null;

  return (
    <group>
      {SECONDARY_PACKING_HOTSPOTS.map((hotspot) => (
        <KnowledgeHotspot
          key={hotspot.id}
          id={`secondary_packing_${hotspot.id}`}
          sceneId="secondary_packing"
          position={hotspot.position}
          title={hotspot.markerLabel ?? hotspot.title}
          shortDescription={hotspot.shortDescription}
          description={hotspot.shortDescription}
          cpobRelevance={hotspot.cpobRelevance}
          riskIfIgnored={hotspot.riskIfIgnored}
          category={hotspot.category}
          color={CATEGORY_COLORS[hotspot.category]}
          labelsEnabled={labelsEnabled}
          scale={(hotspot.scale ?? 0.32) * 0.76}
          onOpen={() => onHotspotOpen(hotspot)}
        />
      ))}
    </group>
  );
};

export default SecondaryPackingKnowledgeHotspots;
