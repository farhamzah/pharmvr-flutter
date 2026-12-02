import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ContactShadows, Html } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import TeleportPoint from '../components/navigation/TeleportPoint';
import { sessionManager } from '../services/SessionManager';
import { SceneContentService } from '../services/api/apiClient';
import {
  fetchVrSceneLayoutResult,
  type VrSceneLayoutFetchStatus,
  type VrSceneLayoutSource,
} from '../services/api/vrSceneLayoutApi';
import {
  CleanroomHVAC,
  CleanroomInstrumentPanel,
  CleanroomRecessedLighting,
  CleanroomShell,
  CleanroomPressureMonitorSetV2,
  MachineBase,
  ProductionChecklistPanel,
  ProductionCompletionPanel,
  ProductionDoor,
  ProductionHotspot,
  ProductionSceneWrapper,
  ReadableLabel,
  VRPanel,
  type ProductionReviewStatus,
} from '../components/production-kit';
import {
  gmpStandardRoomBounds,
  gmpStandardRoomCmsContentKey,
  gmpStandardRoomGuidedFlowGroups,
  gmpStandardRoomHotspots,
  gmpStandardRoomLayout,
  gmpStandardRoomLearningStepCues,
  gmpStandardRoomSceneSlug,
  type GmpHotspotLayout,
  type GmpHotspotPanelPlacement,
  type GmpLearningStepCue,
} from '../data/sceneLayouts/gmpStandardRoomLayout';
import { RoundedBox, Text } from '@react-three/drei';
import type { JsonObject, VrSceneLayout, VrSceneRoomBounds } from '../types/vrSceneLayout';

type GmpHotspot = GmpHotspotLayout;
type GmpStepCue = GmpLearningStepCue;

type GmpLearningPayload = {
  element_id?: string;
  element_title?: string;
  checklist_item_key?: string;
  checklist_item_title?: string;
  answer_key?: string;
  is_correct?: boolean;
  completion_state?: Record<string, unknown>;
  [key: string]: unknown;
};

type CpobAspectItem = {
  number: number;
  title: string;
  description: string;
  location_hint: string;
  cpob_key: string;
  is_active: boolean;
  sort_order: number;
};

type CpobPanelContent = {
  title: string;
  subtitle: string;
  body: string;
  items: CpobAspectItem[];
  source: 'backend' | 'fallback';
};

const SCENE_SLUG = gmpStandardRoomSceneSlug;
const CPOB_CONTENT_KEY = gmpStandardRoomCmsContentKey;
const ROOM_WIDTH = 9;
const ROOM_DEPTH = 8;
const ROOM_HEIGHT = 4.1;
const HALF_ROOM_WIDTH = ROOM_WIDTH / 2;
const HALF_ROOM_DEPTH = ROOM_DEPTH / 2;
const FRONT_WALL_Z = HALF_ROOM_DEPTH - 0.035;
const BACK_WALL_Z = -HALF_ROOM_DEPTH + 0.05;
const DOOR_WIDTH = 1.25;
const WALL_THICKNESS = 0.12;
const SOLID_WALL_COLOR = '#eef4f5';
const SOLID_WALL_ACCENT = '#d6e2e5';
const SOLID_FLOOR_COLOR = '#cfd8dd';
const SOLID_CEILING_COLOR = '#f7fafb';
const PRESSURE_MONITOR_PLACEMENT = {
  position: [DOOR_WIDTH / 2 + 0.42, 1.5, FRONT_WALL_Z] as [number, number, number],
  rotation: [0, Math.PI, 0] as [number, number, number],
  hotspotPosition: [DOOR_WIDTH / 2 + 0.6, 1.41, FRONT_WALL_Z - 0.12] as [number, number, number],
};
const GMP_ROOM_BOUNDS = gmpStandardRoomBounds;
const CLEANROOM_RECESSED_LIGHTS = [
  { id: 'front-left', position: [-2.65, ROOM_HEIGHT - 0.052, 1.72] as [number, number, number] },
  { id: 'front-center', position: [0, ROOM_HEIGHT - 0.052, 1.72] as [number, number, number] },
  { id: 'front-right', position: [2.65, ROOM_HEIGHT - 0.052, 1.72] as [number, number, number] },
  { id: 'back-left', position: [-2.65, ROOM_HEIGHT - 0.052, -1.62] as [number, number, number] },
  { id: 'back-center', position: [0, ROOM_HEIGHT - 0.052, -1.62] as [number, number, number] },
  { id: 'back-right', position: [2.65, ROOM_HEIGHT - 0.052, -1.62] as [number, number, number] },
];

const HOTSPOTS: GmpHotspot[] = gmpStandardRoomHotspots;
const GUIDED_FLOW_GROUPS = gmpStandardRoomGuidedFlowGroups;
const LEARNING_STEP_CUES: GmpStepCue[] = gmpStandardRoomLearningStepCues;
const FALLBACK_CPOB_ITEMS: CpobAspectItem[] = [
  { number: 1, title: 'Sistem Mutu', description: 'Sistem mutu memastikan seluruh aktivitas produksi dikendalikan, terdokumentasi, dan dievaluasi berkelanjutan.', location_hint: 'Panel status ruang dan checklist kesiapan.', cpob_key: 'quality_system', is_active: true, sort_order: 1 },
  { number: 2, title: 'Personalia', description: 'Personel harus kompeten, terlatih, dan memahami higiene serta tanggung jawab CPOB.', location_hint: 'Akses masuk, briefing Vira, dan signage personel.', cpob_key: 'personnel', is_active: true, sort_order: 2 },
  { number: 3, title: 'Bangunan & Fasilitas', description: 'Bangunan dan fasilitas harus mendukung pembersihan, alur kerja, dan pencegahan kontaminasi.', location_hint: 'Lantai, dinding, coved corner, plafon, pintu, dan HVAC.', cpob_key: 'premises_facilities', is_active: true, sort_order: 3 },
  { number: 4, title: 'Peralatan', description: 'Peralatan perlu bersih, sesuai tujuan, teridentifikasi, dan siap digunakan.', location_hint: 'Machine base dan status equipment readiness.', cpob_key: 'equipment', is_active: true, sort_order: 4 },
  { number: 5, title: 'Produksi', description: 'Produksi harus mengikuti prosedur tertulis, line clearance, dan kontrol proses yang sesuai.', location_hint: 'Checklist kesiapan ruang sebelum operasi.', cpob_key: 'production', is_active: true, sort_order: 5 },
  { number: 6, title: 'Penyimpanan & Distribusi', description: 'Penyimpanan dan distribusi menjaga status, identitas, dan kondisi mutu bahan maupun produk.', location_hint: 'Label status dan pemisahan area bersih.', cpob_key: 'storage_distribution', is_active: true, sort_order: 6 },
  { number: 7, title: 'Pengawasan Mutu (QC)', description: 'QC memverifikasi mutu melalui pengujian, spesifikasi, dan keputusan berbasis data.', location_hint: 'Panel monitoring lingkungan sebagai bukti kontrol.', cpob_key: 'quality_control', is_active: true, sort_order: 7 },
  { number: 8, title: 'Inspeksi Diri & Audit', description: 'Inspeksi diri dan audit memastikan sistem tetap patuh dan temuan ditindaklanjuti.', location_hint: 'Hotspot inspeksi ruang dan catatan evidence.', cpob_key: 'self_inspection_audit', is_active: true, sort_order: 8 },
  { number: 9, title: 'Keluhan & Penarikan', description: 'Keluhan dan penarikan membutuhkan traceability, investigasi, dan tindakan korektif yang jelas.', location_hint: 'Dokumentasi status ruang dan identifikasi risiko mix-up.', cpob_key: 'complaints_recall', is_active: true, sort_order: 9 },
  { number: 10, title: 'Dokumentasi', description: 'Dokumentasi memastikan setiap aktivitas dapat ditelusuri, diverifikasi, dan dipertanggungjawabkan.', location_hint: 'Checklist, event learning, dan completion evidence.', cpob_key: 'documentation', is_active: true, sort_order: 10 },
  { number: 11, title: 'Kegiatan Alih Daya', description: 'Kegiatan alih daya harus dikendalikan melalui kontrak, kualifikasi, dan pengawasan mutu.', location_hint: 'Standar ruang sebagai acuan vendor/layanan pendukung.', cpob_key: 'outsourced_activities', is_active: true, sort_order: 11 },
  { number: 12, title: 'Kualifikasi & Validasi', description: 'Kualifikasi dan validasi membuktikan fasilitas, sistem, dan proses bekerja sesuai tujuan.', location_hint: 'HVAC, pressure cascade, dan readiness status.', cpob_key: 'qualification_validation', is_active: true, sort_order: 12 },
];

const FALLBACK_CPOB_PANEL_CONTENT: CpobPanelContent = {
  title: '12 Aspek CPOB / GMP',
  subtitle: 'Fondasi sistem mutu untuk ruang produksi farmasi.',
  body: 'Pilih aspek untuk melihat kaitannya dengan elemen Ruang Standar CPOB.',
  items: FALLBACK_CPOB_ITEMS,
  source: 'fallback',
};

const SCENE_EVENT_BASE = {
  scene_slug: SCENE_SLUG,
  module_slug: SCENE_SLUG,
  language: 'id-en',
  completion_source: 'vrxr_gmp_standard_room',
};

const HOTSPOT_PANEL_PLACEMENTS = new Set<GmpHotspotPanelPlacement>([
  'auto',
  'wall',
  'low-wall',
  'ceiling',
  'floor',
  'corner',
  'machine',
  'door',
]);

function isJsonObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function getString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function getRemoteContentKey(layout: VrSceneLayout): string {
  const metadataContentKey = getString(layout.metadata?.contentKey);
  if (metadataContentKey) return metadataContentKey;

  const cmsPanel = layout.components.find((component) => component.type === 'cms_panel');
  const cmsContentKey = isJsonObject(cmsPanel?.content)
    ? getString(cmsPanel?.content?.contentKey)
    : null;

  return cmsContentKey ?? CPOB_CONTENT_KEY;
}

function getRemoteGuidedFlowGroups(layout: VrSceneLayout): string[] {
  const guidedFlowPanel = layout.components.find((component) => component.id === 'guided-flow');
  const steps = isJsonObject(guidedFlowPanel?.content) && Array.isArray(guidedFlowPanel?.content?.steps)
    ? guidedFlowPanel.content.steps.filter((step): step is string => typeof step === 'string' && step.trim().length > 0)
    : [];

  if (steps.length >= 3) return steps;

  const flowTitles = [...layout.learningFlow]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((step) => step.title)
    .filter((title) => typeof title === 'string' && title.trim().length > 0);

  return flowTitles.length >= 4 ? flowTitles.slice(0, 5) : GUIDED_FLOW_GROUPS;
}

function getRemoteRoomBounds(layout: VrSceneLayout): VrSceneRoomBounds {
  return layout.roomBounds ?? GMP_ROOM_BOUNDS;
}

function getRemoteHotspots(layout: VrSceneLayout): GmpHotspot[] {
  const remoteHotspots = new Map(
    layout.components
      .filter((component) => component.type === 'hotspot_marker')
      .map((component) => [component.id, component]),
  );

  return HOTSPOTS.map((localHotspot) => {
    const remote = remoteHotspots.get(localHotspot.id);
    if (!remote) return localHotspot;

    const content = isJsonObject(remote.content) ? remote.content : {};
    const remotePlacement = getString(content.panelPlacement);
    const panelPlacement = remotePlacement && HOTSPOT_PANEL_PLACEMENTS.has(remotePlacement as GmpHotspotPanelPlacement)
      ? remotePlacement as GmpHotspotPanelPlacement
      : localHotspot.panelPlacement;
    const markerScale = Array.isArray(remote.transform.scale) && typeof remote.transform.scale[0] === 'number'
      ? remote.transform.scale[0]
      : localHotspot.markerScale;

    return {
      ...localHotspot,
      title: getString(remote.title) ?? localHotspot.title,
      subtitle: getString(remote.subtitle) ?? localHotspot.subtitle,
      shortText: getString(remote.body) ?? localHotspot.shortText,
      riskText: getString(content.riskText) ?? localHotspot.riskText,
      eventName: getString(remote.interaction?.eventName) ?? localHotspot.eventName,
      position: remote.transform.position,
      panelPlacement,
      markerScale,
    };
  });
}

function isCpobAspectItem(value: unknown): value is CpobAspectItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<CpobAspectItem>;

  return typeof item.number === 'number'
    && typeof item.title === 'string'
    && typeof item.description === 'string'
    && typeof item.location_hint === 'string'
    && typeof item.cpob_key === 'string';
}

function normalizeCpobPanelContent(payload: any): CpobPanelContent | null {
  const content = Array.isArray(payload?.data) ? payload.data[0] : null;
  const items: CpobAspectItem[] = Array.isArray(content?.items)
    ? content.items.filter(isCpobAspectItem)
    : [];

  if (!content || items.length === 0 || typeof content.title !== 'string') {
    return null;
  }

  return {
    title: content.title,
    subtitle: typeof content.subtitle === 'string' ? content.subtitle : '',
    body: typeof content.body === 'string' ? content.body : '',
    items: items
      .filter((item: CpobAspectItem) => item.is_active !== false)
      .sort((a: CpobAspectItem, b: CpobAspectItem) => (a.sort_order ?? a.number) - (b.sort_order ?? b.number)),
    source: 'backend',
  };
}

function PressureCascadeLearningPanel() {
  return (
    <VRPanel
      title="KASKADE TEKANAN"
      subtitle="Ruang antara +10 Pa -> Koridor +15 Pa -> Ruang proses +20 Pa"
      variant="secondary"
      accent="cyan"
      position={[-2.62, 1.48, FRONT_WALL_Z - 0.06]}
      rotation={[0, Math.PI, 0]}
      orientationMode="manual"
      width={1.46}
      height={0.54}
    >
      {[
        { name: 'Antara', value: '+10 Pa', x: -0.41 },
        { name: 'Koridor', value: '+15 Pa', x: 0 },
        { name: 'Proses', value: '+20 Pa', x: 0.41 },
      ].map((room) => (
        <group key={room.name} position={[room.x, -0.025, 0.01]}>
          <RoundedBox args={[0.31, 0.16, 0.022]} radius={0.018}>
            <meshStandardMaterial color="#132238" roughness={0.5} />
          </RoundedBox>
          <Text position={[0, 0.038, 0.018]} fontSize={0.019} color="#cbd5e1" fontWeight="bold" maxWidth={0.26}>
            {room.name}
          </Text>
          <Text position={[0, -0.03, 0.018]} fontSize={0.028} color="#22c55e" fontWeight="bold" maxWidth={0.26}>
            {room.value}
          </Text>
        </group>
      ))}
      {[-0.205, 0.205].map((x) => (
        <group key={`cascade-arrow-${x}`} position={[x, -0.025, 0.04]}>
          <mesh>
            <boxGeometry args={[0.08, 0.008, 0.006]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.76} />
          </mesh>
          <mesh position={[0.045, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.021, 0.045, 12]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.84} />
          </mesh>
        </group>
      ))}
      <Text position={[0, -0.21, 0.014]} fontSize={0.019} color="#bae6fd" maxWidth={1.14} textAlign="center">
        Tekanan bertingkat membantu arah aliran udara tetap terkendali.
      </Text>
    </VRPanel>
  );
}

function GmpOpeningBriefingPanel() {
  return (
    <VRPanel
      title="TUJUAN UTAMA"
      subtitle="Ruang Standar CPOB"
      variant="secondary"
      accent="cyan"
      position={[0, 1.94, BACK_WALL_Z + 0.14]}
      rotation={[0, 0, 0]}
      width={3.22}
      height={0.82}
    >
      <Text
        position={[-1.34, 0.06, 0.014]}
        fontSize={0.062}
        color="#e5f6ff"
        anchorX="left"
        anchorY="top"
        maxWidth={2.66}
        lineHeight={1.14}
      >
        1. Identifikasi elemen ruang bersih.
        {'\n'}2. Jelaskan fungsi CPOB/GMP.
      </Text>
      <Text
        position={[-1.34, -0.28, 0.014]}
        fontSize={0.04}
        color="#bae6fd"
        anchorX="left"
        anchorY="top"
        maxWidth={2.66}
        lineHeight={1.08}
      >
        Urutan: masuk, inspeksi, 12 aspek, checklist, tinjauan.
      </Text>
    </VRPanel>
  );
}

function SolidCleanroomEnvelope() {
  const frontSegmentWidth = (ROOM_WIDTH - DOOR_WIDTH) / 2;
  const frontSegmentCenterX = DOOR_WIDTH / 2 + frontSegmentWidth / 2;
  const lintelHeight = 1.6;
  const lintelCenterY = 2.95;
  const frontWallCenterZ = HALF_ROOM_DEPTH + WALL_THICKNESS / 2;
  const backWallCenterZ = -HALF_ROOM_DEPTH - WALL_THICKNESS / 2;
  const leftWallCenterX = -HALF_ROOM_WIDTH - WALL_THICKNESS / 2;
  const rightWallCenterX = HALF_ROOM_WIDTH + WALL_THICKNESS / 2;

  return (
    <group>
      {/* Opaque master envelope for the reference cleanroom. The shared shell stays underneath for fixtures/coves. */}
      <mesh position={[0, -0.035, 0]} receiveShadow>
        <boxGeometry args={[ROOM_WIDTH + 0.08, 0.08, ROOM_DEPTH + 0.08]} />
        <meshStandardMaterial color={SOLID_FLOOR_COLOR} roughness={0.36} metalness={0.03} />
      </mesh>

      <mesh position={[0, 0.014, 0]} receiveShadow>
        <boxGeometry args={[ROOM_WIDTH - 0.36, 0.012, ROOM_DEPTH - 0.36]} />
        <meshStandardMaterial color="#d8e3e7" roughness={0.28} metalness={0.02} />
      </mesh>

      <mesh position={[0, ROOM_HEIGHT + WALL_THICKNESS / 2 - 0.015, 0]}>
        <boxGeometry args={[ROOM_WIDTH + 0.12, WALL_THICKNESS, ROOM_DEPTH + 0.12]} />
        <meshStandardMaterial color={SOLID_CEILING_COLOR} roughness={0.64} />
      </mesh>

      <mesh position={[0, ROOM_HEIGHT / 2, backWallCenterZ]}>
        <boxGeometry args={[ROOM_WIDTH + WALL_THICKNESS * 2, ROOM_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial color={SOLID_WALL_COLOR} roughness={0.68} />
      </mesh>

      <mesh position={[leftWallCenterX, ROOM_HEIGHT / 2, 0]}>
        <boxGeometry args={[WALL_THICKNESS, ROOM_HEIGHT, ROOM_DEPTH + WALL_THICKNESS * 2]} />
        <meshStandardMaterial color={SOLID_WALL_COLOR} roughness={0.68} />
      </mesh>

      <mesh position={[rightWallCenterX, ROOM_HEIGHT / 2, 0]}>
        <boxGeometry args={[WALL_THICKNESS, ROOM_HEIGHT, ROOM_DEPTH + WALL_THICKNESS * 2]} />
        <meshStandardMaterial color={SOLID_WALL_COLOR} roughness={0.68} />
      </mesh>

      <mesh position={[-frontSegmentCenterX, ROOM_HEIGHT / 2, frontWallCenterZ]}>
        <boxGeometry args={[frontSegmentWidth, ROOM_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial color={SOLID_WALL_COLOR} roughness={0.68} />
      </mesh>
      <mesh position={[frontSegmentCenterX, ROOM_HEIGHT / 2, frontWallCenterZ]}>
        <boxGeometry args={[frontSegmentWidth, ROOM_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial color={SOLID_WALL_COLOR} roughness={0.68} />
      </mesh>
      <mesh position={[0, lintelCenterY, frontWallCenterZ]}>
        <boxGeometry args={[DOOR_WIDTH, lintelHeight, WALL_THICKNESS]} />
        <meshStandardMaterial color={SOLID_WALL_COLOR} roughness={0.68} />
      </mesh>

      {[
        { key: 'back', position: [0, 0.085, -HALF_ROOM_DEPTH + 0.08], args: [ROOM_WIDTH - 0.28, 0.12, 0.04] },
        { key: 'front-left', position: [-2.9, 0.085, HALF_ROOM_DEPTH - 0.08], args: [3.05, 0.12, 0.04] },
        { key: 'front-right', position: [2.9, 0.085, HALF_ROOM_DEPTH - 0.08], args: [3.05, 0.12, 0.04] },
        { key: 'left', position: [-HALF_ROOM_WIDTH + 0.08, 0.085, 0], args: [0.04, 0.12, ROOM_DEPTH - 0.28] },
        { key: 'right', position: [HALF_ROOM_WIDTH - 0.08, 0.085, 0], args: [0.04, 0.12, ROOM_DEPTH - 0.28] },
      ].map((strip) => (
        <mesh key={`epoxy-cove-${strip.key}`} position={strip.position as [number, number, number]}>
          <boxGeometry args={strip.args as [number, number, number]} />
          <meshStandardMaterial color={SOLID_WALL_ACCENT} roughness={0.42} />
        </mesh>
      ))}
    </group>
  );
}

function GmpGuidedFlowPanel({ groups }: { groups: string[] }) {
  return (
    <VRPanel
      title="ALUR BELAJAR"
      subtitle="Amati -> putuskan -> dokumentasikan -> refleksikan"
      variant="secondary"
      accent="green"
      position={[0, 1.03, BACK_WALL_Z + 0.14]}
      rotation={[0, 0, 0]}
      width={3.02}
      height={0.54}
    >
      {groups.map((step, index) => {
        const x = -1.1 + index * 0.55;

        return (
        <group key={step} position={[x, 0.035, 0.014]}>
          <RoundedBox args={[0.48, 0.2, 0.018]} radius={0.03}>
            <meshStandardMaterial color={index < 2 ? '#14532d' : '#132238'} roughness={0.55} />
          </RoundedBox>
          <Text position={[0, 0.052, 0.018]} fontSize={0.033} color="#f8fafc" fontWeight="bold" maxWidth={0.4} textAlign="center">
            {index + 1}
          </Text>
          <Text position={[0, -0.04, 0.018]} fontSize={0.025} color="#cbd5e1" maxWidth={0.42} textAlign="center" lineHeight={1.05}>
            {step}
          </Text>
        </group>
        );
      })}
      <Text position={[0, -0.215, 0.014]} fontSize={0.026} color="#86efac" maxWidth={2.42} textAlign="center">
        Kompetensi: jelaskan kesiapan ruang sebagai sistem CPOB.
      </Text>
    </VRPanel>
  );
}

function LearningStepCue({ cue }: { cue: GmpStepCue }) {
  return (
    <group position={cue.position} rotation={[-Math.PI / 2, 0, cue.rotation]}>
      <RoundedBox args={[0.94, 0.42, 0.018]} radius={0.045}>
        <meshBasicMaterial color="#0f172a" transparent opacity={0.74} />
      </RoundedBox>
      <mesh position={[0, 0.22, 0.016]}>
        <boxGeometry args={[0.76, 0.026, 0.012]} />
        <meshBasicMaterial color={cue.color} transparent opacity={0.76} />
      </mesh>
      <Text position={[-0.36, 0.06, 0.026]} fontSize={0.07} color={cue.color} fontWeight="bold" anchorX="left" maxWidth={0.26}>
        {cue.step}
      </Text>
      <Text position={[-0.08, 0.07, 0.026]} fontSize={0.052} color="#f8fafc" fontWeight="bold" anchorX="left" maxWidth={0.58}>
        {cue.title}
      </Text>
      <Text position={[-0.08, -0.065, 0.026]} fontSize={0.034} color="#cbd5e1" anchorX="left" maxWidth={0.62}>
        {cue.subtitle}
      </Text>
    </group>
  );
}

function CleanroomVisualCues() {
  const flowArrows = [
    { label: 'PERSONEL', color: '#22d3ee', position: [-2.45, 0.072, 2.1] as [number, number, number], rotation: -0.18 },
    { label: 'MATERIAL', color: '#a7f3d0', position: [2.15, 0.074, 2.08] as [number, number, number], rotation: 0.18 },
  ];

  return (
    <group>
      {/* Low-poly visual cues only; these are static to keep Quest/WebXR performance stable. */}
      {LEARNING_STEP_CUES.map((cue) => (
        <LearningStepCue key={cue.step} cue={cue} />
      ))}

      {flowArrows.map((arrow) => (
        <group key={arrow.label} position={arrow.position} rotation={[-Math.PI / 2, 0, arrow.rotation]}>
          <mesh position={[0, 0, 0.004]}>
            <boxGeometry args={[1.05, 0.06, 0.012]} />
            <meshBasicMaterial color={arrow.color} transparent opacity={0.45} />
          </mesh>
          <mesh position={[0.56, 0, 0.006]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.11, 0.24, 16]} />
            <meshBasicMaterial color={arrow.color} transparent opacity={0.58} />
          </mesh>
          <Text position={[0, -0.18, 0.012]} fontSize={0.075} color={arrow.color} fontWeight="bold" maxWidth={0.95} textAlign="center">
            {arrow.label}
          </Text>
        </group>
      ))}

      <group position={[-3.15, 0.42, -2.86]}>
        <RoundedBox args={[0.58, 0.72, 0.42]} radius={0.04}>
          <meshStandardMaterial color="#e0f2fe" roughness={0.5} metalness={0.04} />
        </RoundedBox>
        <RoundedBox position={[0, 0.38, 0]} args={[0.66, 0.05, 0.5]} radius={0.025}>
          <meshStandardMaterial color="#38bdf8" roughness={0.38} />
        </RoundedBox>
        <Text position={[0, 0.02, 0.23]} fontSize={0.052} color="#0f172a" fontWeight="bold" maxWidth={0.48} textAlign="center">
          STASIUN BERSIH
        </Text>
      </group>

      <group position={[3.18, 0.45, -2.72]}>
        <mesh>
          <cylinderGeometry args={[0.22, 0.28, 0.72, 20]} />
          <meshStandardMaterial color="#0f766e" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.39, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.045, 20]} />
          <meshStandardMaterial color="#99f6e4" roughness={0.42} />
        </mesh>
        <Text position={[0, 0.78, 0.01]} fontSize={0.052} color="#ccfbf1" fontWeight="bold" maxWidth={0.68} textAlign="center">
          WADAH LIMBAH
        </Text>
      </group>

      <group position={[2.95, 1.32, BACK_WALL_Z + 0.08]}>
        <RoundedBox args={[1.2, 0.52, 0.035]} radius={0.035}>
          <meshStandardMaterial color="#172554" roughness={0.5} />
        </RoundedBox>
        <Text position={[-0.5, 0.15, 0.028]} fontSize={0.04} color="#bfdbfe" anchorX="left" fontWeight="bold" maxWidth={0.94}>
          TITIK CEK QA/QC
        </Text>
        <Text position={[-0.5, -0.04, 0.028]} fontSize={0.03} color="#e0f2fe" anchorX="left" maxWidth={0.94} lineHeight={1.12}>
          Tinjau status ruang, dokumentasi, dan line clearance sebelum operasi.
        </Text>
      </group>

      <group position={[-2.98, 1.08, BACK_WALL_Z + 0.08]}>
        <RoundedBox args={[1.18, 0.44, 0.035]} radius={0.035}>
          <meshStandardMaterial color="#14532d" roughness={0.5} />
        </RoundedBox>
        <Text position={[0, 0.09, 0.028]} fontSize={0.04} color="#dcfce7" fontWeight="bold" maxWidth={0.98} textAlign="center">
          STATUS BERSIH: SIAP
        </Text>
        <Text position={[0, -0.08, 0.028]} fontSize={0.027} color="#bbf7d0" maxWidth={0.96} textAlign="center">
          Sanitasi selesai - periksa ulang sebelum produksi.
        </Text>
      </group>
    </group>
  );
}

function GmpStandardRoomContent() {
  const [visited, setVisited] = useState<Set<string>>(() => new Set());
  const [checklistExpanded, setChecklistExpanded] = useState(false);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [completionStatus, setCompletionStatus] = useState<ProductionReviewStatus>('idle');
  const [blockedReason, setBlockedReason] = useState('');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [cpobContent, setCpobContent] = useState<CpobPanelContent>(FALLBACK_CPOB_PANEL_CONTENT);
  const [activeCpobKey, setActiveCpobKey] = useState(FALLBACK_CPOB_PANEL_CONTENT.items[0]?.cpob_key ?? '');
  const [activeLayout, setActiveLayout] = useState<VrSceneLayout>(gmpStandardRoomLayout);
  const [layoutSource, setLayoutSource] = useState<VrSceneLayoutSource>('local');
  const [layoutFetchStatus, setLayoutFetchStatus] = useState<VrSceneLayoutFetchStatus>('not_started');
  const [layoutFallbackReason, setLayoutFallbackReason] = useState('Waiting for remote layout check.');
  const [layoutValidationWarningCount, setLayoutValidationWarningCount] = useState(0);
  const sceneLifecycleTrackedRef = useRef(false);
  const inspectedHotspotsRef = useRef<Set<string>>(new Set());
  const completedChecklistItemsRef = useRef<Set<string>>(new Set());
  const completedStepsRef = useRef<Set<string>>(new Set());
  const reflectionOpenedRef = useRef(false);
  const reflectionAnswersRef = useRef<Set<string>>(new Set());
  const sceneCompletedRef = useRef(false);
  const qaHelperEnabled = useMemo(() => (
    import.meta.env.DEV
    && typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('qa') === '1'
  ), []);
  const layoutDebugEnabled = useMemo(() => {
    if (!import.meta.env.DEV || typeof window === 'undefined') return false;

    const params = new URLSearchParams(window.location.search);
    return params.get('qa') === '1' || params.get('debugLayout') === '1';
  }, []);
  const activeHotspots = useMemo(() => getRemoteHotspots(activeLayout), [activeLayout]);
  const activeContentKey = useMemo(() => getRemoteContentKey(activeLayout), [activeLayout]);
  const activeGuidedFlowGroups = useMemo(() => getRemoteGuidedFlowGroups(activeLayout), [activeLayout]);
  const activeRoomBounds = useMemo(() => getRemoteRoomBounds(activeLayout), [activeLayout]);

  const recordLearningEvent = useCallback((eventType: string, payload: GmpLearningPayload = {}) => {
    return sessionManager.trackEvent(eventType, {
      ...SCENE_EVENT_BASE,
      event_type: eventType,
      layout_source: layoutSource,
      layout_version: activeLayout.version,
      ...payload,
    });
  }, [activeLayout.version, layoutSource]);

  const trackStepOnce = useCallback((stepSlug: string, score: number, mistakeCount = 0) => {
    if (completedStepsRef.current.has(stepSlug)) return;
    completedStepsRef.current.add(stepSlug);
    void sessionManager.trackStepComplete(stepSlug, score, mistakeCount);
  }, []);

  const visitedAllHotspots = activeHotspots.every((hotspot) => visited.has(hotspot.id));
  const canFinish = visitedAllHotspots && reflectionCompleted;
  const checklistItems = useMemo(() => [
    { id: 'floor-wall', label: 'Inspeksi lantai dan dinding mudah dibersihkan', completed: visited.has('floor-surface') && visited.has('wall-surface') },
    { id: 'coved-corners', label: 'Kenali fungsi sudut lengkung', completed: visited.has('coved-corner') },
    { id: 'hvac', label: 'Amati jalur udara suplai dan balik', completed: visited.has('hvac-supply') && visited.has('return-grille') },
    { id: 'pressure', label: 'Baca tekanan dan kaskade ruang', completed: visited.has('pressure-gauge') && visited.has('pressure-cascade') },
    { id: 'entry-status', label: 'Cek akses dan label status ruang', completed: visited.has('door-airlock') && visited.has('room-signage') },
    { id: 'equipment', label: 'Tinjau kesiapan peralatan', completed: visited.has('equipment-readiness') },
    { id: 'line-clearance', label: 'Lengkapi cek line clearance', completed: visited.has('line-clearance') },
    { id: 'mini-review', label: 'Jelaskan hubungan antar elemen', completed: reflectionCompleted },
  ], [reflectionCompleted, visited]);
  const readinessChecklistCompleted = checklistItems
    .filter((item) => item.id !== 'mini-review')
    .every((item) => item.completed);

  useEffect(() => {
    let cancelled = false;

    async function loadRemoteSceneLayout() {
      const result = await fetchVrSceneLayoutResult(SCENE_SLUG);

      if (cancelled) return;

      setLayoutSource(result.source);
      setLayoutFetchStatus(result.fetchStatus);
      setLayoutFallbackReason(result.reason);
      setLayoutValidationWarningCount(result.validationWarnings.length);

      if (result.layout) {
        setActiveLayout(result.layout);
      }
    }

    void loadRemoteSceneLayout();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadDynamicContent() {
      try {
        const response = await SceneContentService.getSceneContent(SCENE_SLUG, 'id', activeContentKey);
        const normalized = normalizeCpobPanelContent(response);
        if (!cancelled && normalized) {
          setCpobContent(normalized);
          setActiveCpobKey((current) => (
            normalized.items.some((item) => item.cpob_key === current)
              ? current
              : normalized.items[0]?.cpob_key ?? ''
          ));
        }
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn('[GMP Standard Room] Using local CPOB content fallback.', error);
        }
      }
    }

    void loadDynamicContent();

    return () => {
      cancelled = true;
    };
  }, [activeContentKey]);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    const intervalId = window.setInterval(() => {
      if (cancelled || sceneLifecycleTrackedRef.current) return;

      attempts += 1;
      const currentSession = sessionManager.getCurrentSession();
      if (currentSession.sceneSlug !== SCENE_SLUG || !currentSession.sessionId) {
        if (attempts > 50) {
          window.clearInterval(intervalId);
        }
        return;
      }

      sceneLifecycleTrackedRef.current = true;
      void recordLearningEvent('scene_loaded', {
        learning_event_name: 'gmp_standard_room.scene_loaded',
        device_mode: currentSession.mode,
        sync_status: currentSession.syncStatus,
      });
      void recordLearningEvent('briefing_viewed', {
        learning_event_name: 'gmp_standard_room.vira_briefing_completed',
        briefing_id: 'vira-opening-briefing',
        student_action: 'view_vira_briefing',
      });
      window.clearInterval(intervalId);
    }, 200);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [recordLearningEvent]);

  useEffect(() => {
    checklistItems.forEach((item) => {
      if (!item.completed || completedChecklistItemsRef.current.has(item.id)) return;
      completedChecklistItemsRef.current.add(item.id);
      void recordLearningEvent('checklist_item_completed', {
        learning_event_name: item.id === 'mini-review'
          ? 'gmp_standard_room.mini_review_passed'
          : 'gmp_standard_room.checklist_item_completed',
        checklist_item_key: item.id,
        checklist_item_title: item.label,
        student_action: 'complete_readiness_checklist_item',
      });
    });
  }, [checklistItems, recordLearningEvent]);

  useEffect(() => {
    if (visitedAllHotspots) {
      trackStepOnce('inspect-room', 50);
    }
  }, [trackStepOnce, visitedAllHotspots]);

  useEffect(() => {
    if (readinessChecklistCompleted) {
      trackStepOnce('readiness-checklist', 30);
    }
  }, [readinessChecklistCompleted, trackStepOnce]);

  useEffect(() => {
    if (visitedAllHotspots && !reflectionCompleted && !reflectionOpenedRef.current) {
      reflectionOpenedRef.current = true;
      void recordLearningEvent('mini_review_opened', {
        learning_event_name: 'gmp_standard_room.mini_review_opened',
        student_action: 'open_mini_review',
      });
    }
  }, [recordLearningEvent, reflectionCompleted, visitedAllHotspots]);

  const handleHotspotOpen = useCallback((id: string) => {
    const hotspot = activeHotspots.find((item) => item.id === id);
    if (hotspot && !inspectedHotspotsRef.current.has(id)) {
      inspectedHotspotsRef.current.add(id);
      void recordLearningEvent('hotspot_inspected', {
        learning_event_name: hotspot.eventName,
        element_id: hotspot.id,
        element_title: hotspot.title,
        hotspot_id: hotspot.id,
        hotspot_title: hotspot.title,
        student_action: 'open_hotspot_panel',
      });
    }

    setVisited((current) => {
      const next = new Set(current);
      next.add(id);
      return next;
    });
    setCompletionStatus('idle');
    setBlockedReason('');
  }, [activeHotspots, recordLearningEvent]);

  const handleOpenNextHotspot = useCallback(() => {
    const nextHotspot = activeHotspots.find((hotspot) => !visited.has(hotspot.id));

    if (nextHotspot) {
      setChecklistExpanded(true);
      setActiveHotspotId(nextHotspot.id);
      handleHotspotOpen(nextHotspot.id);
      return;
    }

    setActiveHotspotId(null);
    setChecklistExpanded(true);
    if (!reflectionCompleted) {
      setBlockedReason('Mini review siap. Pilih jawaban yang menjelaskan hubungan elemen ruang CPOB.');
      return;
    }

    setBlockedReason('Tinjauan akhir siap. Tekan tombol selesai untuk menyimpan bukti belajar.');
  }, [activeHotspots, handleHotspotOpen, reflectionCompleted, visited]);

  const handleQaCompleteHotspots = useCallback(() => {
    activeHotspots.forEach((hotspot) => handleHotspotOpen(hotspot.id));
    setActiveHotspotId(null);
    setChecklistExpanded(true);
  }, [activeHotspots, handleHotspotOpen]);

  const handleReflectionAnswered = (_answer: string, isCorrect: boolean) => {
    if (!reflectionAnswersRef.current.has(_answer)) {
      reflectionAnswersRef.current.add(_answer);
      void recordLearningEvent('mini_review_answered', {
        learning_event_name: 'gmp_standard_room.mini_review_answered',
        answer_key: _answer,
        is_correct: isCorrect,
        student_action: 'answer_mini_review',
      });
    }

    if (!isCorrect) {
      void sessionManager.trackMistake('gmp_standard_room.mini_review_incorrect', 'mini-review', 5);
      setCompletionStatus('error');
      setBlockedReason('Coba lagi: hubungkan permukaan, airflow, tekanan, akses, dan checklist sebagai satu sistem CPOB/GMP.');
      return;
    }

    setReflectionCompleted(true);
    void recordLearningEvent('reflection_completed', {
      learning_event_name: 'gmp_standard_room.mini_review_passed',
      answer_key: _answer,
      student_action: 'complete_mini_review',
    });
    trackStepOnce('mini-review', 20);
    setCompletionStatus('idle');
    setBlockedReason('');
  };

  const handleMarkReviewed = async () => {
    if (!canFinish) {
      setCompletionStatus('error');
      setBlockedReason(
        !visitedAllHotspots
          ? 'Buka semua hotspot agar bukti observasi lengkap.'
          : 'Selesaikan mini review untuk menjelaskan prinsip CPOB/GMP.',
      );
      return;
    }

    if (sceneCompletedRef.current) {
      setCompletionStatus('success');
      setBlockedReason('');
      return;
    }

    sceneCompletedRef.current = true;
    await recordLearningEvent('scene_completed', {
      learning_event_name: 'gmp_standard_room.scene_completed',
      student_action: 'finish_gmp_standard_room',
      completion_state: {
        visited_hotspots: Array.from(visited),
        checklist_completed: readinessChecklistCompleted,
        reflection_completed: reflectionCompleted,
      },
    });

    await sessionManager.completeCurrentScene({
      completion_type: 'gmp_standard_room_learning_evidence',
      badge_suggestion: 'GMP Room Explorer',
      visited_hotspots: Array.from(visited),
      total_hotspots: activeHotspots.length,
      total_hotspots_visited: visited.size,
      checklist_items_completed: checklistItems
        .filter((item) => item.completed)
        .map((item) => item.id),
      checklist_completed: readinessChecklistCompleted,
      reflection_completed: reflectionCompleted,
      learning_event_names: activeHotspots.map((hotspot) => hotspot.eventName),
      learning_outcome: 'Identify and explain cleanroom design elements that support GMP implementation in pharmaceutical production areas.',
    });

    setCompletionStatus('success');
    setBlockedReason('');
  };

  const handleReset = () => {
    setVisited(new Set());
    setReflectionCompleted(false);
    setCompletionStatus('idle');
    setBlockedReason('');
    setChecklistExpanded(false);
    setActiveHotspotId(null);
    inspectedHotspotsRef.current.clear();
    completedChecklistItemsRef.current.clear();
    completedStepsRef.current.clear();
    reflectionOpenedRef.current = false;
    reflectionAnswersRef.current.clear();
    sceneCompletedRef.current = false;
  };

  const checklistActionLabel = !visitedAllHotspots
    ? 'CEK LANJUT'
    : !reflectionCompleted
      ? 'MINI REVIEW'
      : 'TINJAU';
  const checklistActions = [
    { id: 'next-inspection', label: checklistActionLabel, onClick: handleOpenNextHotspot, active: !visitedAllHotspots || !reflectionCompleted },
    { id: 'reset', label: 'ULANGI', onClick: handleReset },
  ];

  return (
    <group>
      <CleanroomShell
        width={ROOM_WIDTH}
        depth={ROOM_DEPTH}
        height={ROOM_HEIGHT}
        roomName="GMP STANDARD ROOM / RUANG STANDAR CPOB"
        roomClass="AREA PRODUKSI TERKENDALI"
        covedCornerRadius={0.14}
        wallCeilingCoveRadius={0.14}
        wallWallCoveRadius={0.14}
        covedCornerColor="#e8f0f2"
        covedCornerSegments={8}
        doorOpenings={[{ wall: 'front', center: 0, width: 1.25, padding: 0.02 }]}
      >
        <SolidCleanroomEnvelope />
        <CleanroomRecessedLighting fixtures={CLEANROOM_RECESSED_LIGHTS} />
        <CleanroomHVAC width={ROOM_WIDTH} depth={ROOM_DEPTH} height={ROOM_HEIGHT} showAirflow />
        <ProductionDoor
          label="AKSES TERKENDALI"
          subtitle="PERSONEL BERWENANG"
          statusLabel="SIAP"
          status="ready"
          position={[0, 1.05, FRONT_WALL_Z + 0.02]}
          onClick={() => handleHotspotOpen('door-airlock')}
        />
        <GmpOpeningBriefingPanel />
        <GmpGuidedFlowPanel groups={activeGuidedFlowGroups} />
        <CleanroomVisualCues />
        <CleanroomInstrumentPanel
          title="STATUS RUANG"
          subtitle="Status belajar ruang CPOB"
          footerText="Nilai simulasi untuk latihan membaca kesiapan ruang."
          position={[-3.42, 1.52, 2.62]}
          rotation={[0, Math.PI, 0]}
          metrics={[
            { label: 'DP', value: '+20 Pa', status: 'normal' },
            { label: 'TEMP', value: '22.5 C', status: 'normal' },
            { label: 'RH', value: '45%', status: 'normal' },
            { label: 'STATUS', value: 'SIAP', status: 'normal' },
          ]}
        />
        <CleanroomPressureMonitorSetV2
          roomName="RUANG PROSES"
          pressurePa={20}
          targetMin={10}
          targetMax={25}
          placement="right-of-door"
          position={PRESSURE_MONITOR_PLACEMENT.position}
          rotation={PRESSURE_MONITOR_PLACEMENT.rotation}
          showHotspot={false}
        />
        <PressureCascadeLearningPanel />
        <CpobAspectsGridPanel
          content={cpobContent}
          activeKey={activeCpobKey}
          onSelect={setActiveCpobKey}
        />
        <group position={[0, 0, -0.82]} scale={[0.88, 0.88, 0.88]}>
          <MachineBase modeLabel="GMP" stateLabel="SIAP" alarmLabel="AMAN" />
        </group>

        <ProductionChecklistPanel
          items={checklistItems}
          isExpanded={checklistExpanded}
          onToggleExpanded={() => setChecklistExpanded((value) => !value)}
          actions={checklistActions}
          titlePrefix="CEK CPOB"
          expandedSubtitle="Bukti inspeksi terpandu"
          collapsedSubtitle="Buka cek kesiapan"
          position={[-4.18, 1.46, 0.45]}
          rotation={[0, Math.PI / 2, 0]}
          orientationMode="manual"
          collapsedVisibleCount={8}
        />
        {(visitedAllHotspots || reflectionCompleted || completionStatus !== 'idle') && (
          <ProductionCompletionPanel
            canFinish={canFinish}
            status={completionStatus}
            statusText={completionStatus === 'success' ? 'Bagus. Dasar ruang CPOB siap untuk Production Path.' : 'Siap untuk tinjauan ruang CPOB.'}
            reasonText={blockedReason || 'Lengkapi observasi, checklist, dan mini review sebagai bukti belajar.'}
            onFinish={handleMarkReviewed}
            title="TINJAUAN AKHIR"
            subtitle="Fondasi Ruang CPOB"
            position={[2.75, 1.22, -1.24]}
            rotation={[0, 0, 0]}
            orientationMode="billboard"
            labels={{
              blocked: 'PERLU CEK',
              success: 'SELESAI',
              error: 'CEK ULANG',
              idle: 'TANDAI',
              readyBadge: 'SIAP',
              reviewBadge: 'TINJAU',
            }}
          />
        )}

        {activeHotspotId === null && visitedAllHotspots && !reflectionCompleted && (
          <ProductionReflectionPanel onAnswered={handleReflectionAnswered} />
        )}

        {qaHelperEnabled && (
          <GmpQaHelperPanel
            visitedCount={visited.size}
            totalHotspots={activeHotspots.length}
            reflectionCompleted={reflectionCompleted}
            canFinish={canFinish}
            onOpenNextHotspot={handleOpenNextHotspot}
            onCompleteHotspots={handleQaCompleteHotspots}
            onWrongAnswer={() => handleReflectionAnswered('A', false)}
            onCorrectAnswer={() => handleReflectionAnswered('B', true)}
            onCompleteScene={handleMarkReviewed}
          />
        )}

        {layoutDebugEnabled && (
          <GmpLayoutSourceIndicator
            source={layoutSource}
            sceneSlug={activeLayout.sceneSlug}
            contentKey={activeContentKey}
            version={activeLayout.version}
            fetchStatus={layoutFetchStatus}
            reason={layoutFallbackReason}
            validationWarningCount={layoutValidationWarningCount}
          />
        )}

        {activeHotspots.map((hotspot) => (
          <ProductionHotspot
            key={hotspot.id}
            id={hotspot.id}
            sceneId={SCENE_SLUG}
            title={hotspot.title}
            subtitle={hotspot.subtitle}
            shortText={hotspot.shortText}
            riskText={hotspot.riskText}
            position={hotspot.position}
            panelOffset={hotspot.panelOffset}
            panelPlacement={hotspot.panelPlacement}
            panelLayout="educational"
            panelScale={hotspot.panelScale ?? 1.03}
            minScale={0.98}
            maxScale={1.14}
            roomBounds={activeRoomBounds}
            markerScale={hotspot.markerScale}
            activeHotspotId={activeHotspotId}
            onActiveChange={setActiveHotspotId}
            visited={visited.has(hotspot.id)}
            onOpen={handleHotspotOpen}
          />
        ))}

        <TeleportPoint id="gmp-room-entry" position={[0, 0, 2.88]} label="" size={0.4} facingDirection={Math.PI} />
        <ReadableLabel text="01 Mulai Di Sini" variant="small" position={[0, 0.78, 2.88]} orientation="billboard" showAnchorDot />
        <TeleportPoint id="gmp-room-equipment" position={[0, 0, 1.08]} label="" size={0.4} facingDirection={Math.PI} />
        <ReadableLabel text="03 Pulau Peralatan" variant="small" position={[0, 0.78, 1.08]} orientation="billboard" showAnchorDot />
        <TeleportPoint id="gmp-room-panels" position={[-3.25, 0, 1.62]} label="" size={0.4} facingDirection={Math.PI / 2} />
        <ReadableLabel text="02 Monitor Status" variant="small" position={[-3.25, 0.78, 1.62]} orientation="billboard" showAnchorDot />
        <TeleportPoint id="gmp-room-review" position={[3.08, 0, -1.12]} label="" size={0.4} facingDirection={-Math.PI / 2} />
        <ReadableLabel text="05 Tinjauan Mini" variant="small" position={[3.08, 0.78, -1.12]} orientation="billboard" showAnchorDot />

        <ReadableLabel
          text="FONDASI CPOB"
          variant="floor"
          position={[2.72, 0.055, 1.88]}
          orientation="floor"
          backgroundColor="#16a34a"
          backgroundOpacity={0.16}
          fontSize={0.06}
          maxWidth={0.78}
        />
      </CleanroomShell>

      <ContactShadows position={[0, 0.01, 0]} opacity={0.22} scale={12} blur={2.2} far={4} frames={1} resolution={256} />
    </group>
  );
}

function GmpLayoutSourceIndicator({
  source,
  sceneSlug,
  contentKey,
  version,
  fetchStatus,
  reason,
  validationWarningCount,
}: {
  source: VrSceneLayoutSource;
  sceneSlug: string;
  contentKey: string;
  version: string;
  fetchStatus: VrSceneLayoutFetchStatus;
  reason: string;
  validationWarningCount: number;
}) {
  const isRemote = source === 'remote';
  const sourceLabel = isRemote ? 'REMOTE' : 'LOCAL FALLBACK';
  const reasonLabel = source === 'remote_invalid_fallback'
    ? 'remote layout invalid'
    : source === 'remote_failed_fallback'
      ? 'remote fetch failed'
      : reason;

  return (
    <Html fullscreen>
      <div
        style={{
          position: 'absolute',
          top: 92,
          right: 18,
          width: 270,
          padding: 12,
          borderRadius: 12,
          border: `1px solid ${isRemote ? 'rgba(52, 211, 153, 0.45)' : 'rgba(251, 191, 36, 0.45)'}`,
          background: 'rgba(2, 6, 23, 0.78)',
          color: '#e2e8f0',
          fontFamily: 'Inter, system-ui, sans-serif',
          pointerEvents: 'none',
          zIndex: 1000001,
          boxShadow: '0 16px 40px rgba(15, 23, 42, 0.24)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <span style={{ color: '#94a3b8', fontSize: 10, fontWeight: 900, letterSpacing: 1.4 }}>
            LAYOUT SOURCE
          </span>
          <span
            style={{
              borderRadius: 999,
              padding: '3px 8px',
              background: isRemote ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
              color: isRemote ? '#6ee7b7' : '#fde68a',
              fontSize: 10,
              fontWeight: 900,
              letterSpacing: 1.2,
            }}
          >
            {sourceLabel}
          </span>
        </div>
        <div style={{ marginTop: 8, display: 'grid', gap: 4, fontSize: 11, lineHeight: 1.35 }}>
          <div><strong>Scene:</strong> {sceneSlug}</div>
          <div><strong>Version:</strong> {version}</div>
          <div><strong>Content:</strong> {contentKey}</div>
          <div><strong>Status:</strong> {fetchStatus}</div>
          <div><strong>Warnings:</strong> {validationWarningCount}</div>
          {!isRemote && (
            <div style={{ color: '#fde68a' }}>
              <strong>Reason:</strong> {reasonLabel}
            </div>
          )}
        </div>
      </div>
    </Html>
  );
}

function GmpQaHelperPanel({
  visitedCount,
  totalHotspots,
  reflectionCompleted,
  canFinish,
  onOpenNextHotspot,
  onCompleteHotspots,
  onWrongAnswer,
  onCorrectAnswer,
  onCompleteScene,
}: {
  visitedCount: number;
  totalHotspots: number;
  reflectionCompleted: boolean;
  canFinish: boolean;
  onOpenNextHotspot: () => void;
  onCompleteHotspots: () => void;
  onWrongAnswer: () => void;
  onCorrectAnswer: () => void;
  onCompleteScene: () => void | Promise<void>;
}) {
  const reviewReady = visitedCount >= totalHotspots;
  const buttonStyle: React.CSSProperties = {
    border: '1px solid rgba(125, 211, 252, 0.45)',
    background: 'rgba(15, 23, 42, 0.92)',
    color: '#e0f2fe',
    borderRadius: 8,
    padding: '7px 10px',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
  };
  const disabledButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    cursor: 'not-allowed',
    color: '#94a3b8',
    background: 'rgba(51, 65, 85, 0.78)',
    borderColor: 'rgba(148, 163, 184, 0.24)',
  };

  return (
    <Html fullscreen>
      <div
        style={{
          position: 'absolute',
          top: 92,
          left: 18,
          width: 238,
          padding: 12,
          borderRadius: 12,
          border: '1px solid rgba(34, 211, 238, 0.35)',
          background: 'rgba(2, 6, 23, 0.78)',
          color: '#e2e8f0',
          fontFamily: 'Inter, system-ui, sans-serif',
          pointerEvents: 'auto',
          zIndex: 1000002,
          boxShadow: '0 16px 40px rgba(15, 23, 42, 0.28)',
        }}
      >
        <div style={{ color: '#67e8f9', fontSize: 11, fontWeight: 800, letterSpacing: 1.2 }}>
          DEV QA - GMP ROOM
        </div>
        <div style={{ marginTop: 6, fontSize: 12, lineHeight: 1.35 }}>
          Hotspot {visitedCount}/{totalHotspots} | Mini review {reflectionCompleted ? 'selesai' : 'belum'}
        </div>
        <div style={{ display: 'grid', gap: 7, marginTop: 10 }}>
          <button type="button" style={buttonStyle} onClick={onOpenNextHotspot}>Buka hotspot berikutnya</button>
          <button type="button" style={buttonStyle} onClick={onCompleteHotspots}>Lengkapi semua hotspot</button>
          <button type="button" style={reviewReady ? buttonStyle : disabledButtonStyle} disabled={!reviewReady} onClick={onWrongAnswer}>Jawab salah mini-review</button>
          <button type="button" style={reviewReady ? buttonStyle : disabledButtonStyle} disabled={!reviewReady} onClick={onCorrectAnswer}>Jawab benar mini-review</button>
          <button
            type="button"
            style={{ ...buttonStyle, background: canFinish ? 'rgba(20, 83, 45, 0.94)' : 'rgba(71, 85, 105, 0.88)' }}
            disabled={!canFinish}
            onClick={() => { void onCompleteScene(); }}
          >
            Selesaikan scene
          </button>
        </div>
      </div>
    </Html>
  );
}

function CpobAspectsGridPanel({
  content,
  activeKey,
  onSelect,
}: {
  content: CpobPanelContent;
  activeKey: string;
  onSelect: (key: string) => void;
}) {
  const activeItem = content.items.find((item) => item.cpob_key === activeKey) ?? content.items[0];

  return (
    <VRPanel
      title={content.title}
      subtitle={content.subtitle || 'Dynamic CMS content with local fallback'}
      variant="secondary"
      accent="cyan"
      position={[3.55, 1.82, 1.18]}
      rotation={[0, 0, 0]}
      orientationMode="billboard"
      width={2.34}
      height={1.68}
    >
      <Text position={[-1.0, 0.57, 0.014]} fontSize={0.029} color="#bae6fd" anchorX="left" maxWidth={1.92} lineHeight={1.12}>
        {content.body || 'Pilih aspek untuk ringkasan dan lokasi observasi.'}
      </Text>

      {content.items.slice(0, 12).map((item, index) => {
        const column = index % 3;
        const row = Math.floor(index / 3);
        const x = -0.7 + column * 0.7;
        const y = 0.34 - row * 0.18;
        const selected = item.cpob_key === activeItem.cpob_key;

        return (
          <group
            key={item.cpob_key}
            position={[x, y, 0.018]}
            onClick={() => onSelect(item.cpob_key)}
            userData={{ interactive: true, onClick: () => onSelect(item.cpob_key) }}
          >
            <RoundedBox args={[0.62, 0.145, 0.022]} radius={0.025}>
              <meshStandardMaterial color={selected ? '#075985' : '#162033'} roughness={0.48} />
            </RoundedBox>
            <Text position={[-0.27, 0.03, 0.019]} fontSize={0.021} color="#e5f6ff" anchorX="left" maxWidth={0.53} fontWeight="bold">
              {`${item.number}. ${item.title}`}
            </Text>
          </group>
        );
      })}

      {activeItem && (
        <group position={[0, -0.53, 0.018]}>
          <RoundedBox args={[1.94, 0.36, 0.022]} radius={0.03}>
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </RoundedBox>
          <Text position={[-0.88, 0.125, 0.019]} fontSize={0.033} color="#f8fafc" anchorX="left" maxWidth={1.76} fontWeight="bold">
            {activeItem.title}
          </Text>
          <Text position={[-0.88, 0.005, 0.019]} fontSize={0.025} color="#cbd5e1" anchorX="left" maxWidth={1.76} lineHeight={1.1}>
            {activeItem.description}
          </Text>
          <Text position={[-0.88, -0.14, 0.019]} fontSize={0.023} color="#7dd3fc" anchorX="left" maxWidth={1.76} lineHeight={1.06}>
            {`Lokasi: ${activeItem.location_hint}`}
          </Text>
        </group>
      )}

      <Text position={[0.82, -0.75, 0.014]} fontSize={0.02} color="#64748b" anchorX="right" maxWidth={0.96}>
        {content.source === 'backend' ? 'CMS' : 'Fallback'}
      </Text>
    </VRPanel>
  );
}

function ProductionReflectionPanel({
  onAnswered,
}: {
  onAnswered: (answer: string, isCorrect: boolean) => void;
}) {
  const OPTIONS = [
    { key: 'A', label: 'A. Hanya mesin yang menentukan kesiapan ruang.' },
    { key: 'B', label: 'B. Permukaan, airflow, tekanan, akses, dan checklist bekerja sebagai satu sistem.' },
    { key: 'C', label: 'C. Signage dapat menggantikan pemantauan tekanan.' },
  ];

  return (
    <VRPanel
      title="Tinjauan Mini"
      subtitle="Pilih penjelasan paling tepat tentang Ruang Standar CPOB."
      variant="secondary"
      accent="green"
      position={[3.92, 1.5, -1.2]}
      rotation={[0, -Math.PI / 2, 0]}
      width={2.28}
      height={1.28}
    >
      {OPTIONS.map((option, index) => {
        const y = 0.25 - index * 0.22;
        const isCorrect = option.key === 'B';
        return (
          <Interactive key={option.key} onSelect={() => onAnswered(option.key, isCorrect)}>
            <group
              position={[0, y, 0.012]}
              onClick={() => onAnswered(option.key, isCorrect)}
              userData={{ interactive: true, onClick: () => onAnswered(option.key, isCorrect) }}
            >
              <RoundedBox args={[2.02, 0.22, 0.024]} radius={0.035}>
                <meshStandardMaterial color="#162033" roughness={0.48} />
              </RoundedBox>
              <Text position={[-0.92, 0, 0.02]} fontSize={0.034} color="#e5eefb" anchorX="left" maxWidth={1.78}>
                {option.label}
              </Text>
            </group>
          </Interactive>
        );
      })}
      <Text position={[0, -0.49, 0.014]} fontSize={0.027} color="#bae6fd" maxWidth={1.86} textAlign="center">
        Bukti belajar: Fondasi Ruang CPOB. Lanjutkan ke Production Path setelah readiness terpenuhi.
      </Text>
    </VRPanel>
  );
}

export default function GmpStandardRoomScene() {
  return (
    <ProductionSceneWrapper cameraPosition={[0, 1.72, 3.36]} enableOrbitControls={false} environmentFile="/assets/environment/potsdamer_platz_1k.hdr">
      <Suspense fallback={null}>
        <GmpStandardRoomContent />
      </Suspense>
    </ProductionSceneWrapper>
  );
}
