import { Html } from '@react-three/drei';
import { useLobbyInputMode } from '../../components/navigation/useLobbyInputMode';
import { useRd } from '../rd-complex-r01/store';
import { wetAssessmentCase } from './api';
import OperatorRecordsPanel from './OperatorRecordsPanel';

export default function WetOperatorRecords({ trialId, paused, editable }: {
  trialId: string; paused: boolean; editable: boolean;
}) {
  const input = useLobbyInputMode();
  const coveredByHud = useRd(state => state.hudOpen);
  const spatial = input !== 'desktop' && input !== 'mobile';
  const disabled = paused || coveredByHud;
  const panel = <OperatorRecordsPanel trialId={trialId} caseId={wetAssessmentCase} disabled={disabled}
    spatial={spatial} editable={editable} />;
  return spatial ? panel : <Html wrapperClass="rd-host-overlay" onOcclude={() => {}}>
    <details className="w9-wet-operator" hidden={paused}>
      <summary>Catatan evaluasi granul</summary>
      {panel}
    </details>
  </Html>;
}
