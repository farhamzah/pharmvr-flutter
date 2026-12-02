import React from 'react';
import StandardViraBriefingPanel from '../shared/learning/StandardViraBriefingPanel';

type CorridorViraBriefingPanelProps = {
  onStartInspection: () => void;
  compact?: boolean;
};

export const CorridorViraBriefingPanel: React.FC<CorridorViraBriefingPanelProps> = ({
  onStartInspection,
  compact = false,
}) => (
  <StandardViraBriefingPanel
    title="Vira - Production Corridor"
    body="Pelajari fasilitas CPOB/GMP: coved corner, pressure cascade, HVAC supply-return, kelas ruang, suhu/RH, particle count, magnehelic, thermohygrometer, signage, dan alur personel-material."
    buttonLabel="MULAI INSPEKSI"
    onStart={onStartInspection}
    position={[0, 1.75, 2.55]}
    rotation={[0, 0, 0]}
    variant={compact ? 'compact' : 'standard'}
    width={compact ? 0.62 : undefined}
    height={compact ? 0.88 : undefined}
    maxTextWidth={compact ? 0.54 : undefined}
    fontSize={compact ? 0.036 : undefined}
    accentColor="#244752"
    enableGaze
  />
);

export default CorridorViraBriefingPanel;
