import React from 'react';
import StandardViraBriefingPanel from '../shared/learning/StandardViraBriefingPanel';

type WeighingViraBriefingPanelProps = {
  onStart: () => void;
};

export const WeighingViraBriefingPanel: React.FC<WeighingViraBriefingPanelProps> = ({
  onStart,
}) => (
  <StandardViraBriefingPanel
    title="Vira - Weighing"
    body="Pastikan bahan benar, QA Approved, belum expired, timbangan terkalibrasi, area bersih, berat sesuai toleransi, dan batch record diisi segera."
    buttonLabel="MULAI"
    onStart={onStart}
    position={[0, 1.62, 1.02]}
    rotation={[-0.08, 0, 0]}
    variant="compact"
    enableGaze
  />
);

export default WeighingViraBriefingPanel;
