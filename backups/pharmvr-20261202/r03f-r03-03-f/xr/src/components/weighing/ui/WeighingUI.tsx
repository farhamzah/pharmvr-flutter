import { recordSceneSteps } from '../../../services/sceneEvidence';
import React, { useState } from 'react';
import { Text, Html } from '@react-three/drei';
import { useXR } from '@react-three/xr';
import { useWeighingStore } from '../../../stores/useWeighingStore';
import { InteractiveObject } from '../../common/interaction/InteractiveObject';

export const WeighingMessagePanel: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const { message } = useWeighingStore();

  return (
    <group position={position}>
      <mesh>
        <planeGeometry args={[1.5, 0.3]} />
        <meshStandardMaterial color="#003b66" transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[1.46, 0.26]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <Text position={[0, 0, 0.02]} fontSize={0.045} color="#38bdf8" fontWeight="bold" maxWidth={1.3} textAlign="center">
        {message}
      </Text>
    </group>
  );
};

export const ViraGuide: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  return (
    <group position={position} rotation={rotation}>
      <mesh><cylinderGeometry args={[0.25, 0.3, 0.04, 32]} /><meshStandardMaterial color="#003b66" metalness={0.8} /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.22, 0.22, 0.01, 32]} /><meshBasicMaterial color="#00b8d9" /></mesh>
      <group position={[0, 1.5, 0]}>
        <mesh><sphereGeometry args={[0.1, 32, 32]} /><meshStandardMaterial color="#bae6fd" emissive="#00b8d9" emissiveIntensity={0.5} /></mesh>
        <Text position={[0, -0.15, 0]} fontSize={0.05} color="#00b8d9" fontWeight="bold">VIRA AI</Text>
      </group>
    </group>
  );
};

export const BatchRecordMonitor: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { 
    selectedMaterial, 
    currentWeight, 
    weighingStatus, 
    batchRecordSubmitted, 
    submitRecord,
    isPoweredOn,
    isTared
  } = useWeighingStore();

  let statusText = "OFF";
  let statusColor = "#9ca3af";

  if (isPoweredOn) {
    statusText = isTared ? weighingStatus : "TARE REQUIRED";
    if (weighingStatus === 'PASS') statusColor = "#10b981";
    else if (weighingStatus === 'OVER' || weighingStatus === 'ERROR') statusColor = "#ef4444";
    else statusColor = "#eab308";
  }

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, -0.3, -0.05]}><boxGeometry args={[0.1, 0.6, 0.05]} /><meshStandardMaterial color="#475569" /></mesh>
      <mesh position={[0, -0.6, 0]}><boxGeometry args={[0.4, 0.02, 0.3]} /><meshStandardMaterial color="#475569" /></mesh>

      <mesh><boxGeometry args={[0.85, 0.6, 0.04]} /><meshStandardMaterial color="#1f2937" /></mesh>
      <mesh position={[0, 0, 0.021]}><planeGeometry args={[0.8, 0.55]} /><meshStandardMaterial color="#ffffff" /></mesh>

      <group position={[0, 0, 0.022]}>
        <InteractiveObject onSelect={() => recordSceneSteps('weighing', ['check_batch_record'])}>
          <Text position={[0, 0.22, 0]} fontSize={0.045} color="#111827" fontWeight="bold">BATCH WEIGHING RECORD</Text>
        </InteractiveObject>
        <mesh position={[0, 0.18, 0]}><planeGeometry args={[0.7, 0.002]} /><meshBasicMaterial color="#e5e7eb" /></mesh>

        <group position={[-0.35, 0.1, 0]}>
          <Text fontSize={0.03} color="#6b7280" anchorX="left">Product:</Text>
          <Text position={[0.25, 0, 0]} fontSize={0.03} color="#111827" anchorX="left" fontWeight="bold">Paracetamol 500mg</Text>
          <Text position={[0, -0.07, 0]} fontSize={0.03} color="#6b7280" anchorX="left">Batch:</Text>
          <Text position={[0.25, -0.07, 0]} fontSize={0.03} color="#111827" anchorX="left" fontWeight="bold">PT-2605-001</Text>
          <Text position={[0, -0.16, 0]} fontSize={0.03} color="#6b7280" anchorX="left">Material:</Text>
          <Text position={[0.25, -0.16, 0]} fontSize={0.03} color={selectedMaterial ? "#00b8d9" : "#9ca3af"} anchorX="left" fontWeight="bold">
            {selectedMaterial ? selectedMaterial.name : "---"}
          </Text>
          <Text position={[0, -0.25, 0]} fontSize={0.03} color="#6b7280" anchorX="left">Target:</Text>
          <Text position={[0.25, -0.25, 0]} fontSize={0.04} color="#00b8d9" anchorX="left" fontWeight="bold">2.000 g ± 0.100 g</Text>
          <Text position={[0, -0.35, 0]} fontSize={0.03} color="#6b7280" anchorX="left">Actual:</Text>
          <Text position={[0.25, -0.35, 0]} fontSize={0.05} color={currentWeight > 0 ? "#10b981" : "#9ca3af"} anchorX="left" fontWeight="bold">
            {currentWeight.toFixed(3)} g
          </Text>
          <Text position={[0, -0.45, 0]} fontSize={0.03} color="#6b7280" anchorX="left">Status:</Text>
          <Text position={[0.25, -0.45, 0]} fontSize={0.04} color={statusColor} anchorX="left" fontWeight="bold">{statusText}</Text>
        </group>

        <InteractiveObject onSelect={submitRecord} enabled={!batchRecordSubmitted}>
          <mesh position={[0, -0.2, 0.001]}>
            <boxGeometry args={[0.35, 0.08, 0.01]} />
            <meshStandardMaterial color={batchRecordSubmitted ? "#10b981" : "#00b8d9"} />
            <Text position={[0, 0, 0.01]} fontSize={0.03} color="white" fontWeight="bold">
              {batchRecordSubmitted ? "SUBMITTED" : "SUBMIT RECORD"}
            </Text>
          </mesh>
        </InteractiveObject>
      </group>
    </group>
  );
};

export const EducationPanel: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.01]}><planeGeometry args={[1.5, 1.0]} /><meshStandardMaterial color="#004b7a" /></mesh>
      <mesh><planeGeometry args={[1.46, 0.96]} /><meshStandardMaterial color="white" /></mesh>
      <group position={[0, 0.35, 0.01]}>
        <Text fontSize={0.06} color="#111827" fontWeight="bold">CPOB Critical Points</Text>
        <group position={[-0.6, -0.1, 0]}>
          {[
            "• Check material identity",
            "• Use QA Approved material only",
            "• Confirm scale calibration",
            "• Press TARE before weighing",
            "• Weigh within tolerance",
            "• Record immediately",
            "• Report deviation to QA"
          ].map((line, i) => (
            <Text key={i} position={[0, -i * 0.1, 0]} fontSize={0.045} color="#374151" anchorX="left" maxWidth={1.2}>
              {line}
            </Text>
          ))}
        </group>
      </group>
    </group>
  );
};

export const WeighingDebugPanel: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const { isPresenting } = useXR();
  const state = useWeighingStore();
  const [visible, setVisible] = useState(false);

  if (!isPresenting && !visible) {
    return (
      <group position={position}>
        <InteractiveObject onSelect={() => setVisible(true)}>
          <mesh><boxGeometry args={[0.2, 0.1, 0.02]} /><meshStandardMaterial color="#475569" /></mesh>
          <Text position={[0, 0, 0.012]} fontSize={0.02} color="white">DEBUG</Text>
        </InteractiveObject>
      </group>
    );
  }

  return (
    <group position={position}>
      <mesh><planeGeometry args={[0.8, 1.0]} /><meshStandardMaterial color="#0f172a" transparent opacity={0.8} /></mesh>
      <Text position={[0, 0.45, 0.01]} fontSize={0.04} color="#38bdf8" fontWeight="bold">XR DEBUG PANEL</Text>
      <group position={[-0.35, 0.35, 0.01]}>
        {[
          `XR Active: ${isPresenting}`,
          `Held Obj: ${state.heldObject || 'None'}`,
          `Scoop Loaded: ${state.scoopLoaded}`,
          `Scale Power: ${state.isPoweredOn}`,
          `Current Wt: ${state.currentWeight.toFixed(3)}g`,
          `Status: ${state.weighingStatus}`,
          `R-Pinch: ${state.rightHandPinching}`,
          `L-Pinch: ${state.leftHandPinching}`
        ].map((line, i) => (
          <Text key={i} position={[0, -i * 0.08, 0]} fontSize={0.035} color="white" anchorX="left">
            {line}
          </Text>
        ))}
      </group>
      <InteractiveObject onSelect={() => setVisible(false)}>
        <mesh position={[0, -0.45, 0.01]}><boxGeometry args={[0.2, 0.08, 0.01]} /><meshStandardMaterial color="#ef4444" /></mesh>
        <Text position={[0, -0.45, 0.02]} fontSize={0.03} color="white">CLOSE</Text>
      </InteractiveObject>
    </group>
  );
};
