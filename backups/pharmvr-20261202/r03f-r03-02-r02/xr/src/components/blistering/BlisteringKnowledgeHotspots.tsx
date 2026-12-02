import React from 'react';
import KnowledgeHotspot from '../hotspot/KnowledgeHotspot';

import { BLISTERING_HOTSPOTS, type BlisteringHotspot } from '../../data/blisteringHotspots';
export { BLISTERING_HOTSPOTS, type BlisteringHotspot } from '../../data/blisteringHotspots';

const CATEGORY_COLORS: Record<BlisteringHotspot['category'], string> = {
  material: '#fcd34d',
  machine: '#93c5fd',
  process: '#67e8f9',
  quality: '#86efac',
  documentation: '#fbbf24',
  safety: '#fca5a5',
};

type BlisteringKnowledgeHotspotsProps = {
  onOpenHotspot: (hotspot: BlisteringHotspot) => void;
  labelsEnabled?: boolean;
};

export const BlisteringKnowledgeHotspots: React.FC<BlisteringKnowledgeHotspotsProps> = ({
  onOpenHotspot,
  labelsEnabled = true,
}) => (
  <group>
    {BLISTERING_HOTSPOTS.map((hotspot) => (
      <KnowledgeHotspot
        key={hotspot.id}
        id={`blistering_${hotspot.id}`}
        sceneId="blistering"
        position={hotspot.position}
        title={hotspot.title}
        shortDescription={hotspot.shortDescription}
        description={hotspot.shortDescription}
        cpobRelevance={hotspot.cpobRelevance}
        riskIfIgnored={hotspot.riskIfIgnored}
        category={hotspot.category}
        color={CATEGORY_COLORS[hotspot.category]}
        labelsEnabled={labelsEnabled}
        scale={Math.max(0.34, hotspot.scale ?? 0.32)}
        hitAreaSize={1.32}
        onOpen={() => onOpenHotspot(hotspot)}
      />
    ))}
  </group>
);

export default BlisteringKnowledgeHotspots;
