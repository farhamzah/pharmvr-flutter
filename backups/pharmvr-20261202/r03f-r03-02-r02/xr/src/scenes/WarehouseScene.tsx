import React, { useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useThree, useFrame } from '@react-three/fiber';
import { Interactive } from '@react-three/xr';
import { Box, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';

import { WarehouseFloor, WarehouseWalls, WarehouseLighting } from '../components/warehouse/architecture/WarehouseArchitecture';
import { ZoneMarker, ColdRoom, SamplingRoom, RejectedCage, QADesk, QASupervisorOffice, ThermoHygrometer, FlowArrow } from '../components/warehouse/zones/WarehouseZones';
import { CCTV, FireExtinguisher, SafetyBollard, RollerShutter } from '../components/warehouse/architecture/WarehouseDetails';
import { DigitalStatusBoard, EmergencyExitSign } from '../components/warehouse/architecture/DigitalDisplays';
import TeleportPoint from '../components/navigation/TeleportPoint';
import { useWarehouseStore, WarehouseState } from '../stores/useWarehouseStore';
import { RackRow } from '../components/warehouse/storage/WarehouseRacks';
import { MaterialInfoPanel } from '../components/warehouse/interactives/MaterialInfoPanel';
import ViraAssistant from '../components/warehouse/interactives/ViraAssistant';
import TrainingUI from '../components/warehouse/interactives/TrainingUI';
import TrainingController from '../features/warehouse/TrainingController';
import { generateDummyMaterials } from '../data/warehouseMaterials';
import WarehouseAudio from '../components/warehouse/audio/WarehouseAudio';

// Branding Component
function PharmVRLogo({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <Text fontSize={0.6} color="#00e5ff" fontWeight="bold">PHARM</Text>
      <Text position={[1.4, 0, 0]} fontSize={0.6} color="#ffffff" fontWeight="bold">VR</Text>
      <Box args={[3.2, 0.1, 0.05]} position={[0.7, -0.4, 0]}>
        <meshBasicMaterial color="#00e5ff" />
      </Box>
    </group>
  );
}

// Pintu/Gate Helper
function GateMarker({ position, label, color }: { position: [number, number, number], label: string, color: string }) {
  return (
    <group position={position}>
      <Box args={[4, 4, 0.2]} position={[0, 2, 0]}>
        <meshStandardMaterial color={color} transparent opacity={0.3} />
      </Box>
      <Text position={[0, 5, 0]} fontSize={0.6} color={color} fontWeight="bold">
        {label}
      </Text>
    </group>
  );
}

function ExitDoor() {
  const navigate = useNavigate();
  const [hovered, setHovered] = React.useState(false);

  const goLobby = () => { navigate('/lobby'); };

  return (
    <Interactive 
      onSelect={goLobby}
      onHover={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <group 
        position={[18, 0, -13.9]} 
        rotation={[0, 0, 0]} 
        onClick={goLobby} 
        onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }} 
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
      >
        {/* Door Frame */}
        <Box args={[1.7, 2.4, 0.15]} position={[0, 1.2, -0.05]}>
          <meshStandardMaterial color="#0f172a" />
        </Box>

        {/* Door Leaf */}
        <Box args={[1.5, 2.2, 0.1]} position={[0, 1.1, 0]}>
          <meshStandardMaterial 
            color={hovered ? "#38bdf8" : "#334155"} 
            emissive={hovered ? "#0ea5e9" : "#000000"}
            emissiveIntensity={0.2}
          />
        </Box>

        {/* Exit Sign */}
        <group position={[0, 2.5, 0.1]}>
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[1.2, 0.3]} />
            <meshBasicMaterial color="#064e3b" />
          </mesh>
          <Text fontSize={0.15} color="#4ade80" fontWeight="bold">
            ← EXIT TO LOBBY
          </Text>
        </group>

        {/* Status Light */}
        <mesh position={[0.6, 1.8, 0.06]}>
          <circleGeometry args={[0.03, 16]} />
          <meshBasicMaterial color="#4ade80" />
        </mesh>
      </group>
    </Interactive>
  );
}

function WarehouseModeMenu() {
  const setMode = useWarehouseStore((state: WarehouseState) => state.setMode);
  
  const styles = {
    bg: "#051218",
    opacity: 0.8,
    accent: "#00e5ff"
  };

  return (
    <group>
      <Box args={[1.5, 0.8, 0.02]}>
        <meshStandardMaterial color={styles.bg} transparent opacity={styles.opacity} />
      </Box>
      <Box args={[1.51, 0.81, 0.01]} position={[0, 0, -0.01]}>
        <meshBasicMaterial color={styles.accent} transparent opacity={0.3} />
      </Box>

      <Text position={[0, 0.25, 0.02]} fontSize={0.06} color={styles.accent} fontWeight="bold">
        PHARMVR WAREHOUSE
      </Text>
      <Text position={[0, 0.15, 0.02]} fontSize={0.03} color="white">
        Pilih Mode Pembelajaran
      </Text>

      <Interactive onSelect={() => setMode('guided')}>
        <group position={[0, -0.05, 0.03]} onClick={() => setMode('guided')}>
          <Box args={[1.0, 0.12, 0.01]} material-color="#0284c7" />
          <Text fontSize={0.04} color="white" fontWeight="bold">GUIDED TRAINING (CPOB FLOW)</Text>
        </group>
      </Interactive>

      <Interactive onSelect={() => setMode('explore')}>
        <group position={[0, -0.22, 0.03]} onClick={() => setMode('explore')}>
          <Box args={[1.0, 0.12, 0.01]} material-color="#334155" />
          <Text fontSize={0.04} color="white" fontWeight="bold">FREE EXPLORE MODE</Text>
        </group>
      </Interactive>
    </group>
  );
}

/**
 * HUD Wrapper - Menjaga UI tetap di depan kamera (Floating HUD)
 */
function HUDWrapper() {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const mode = useWarehouseStore((state: WarehouseState) => state.mode);

  useFrame(() => {
    if (ref.current) {
      // Posisikan HUD 2.5 meter di depan kamera (sesuai standar kenyamanan VR)
      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);
      
      const targetPos = camera.position.clone().add(direction.multiplyScalar(2.5));
      
      // Geser ke sisi kiri (-1.0) dan sedikit ke bawah (0.1) agar tidak menutupi pusat pandangan
      const offset = new THREE.Vector3(-1.0, 0.1, 0);
      offset.applyQuaternion(camera.quaternion);
      targetPos.add(offset);

      ref.current.position.lerp(targetPos, 0.1);
      ref.current.lookAt(camera.position);
    }
  });

  return (
    <group ref={ref}>
      {mode === 'menu' ? <WarehouseModeMenu /> : <TrainingUI />}
      <MaterialInfoPanel />
    </group>
  );
}

/**
 * WarehouseScene - Main Entry Point for the Virtual Pharmacy Warehouse
 * 
 * This scene handles the initialization of the 3D environment, 
 * lighting, navigation, and core training modules.
 */
export default function WarehouseScene() {
  const { camera } = useThree();

  // Set initial camera position for Desktop when entering Warehouse
  useEffect(() => {
    // Start at Entrance facing VIRA
    camera.position.set(19, 1.7, -11);
    camera.lookAt(new THREE.Vector3(18, 1.7, -12));
  }, [camera]);

  // Generate Data for Racks
  const rmAMaterials = useMemo(() => generateDummyMaterials('RM-A', 5), []);
  const rmBMaterials = useMemo(() => generateDummyMaterials('RM-B', 5), []);
  const pkgMaterials = useMemo(() => generateDummyMaterials('PKG-01', 5), []);
  const bufMaterials = useMemo(() => generateDummyMaterials('BUF-01', 5), []);
  const quaMaterials = useMemo(() => generateDummyMaterials('QUA-01', 2), []);

  return (
    <>
      <color attach="background" args={['#0f172a']} />
      <WarehouseLighting />
      <WarehouseAudio />
      
      {/* Training Logic & Assistants */}
      <ViraAssistant position={[18, 1.5, -12]} />
        <HUDWrapper />
        <TrainingController />
        
        {/* Environmental Monitoring (GMP Compliance) */}
        <ThermoHygrometer position={[-14.5, 1.8, -10]} rotation={[0, Math.PI/2, 0]} /> {/* Quarantine */}
        <ThermoHygrometer position={[14, 1.8, 10.5]} /> {/* Cold Room */}
        <ThermoHygrometer position={[2.5, 1.8, 0]} rotation={[0, -Math.PI/2, 0]} /> {/* Approved Aisle */}

        {/* Central Dashboard */}
        <DigitalStatusBoard position={[0, 4, -17.2]} />

        {/* Branding */}
        <PharmVRLogo position={[18, 5, -17.2]} />
        
        {/* Safety & Equipment */}
        <CCTV position={[24.5, 11, -17]} rotation={[0.5, -Math.PI/4, 0]} />
        <CCTV position={[-24.5, 11, -17]} rotation={[0.5, Math.PI/4, 0]} />
        <FireExtinguisher position={[24.8, 1, 0]} />
        <FireExtinguisher position={[-24.8, 1, 0]} />
        <EmergencyExitSign position={[18, 3, -17.4]} />
        <SafetyBollard position={[6.5, 0, -13.5]} />
        <SafetyBollard position={[1.5, 0, -13.5]} />

        {/* Navigation Hotspots (Teleport Points) */}
        <TeleportPoint position={[18, 0, -11]} label="Entrance" />
        <TeleportPoint position={[4, 0, -11]} label="Receiving Dock" />
        <TeleportPoint position={[-12, 0, -8]} label="Quarantine" />
        <TeleportPoint position={[-14, 0, 0]} label="Sampling Booth" />
        <TeleportPoint position={[12, 0, -8]} label="QA Desk" />
        <TeleportPoint position={[10, 0, 4]} label="Approved Storage" />
        <TeleportPoint position={[14, 0, 11]} label="Cold Storage" />
        <TeleportPoint position={[-13, 0, 10]} label="Rejected Cage" />
        
        {/* Arsitektur Dasar */}
        <WarehouseFloor />
        <WarehouseWalls />
        
        {/* Gates & Entrances */}
        <group position={[4, 0, -17.4]}>
          <RollerShutter position={[0, 0, 0]} width={6} height={5} />
          <GateMarker position={[0, 0, 3]} label="RECEIVING DOCK 01" color="#f59e0b" />
        </group>
        <ExitDoor />

        {/* Rack System - Centralized and Professional */}
        <RackRow 
          id="A" 
          position={[10, 0, -5]} 
          bayCount={4} 
          materials={rmAMaterials} 
        />
        <RackRow 
          id="B" 
          position={[10, 0, 5]} 
          bayCount={4} 
          materials={rmBMaterials} 
        />

        {/* Zona-Zona Utama */}
        <ZoneMarker position={[-12, 0, -10]} size={[8, 6]} color="#eab308" label="QUARANTINE" textColor="#eab308" />
        <ZoneMarker position={[10, 0, 0]} size={[16, 20]} color="#22c55e" label="APPROVED STORAGE" textColor="#22c55e" />
        
        <ColdRoom />
        <SamplingRoom />
        <RejectedCage />
        <QADesk />
        <QASupervisorOffice />
        
        {/* === HIGH RACK SYSTEM (APPROVED STORAGE & BUFFERS) === */}
        {/* Row 1: Approved RM-A (At z = -3) */}
        <RackRow id="RM-A" position={[4, 0, -3]} bayCount={5} materials={rmAMaterials} />
        
        {/* Row 2: Approved RM-B (At z = 0) */}
        <RackRow id="RM-B" position={[4, 0, 0]} bayCount={5} materials={rmBMaterials} />
        
        {/* Row 3: Packaging PKG-01 (At z = 3) */}
        <RackRow id="PKG-01" position={[4, 0, 3]} bayCount={5} materials={pkgMaterials} />
        
        {/* Row 4: Reserve BUF-01 (At z = 6) */}
        <RackRow id="BUF-01" position={[4, 0, 6]} bayCount={5} materials={bufMaterials} />

        {/* Small Rack in Quarantine Area */}
        <RackRow id="QUA-01" position={[-14, 0, -12]} rotation={[0, Math.PI/2, 0]} bayCount={2} materials={quaMaterials} />

        {/* Alur Panah Material */}
        <FlowArrow position={[4, 0, -10]} rotation={[0, -Math.PI/2, 0]} color="#f59e0b" /> 
        <FlowArrow position={[-4, 0, -10]} rotation={[0, -Math.PI, 0]} color="#f59e0b" /> 
        <FlowArrow position={[-12, 0, -6]} rotation={[0, -Math.PI/2, 0]} color="#3b82f6" /> 
        <FlowArrow position={[-12, 0, 0]} rotation={[0, 0, 0]} color="#22c55e" /> 
        <FlowArrow position={[0, 0, 0]} rotation={[0, Math.PI/2, 0]} color="#22c55e" /> 
        <FlowArrow position={[0, 0, 8]} rotation={[0, Math.PI/2, 0]} color="#10b981" /> 

        {/* Alur Panah Personel */}
        <FlowArrow position={[16, 0, -12]} rotation={[0, Math.PI/2, 0]} color="#ffffff" /> 
        <FlowArrow position={[12, 0, -12]} rotation={[0, Math.PI/2, 0]} color="#ffffff" /> 
    </>
  );
}
