import React from 'react';
import StandardReflectionPanel from '../shared/learning/StandardReflectionPanel';
import type { Vector3Tuple } from './types';

type ProductionReflectionPanelProps = {
  visible: boolean;
  onAnswered: (answer: string, isCorrect: boolean) => void;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
};

const OPTIONS = [
  { key: 'A', label: 'A. Directly migrate every scene after the component renders.' },
  { key: 'B', label: 'B. Validate visual layout and interaction in sandbox, then migrate one scene at a time.' },
  { key: 'C', label: 'C. Add the demo into the official student module list.' },
];

export const ProductionReflectionPanel: React.FC<ProductionReflectionPanelProps> = ({
  visible,
  onAnswered,
  position = [3.92, 1.5, -1.2],
  rotation = [0, -Math.PI / 2, 0],
}) => {
  if (!visible) return null;

  return (
    <StandardReflectionPanel
      title="Kit Reflection"
      question="What is the safest next step after this Production Kit sandbox is approved?"
      options={OPTIONS}
      correctAnswer="B"
      correctFeedback="Correct. The kit should be migrated gradually, starting from a low-risk scene, while preserving sessions and unlock behavior."
      wrongFeedback="Not yet. This sandbox exists to review the kit before touching official production scenes or student progression."
      onAnswered={onAnswered}
      position={position}
      rotation={rotation}
      variant="standard"
      width={2.05}
      height={1.2}
      fontSize={0.033}
      accentColor="#0ea5e9"
      enableGaze
    />
  );
};

export default ProductionReflectionPanel;
