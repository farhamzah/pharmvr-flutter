import React from 'react';
import StandardChecklistPanel, { type ChecklistAction, type ChecklistItem } from '../shared/learning/StandardChecklistPanel';
import { CORRIDOR_HOTSPOTS } from './CorridorKnowledgeHotspots';

type FacilityChecklistPanelProps = {
  visitedHotspots: string[];
  isExpanded: boolean;
  showHotspots: boolean;
  cleanView: boolean;
  onToggleExpanded: () => void;
  onToggleHotspots: () => void;
  onToggleCleanView: () => void;
  minimumRequired?: number;
  position?: [number, number, number];
};

const SHORT_LABELS: Record<string, string> = {
  coved_corner: 'Coved',
  pressure_cascade: 'Pressure',
  supply_air: 'Supply',
  return_air: 'Return',
  room_class: 'Class',
  temperature_humidity: 'Temp/RH',
  particle_count: 'Particle',
  hvac_filter: 'Filter',
  magnehelic_gauge: 'Gauge',
  thermohygrometer: 'Thermo',
  gmp_signage: 'Signage',
  personnel_flow: 'Personnel',
  material_flow: 'Material',
  monitoring_logbook: 'Logbook',
};

export const FacilityChecklistPanel: React.FC<FacilityChecklistPanelProps> = ({
  visitedHotspots,
  isExpanded,
  showHotspots,
  cleanView,
  onToggleExpanded,
  onToggleHotspots,
  onToggleCleanView,
  minimumRequired = 10,
  position = [-1.69, 1.45, 2.0],
}) => {
  const visitedSet = new Set(visitedHotspots);
  const items: ChecklistItem[] = CORRIDOR_HOTSPOTS.map((hotspot) => ({
    id: hotspot.id,
    label: SHORT_LABELS[hotspot.id] || hotspot.title,
    completed: visitedSet.has(hotspot.id),
  }));
  const visitedCount = items.filter((item) => item.completed).length;
  const totalHotspots = items.length;
  const completeEnough = visitedCount >= minimumRequired;
  const hotspotLabel = showHotspots && !cleanView ? 'HOTSPOT ON' : 'HOTSPOT OFF';
  const cleanViewLabel = cleanView ? 'CLEAN ON' : 'CLEAN OFF';

  const collapsedActions: ChecklistAction[] = [
    {
      id: 'toggle-checklist',
      label: isExpanded && !cleanView ? 'HIDE' : 'OPEN',
      active: isExpanded && !cleanView,
      onClick: onToggleExpanded,
    },
    {
      id: 'toggle-hotspots',
      label: hotspotLabel,
      active: showHotspots && !cleanView,
      onClick: onToggleHotspots,
    },
    {
      id: 'toggle-clean-view',
      label: cleanViewLabel,
      active: cleanView,
      onClick: onToggleCleanView,
    },
  ];

  const expandedActions: ChecklistAction[] = [
    {
      id: 'hide-checklist',
      label: 'HIDE',
      onClick: onToggleExpanded,
    },
    {
      id: 'toggle-hotspots',
      label: hotspotLabel,
      active: showHotspots,
      onClick: onToggleHotspots,
    },
    {
      id: 'toggle-clean-view',
      label: cleanViewLabel,
      active: cleanView,
      onClick: onToggleCleanView,
    },
  ];

  return (
    <StandardChecklistPanel
      title="CPOB CHECKLIST"
      items={items}
      isExpanded={isExpanded}
      position={position}
      rotation={[0, Math.PI / 2, 0]}
      variant="facility"
      minimumRequired={minimumRequired}
      completeEnough={completeEnough}
      forceCollapsed={cleanView}
      collapsedHeaderText={`CPOB CHECKLIST ${visitedCount}/${totalHotspots}`}
      expandedHeaderText={`Hotspot CPOB: ${visitedCount}/${totalHotspots} | Min ${minimumRequired}`}
      collapsedActions={collapsedActions}
      expandedActions={expandedActions}
      columns={2}
      actionButtonWidth={0.42}
      itemMaxWidth={0.45}
      rowGap={0.085}
      columnGap={0.52}
      width={1.28}
      height={0.98}
      enableGaze
    />
  );
};

export default FacilityChecklistPanel;
