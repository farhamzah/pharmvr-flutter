import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import type { ChecklistAction, ChecklistItem } from '../shared/learning/StandardChecklistPanel';
import VRPanel from './VRPanel';
import type { Vector3Tuple } from './types';
import { vrUiTokens } from './uiTokens';

type ProductionChecklistPanelProps = {
  items: ChecklistItem[];
  isExpanded: boolean;
  onToggleExpanded: () => void;
  actions?: ChecklistAction[];
  titlePrefix?: string;
  expandedSubtitle?: string;
  collapsedSubtitle?: string;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  orientationMode?: 'manual' | 'billboard' | 'wall';
  collapsedVisibleCount?: number;
};

export const ProductionChecklistPanel: React.FC<ProductionChecklistPanelProps> = ({
  items,
  isExpanded,
  onToggleExpanded,
  actions = [],
  titlePrefix = 'KIT DEMO',
  expandedSubtitle = 'Sandbox component review',
  collapsedSubtitle = 'Tap open to inspect',
  position = [-3.92, 1.35, 1.48],
  rotation = [0, Math.PI / 2, 0],
  orientationMode = 'manual',
  collapsedVisibleCount = 4,
}) => {
  const completedCount = items.filter((item) => item.completed).length;
  const title = `${titlePrefix} ${completedCount}/${items.length}`;
  const visibleItems = isExpanded ? items : items.slice(0, collapsedVisibleCount);
  const showsAllCollapsed = !isExpanded && visibleItems.length === items.length;
  const rowGap = items.length > 11 ? 0.072 : showsAllCollapsed ? 0.085 : 0.082;
  const itemFontSize = items.length > 11 ? 0.03 : 0.034;
  const panelHeight = isExpanded ? 1.16 : showsAllCollapsed ? 1.12 : 0.62;
  const listY = isExpanded ? 0.22 : showsAllCollapsed ? 0.2 : -0.075;

  const renderAction = (action: ChecklistAction, index: number, compact = false) => {
    const width = compact ? 0.48 : 0.4;
    const height = compact ? 0.1 : 0.085;
    return (
      <Interactive key={action.id || `${action.label}-${index}`} onSelect={action.onClick}>
        <group
          position={[0.44 - index * 0.44, compact ? 0.01 : -0.47, 0.014]}
          onClick={action.onClick}
          userData={{ interactive: true, onClick: action.onClick }}
        >
          <RoundedBox args={[width, height, 0.018]} radius={0.012}>
            <meshStandardMaterial color={action.active ? vrUiTokens.colors.cyanAccent : vrUiTokens.colors.panelBgSoft} roughness={0.45} />
          </RoundedBox>
          <Text position={[0, 0, 0.018]} fontSize={compact ? 0.023 : 0.02} color={vrUiTokens.colors.textPrimary} fontWeight="bold" maxWidth={width - 0.08}>
            {action.label}
          </Text>
        </group>
      </Interactive>
    );
  };

  return (
    <VRPanel
      title={title}
      subtitle={isExpanded ? expandedSubtitle : collapsedSubtitle}
      variant="checklist"
      accent={completedCount === items.length ? 'green' : 'cyan'}
      position={position}
      rotation={rotation}
      orientationMode={orientationMode}
      width={1.62}
      height={panelHeight}
    >
      {/* Toggle button — compact and consistent */}
      <Interactive onSelect={onToggleExpanded}>
        <group
          position={[0.55, isExpanded || showsAllCollapsed ? 0.38 : 0.12, 0.014]}
          onClick={onToggleExpanded}
          userData={{ interactive: true, onClick: onToggleExpanded }}
        >
          <RoundedBox args={[0.32, 0.08, 0.018]} radius={0.014}>
            <meshStandardMaterial color={vrUiTokens.colors.panelElevated} roughness={0.45} />
          </RoundedBox>
          <Text position={[0, 0, 0.018]} fontSize={0.023} color={vrUiTokens.colors.cyanAccent} fontWeight="bold">
            {isExpanded ? 'TUTUP' : 'BUKA'}
          </Text>
        </group>
      </Interactive>

      {/* Checklist items — readable VR text size */}
      <group position={[-0.66, listY, 0.014]}>
        {visibleItems.map((item, index) => (
          <group key={item.id} position={[0, -index * (isExpanded || showsAllCollapsed ? rowGap : 0.062), 0]}>
            <mesh>
              <circleGeometry args={[0.02, 14]} />
              <meshBasicMaterial color={item.completed ? vrUiTokens.colors.success : vrUiTokens.colors.muted} />
            </mesh>
            <Text
              position={[0.052, 0, 0.008]}
              fontSize={itemFontSize}
              color={item.completed ? '#d1fae5' : vrUiTokens.colors.textSecondary}
              anchorX="left"
              maxWidth={1.08}
              lineHeight={1.12}
            >
              {item.label}
            </Text>
          </group>
        ))}
      </group>

      {!isExpanded && items.length > visibleItems.length && (
        <Text position={[-0.66, -0.34, 0.014]} fontSize={0.027} color="#93c5fd" anchorX="left" maxWidth={0.95}>
          Buka panel untuk melihat semua item kesiapan.
        </Text>
      )}

      {isExpanded && actions.map((action, index) => renderAction(action, index))}
      {!isExpanded && actions.slice(0, 1).map((action, index) => renderAction(action, index, true))}
    </VRPanel>
  );
};

export default ProductionChecklistPanel;
