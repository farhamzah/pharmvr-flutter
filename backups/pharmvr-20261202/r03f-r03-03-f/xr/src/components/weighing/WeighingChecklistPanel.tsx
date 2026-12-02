import React from 'react';
import StandardChecklistPanel, { type ChecklistItem } from '../shared/learning/StandardChecklistPanel';

type WeighingChecklistPanelProps = {
  briefingCompleted: boolean;
  materialSelected: boolean;
  scalePoweredOn: boolean;
  weighBoatPlaced: boolean;
  tareCompleted: boolean;
  weightPassed: boolean;
  batchRecordSubmitted: boolean;
  reflectionCompleted: boolean;
  isExpanded: boolean;
  onToggle: () => void;
};

const CHECKLIST = [
  ['briefingCompleted', 'Briefing'],
  ['materialSelected', 'Bahan'],
  ['scalePoweredOn', 'Power'],
  ['weighBoatPlaced', 'Boat'],
  ['tareCompleted', 'Tare'],
  ['weightPassed', 'PASS'],
  ['batchRecordSubmitted', 'Record'],
  ['reflectionCompleted', 'Reflection'],
] as const;

export const WeighingChecklistPanel: React.FC<WeighingChecklistPanelProps> = ({
  isExpanded,
  onToggle,
  ...state
}) => {
  const items: ChecklistItem[] = CHECKLIST.map(([key, label]) => ({
    id: key,
    label,
    completed: Boolean(state[key]),
  }));

  return (
    <StandardChecklistPanel
      title="WEIGHING"
      items={items}
      isExpanded={isExpanded}
      onToggleExpanded={onToggle}
      position={isExpanded ? [-2.92, 1.28, 1.05] : [-2.92, 1.18, 1.05]}
      rotation={[0, Math.PI / 2, 0]}
      variant="task"
      enableGaze
    />
  );
};

export default WeighingChecklistPanel;
