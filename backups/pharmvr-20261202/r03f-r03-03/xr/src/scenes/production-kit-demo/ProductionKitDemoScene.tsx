import React, { Suspense, useMemo, useState } from 'react';
import { ContactShadows } from '@react-three/drei';
import TeleportPoint from '../../components/navigation/TeleportPoint';
import {
  CleanroomHVAC,
  CleanroomInstrumentPanel,
  CleanroomShell,
  CleanroomPressureMonitorSetV2,
  MachineBase,
  ProductionChecklistPanel,
  ProductionCompletionPanel,
  ProductionDoor,
  ProductionHotspot,
  ProductionReflectionPanel,
  ProductionSceneWrapper,
  ProductionSignage,
  ReadableLabel,
  getPressureMonitorSetV2DoorPosition,
  type ProductionReviewStatus,
} from '../../components/production-kit';

type DemoHotspot = {
  id: string;
  sceneId?: string;
  title: string;
  subtitle?: string;
  body?: string;
  cpobNote?: string;
  riskNote?: string;
  cpobAspect?: string;
  shortText?: string;
  riskText?: string;
  sections?: Array<{
    label: string;
    text: string;
    accent?: 'cyan' | 'green' | 'yellow' | 'red';
  }>;
  position: [number, number, number];
  panelOffset?: [number, number, number];
  panelPlacement?: 'auto' | 'wall' | 'low-wall' | 'ceiling' | 'floor' | 'corner' | 'machine' | 'door';
  panelLayout?: 'default' | 'educational';
  panelScale?: number;
  markerScale?: number;
  showConfirmBadge?: boolean;
};

const PRESSURE_MONITOR_DEMO_PLACEMENT = getPressureMonitorSetV2DoorPosition({
  wall: 'front',
  placement: 'right-of-door',
  doorCenter: 0,
  doorWidth: 1.25,
});

const HOTSPOTS: DemoHotspot[] = [
  {
    id: 'door',
    title: 'ProductionDoor',
    body: 'Door component is rendered as a cleanroom process entry with status, label, handle, and safe review interaction.',
    cpobNote: 'CPOB review: personnel/material flow must remain clear and controlled.',
    riskNote: 'Risk if ignored: unclear entry status can cause incorrect movement between process areas.',
    position: [-1.05, 1.45, 2.82] as [number, number, number],
    panelPlacement: 'door',
  },
  {
    id: 'supply-air',
    sceneId: 'production_kit_demo',
    title: 'Supply Air / HEPA Diffuser',
    cpobAspect: 'Bangunan dan Fasilitas',
    shortText: 'Memasukkan udara terfilter dari plafon untuk membantu menjaga kebersihan area produksi.',
    riskText: 'Distribusi udara yang buruk dapat membuat partikel tertahan di area kerja.',
    position: [-2.96, 2.96, -2.62] as [number, number, number],
    panelPlacement: 'ceiling',
    panelLayout: 'educational',
    panelScale: 0.92,
    markerScale: 0.82,
  },
  {
    id: 'return-air',
    sceneId: 'production_kit_demo',
    title: 'Low Wall Return Air Grille',
    cpobAspect: 'Bangunan dan Fasilitas',
    shortText: 'Menarik udara dari area bawah ruangan agar aliran dari plafon terbilas menuju return.',
    riskText: 'Posisi return yang buruk dapat menimbulkan dead zone, turbulensi, dan area sulit ter-flush.',
    position: [3.52, 0.96, -1.62] as [number, number, number],
    panelPlacement: 'low-wall',
    panelLayout: 'educational',
    panelScale: 0.92,
    markerScale: 0.82,
  },
  {
    id: 'instrument',
    title: 'CleanroomInstrumentPanel',
    body: 'Environment monitoring data is local demo data only and does not call backend APIs.',
    cpobNote: 'CPOB review: temperature, RH, differential pressure, and particles should be visible.',
    riskNote: 'Risk if ignored: learners may miss environmental monitoring as a process control.',
    position: [-3.35, 1.9, -1.35] as [number, number, number],
    panelPlacement: 'wall',
  },
  {
    id: 'pressure-gauge',
    sceneId: 'production_kit_demo',
    title: 'Pressure Monitor / Magnehelic',
    subtitle: 'CPOB · HVAC · Pressure Cascade',
    sections: [
      {
        label: 'Apa itu?',
        text: 'Magnehelic mengukur beda tekanan antar ruang, misalnya process room dan corridor.',
        accent: 'cyan',
      },
      {
        label: 'Fungsi',
        text: 'Menjaga arah aliran udara agar pressure cascade tetap sesuai desain dan membantu mencegah kontaminasi silang.',
        accent: 'green',
      },
      {
        label: 'Panduan umum',
        text: 'Area berbeda grade umumnya membutuhkan beda tekanan sekitar 10–15 Pa. Rentang 5–20 Pa dapat dipertimbangkan sesuai risiko.',
        accent: 'yellow',
      },
      {
        label: 'Contoh',
        text: 'Airlock +10 Pa → Corridor +15 Pa → Process Room +20 Pa.',
        accent: 'cyan',
      },
      {
        label: 'Risiko',
        text: 'Jika tekanan turun atau overlap, arah aliran udara dapat berubah dan meningkatkan risiko kontaminasi silang.',
        accent: 'red',
      },
    ],
    position: PRESSURE_MONITOR_DEMO_PLACEMENT.hotspotPosition,
    panelOffset: [0.32, 0.04, -0.58],
    panelPlacement: 'wall',
    panelLayout: 'educational',
    panelScale: 0.94,
    markerScale: 0.48,
    showConfirmBadge: false,
  },
  {
    id: 'machine',
    title: 'MachineBase',
    body: 'A simple dummy machine base provides scale, HMI, access panels, tower light, and animated rollers for visual review.',
    cpobNote: 'CPOB review: machine surfaces should read as cleanable, controlled, and operator-facing.',
    riskNote: 'Risk if ignored: reusable kit may not align with real production machine layout needs.',
    position: [0, 1.75, 0.65] as [number, number, number],
    panelPlacement: 'machine',
  },
  {
    id: 'demo-coved-corner',
    sceneId: 'production_kit_demo',
    title: 'Coved Corner Cleanroom',
    cpobAspect: 'Bangunan dan Fasilitas',
    shortText: 'Sudut lengkung membantu pembersihan dan mengurangi penumpukan debu.',
    riskText: 'Sudut tajam dapat menjadi area penumpukan debu dan sulit dibersihkan.',
    position: [2.75, 0.52, -3.04],
    panelPlacement: 'corner',
    markerScale: 1.25,
  },
];

function ProductionKitDemoContent() {
  const [visited, setVisited] = useState<Set<string>>(() => new Set());
  const [checklistExpanded, setChecklistExpanded] = useState(true);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [completionStatus, setCompletionStatus] = useState<ProductionReviewStatus>('idle');
  const [blockedReason, setBlockedReason] = useState('');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);

  const visitedAllHotspots = HOTSPOTS.every((hotspot) => visited.has(hotspot.id));
  const canFinish = visitedAllHotspots && reflectionCompleted;
  const checklistItems = useMemo(() => [
    { id: 'wrapper', label: 'ProductionSceneWrapper rendered', completed: true },
    { id: 'shell', label: 'CleanroomShell rendered', completed: true },
    { id: 'door', label: 'ProductionDoor inspected', completed: visited.has('door') },
    { id: 'signage', label: 'ProductionSignage rendered', completed: true },
    { id: 'instrument', label: 'Instrument panel inspected', completed: visited.has('instrument') },
    { id: 'pressure_gauge', label: 'Pressure gauge inspected', completed: visited.has('pressure-gauge') },
    { id: 'supply_air', label: 'Ceiling supply diffuser inspected', completed: visited.has('supply-air') },
    { id: 'return_air', label: 'Low wall return grille inspected', completed: visited.has('return-air') },
    { id: 'coved_corner', label: 'Coved corner inspected', completed: visited.has('demo-coved-corner') },
    { id: 'hotspots', label: 'Hotspots usable', completed: visitedAllHotspots },
    { id: 'machine', label: 'Dummy MachineBase inspected', completed: visited.has('machine') },
    { id: 'reflection', label: 'Reflection panel answered', completed: reflectionCompleted },
    { id: 'completion', label: 'Completion panel local only', completed: completionStatus === 'success' },
  ], [completionStatus, reflectionCompleted, visited, visitedAllHotspots]);

  const handleHotspotOpen = (id: string) => {
    setVisited((current) => {
      const next = new Set(current);
      next.add(id);
      return next;
    });
    setCompletionStatus('idle');
    setBlockedReason('');
  };

  const handleReflectionAnswered = (_answer: string, isCorrect: boolean) => {
    if (!isCorrect) {
      setCompletionStatus('error');
      setBlockedReason('Reflection belum benar.');
      return;
    }

    setReflectionCompleted(true);
    setCompletionStatus('idle');
    setBlockedReason('');
  };

  const handleMarkReviewed = () => {
    if (!canFinish) {
      setCompletionStatus('error');
      setBlockedReason(
        !visitedAllHotspots
          ? 'Buka semua hotspot demo terlebih dahulu.'
          : 'Selesaikan reflection sandbox terlebih dahulu.',
      );
      return;
    }

    setCompletionStatus('success');
    setBlockedReason('');
  };

  const handleReset = () => {
    setVisited(new Set());
    setReflectionCompleted(false);
    setCompletionStatus('idle');
    setBlockedReason('');
    setChecklistExpanded(true);
    setActiveHotspotId(null);
  };

  return (
    <group>
      <CleanroomShell
        roomName="PRODUCTION KIT DEMO"
        roomClass="DEV SANDBOX - VISUAL REVIEW ONLY"
        covedCornerRadius={0.14}
        wallCeilingCoveRadius={0.14}
        wallWallCoveRadius={0.14}
        covedCornerColor="#e8f0f2"
        covedCornerSegments={8}
        doorOpenings={[{ wall: 'front', center: 0, width: 1.25, padding: 0.02 }]}
      >
        <CleanroomHVAC />
        <ProductionDoor onClick={() => handleHotspotOpen('door')} />
        <ProductionSignage
          title="Production Scene Kit"
          subtitle="Sandbox route only. Not part of student production path."
          tags={['DEV ONLY', 'NO UNLOCK', 'NO BACKEND']}
          position={[0, 2.35, -3.14]}
          width={2.2}
        />
        <ProductionSignage
          title="Next Migration Candidate"
          subtitle="After approval: Granulation first, then scene-by-scene."
          tags={['REVIEW', 'LOW RISK']}
          position={[-3.95, 2.32, -0.16]}
          rotation={[0, Math.PI / 2, 0]}
          width={1.7}
        />
        <CleanroomInstrumentPanel />
        <CleanroomPressureMonitorSetV2
          roomName="PROCESS ROOM"
          pressurePa={15}
          targetMin={10}
          targetMax={25}
          placement="right-of-door"
          position={PRESSURE_MONITOR_DEMO_PLACEMENT.position}
          rotation={PRESSURE_MONITOR_DEMO_PLACEMENT.rotation}
          showHotspot={false}
        />
        <MachineBase position={[0, 0, -0.35]} />

        <ProductionChecklistPanel
          items={checklistItems}
          isExpanded={checklistExpanded}
          onToggleExpanded={() => setChecklistExpanded((value) => !value)}
          actions={[{ id: 'reset', label: 'RESET', onClick: handleReset }]}
        />
        <ProductionReflectionPanel
          visible={activeHotspotId === null && visitedAllHotspots && !reflectionCompleted}
          onAnswered={handleReflectionAnswered}
        />
        {activeHotspotId === null && (
          <ProductionCompletionPanel
            canFinish={canFinish}
            status={completionStatus}
            statusText={completionStatus === 'success' ? 'Sandbox review marked locally.' : 'Siap review lokal.'}
            reasonText={blockedReason || 'Hotspot dan reflection belum lengkap.'}
            onFinish={handleMarkReviewed}
          />
        )}

        {HOTSPOTS.map((hotspot) => (
          <ProductionHotspot
            key={hotspot.id}
            id={hotspot.id}
            sceneId={hotspot.sceneId}
            title={hotspot.title}
            subtitle={hotspot.subtitle}
            body={hotspot.body}
            cpobNote={hotspot.cpobNote}
            riskNote={hotspot.riskNote}
            cpobAspect={hotspot.cpobAspect}
            shortText={hotspot.shortText}
            riskText={hotspot.riskText}
            sections={hotspot.sections}
            position={hotspot.position}
            panelOffset={hotspot.panelOffset}
            panelPlacement={hotspot.panelPlacement}
            panelLayout={hotspot.panelLayout}
            panelScale={hotspot.panelScale}
            markerScale={hotspot.markerScale}
            showConfirmBadge={hotspot.showConfirmBadge}
            activeHotspotId={activeHotspotId}
            onActiveChange={setActiveHotspotId}
            visited={visited.has(hotspot.id)}
            onOpen={handleHotspotOpen}
          />
        ))}

        <TeleportPoint id="demo-entry-review" position={[0, 0, 2.35]} label="" size={0.4} facingDirection={Math.PI} />
        <ReadableLabel text="Entry Point" variant="small" position={[0, 0.72, 2.35]} orientation="billboard" showAnchorDot />
        <TeleportPoint id="demo-machine" position={[0, 0, 0.88]} label="" size={0.4} facingDirection={Math.PI} />
        <TeleportPoint id="demo-panels" position={[-2.85, 0, 1.42]} label="" size={0.4} facingDirection={Math.PI / 2} />
        <ReadableLabel text="Monitors" variant="small" position={[-2.85, 0.72, 1.42]} orientation="billboard" showAnchorDot />
        <TeleportPoint id="demo-reflection" position={[2.65, 0, -1.0]} label="" size={0.4} facingDirection={-Math.PI / 2} />
        <ReadableLabel text="Review" variant="small" position={[2.65, 0.72, -1.0]} orientation="billboard" showAnchorDot />

        <ReadableLabel
          text="DEV SANDBOX"
          variant="floor"
          position={[2.42, 0.055, 1.48]}
          orientation="floor"
          backgroundColor="#8aafbb"
          backgroundOpacity={0.16}
          fontSize={0.06}
          maxWidth={0.78}
        />
      </CleanroomShell>

      <ContactShadows position={[0, 0.01, 0]} opacity={0.22} scale={12} blur={2.2} far={4} frames={1} resolution={256} />
    </group>
  );
}

export default function ProductionKitDemoScene() {
  return (
    <ProductionSceneWrapper cameraPosition={[0, 1.65, 2.45]} enableOrbitControls={false}>
      <Suspense fallback={null}>
        <ProductionKitDemoContent />
      </Suspense>
    </ProductionSceneWrapper>
  );
}
