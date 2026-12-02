import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import type { Vector3Tuple } from './types';

export type ChecklistVariant = 'task' | 'facility';

export type ChecklistItem = {
  id: string;
  label: string;
  completed: boolean;
};

export type ChecklistAction = {
  id?: string;
  label: string;
  active?: boolean;
  onClick: () => void;
};

type StandardChecklistPanelProps = {
  title: string;
  items: ChecklistItem[];
  isExpanded?: boolean;
  onToggleExpanded?: () => void;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  variant?: ChecklistVariant;
  minimumRequired?: number;
  showProgressText?: boolean;
  actions?: ChecklistAction[];
  collapsedActions?: ChecklistAction[];
  expandedActions?: ChecklistAction[];
  columns?: number;
  forceCollapsed?: boolean;
  actionButtonWidth?: number;
  itemMaxWidth?: number;
  collapsedHeaderText?: string;
  expandedHeaderText?: string;
  completeEnough?: boolean;
  rowGap?: number;
  columnGap?: number;
  accentColor?: string;
  enableGaze?: boolean;
  width?: number;
  height?: number;
  fontSize?: number;
};

const VARIANT_DEFAULTS: Record<ChecklistVariant, {
  collapsedWidth: number;
  collapsedHeight: number;
  expandedWidth: number;
  expandedHeight: number;
  titleFontSize: number;
  itemFontSize: number;
  rowGap: number;
}> = {
  task: {
    collapsedWidth: 0.72,
    collapsedHeight: 0.2,
    expandedWidth: 0.84,
    expandedHeight: 0.72,
    titleFontSize: 0.022,
    itemFontSize: 0.017,
    rowGap: 0.061,
  },
  facility: {
    collapsedWidth: 0.92,
    collapsedHeight: 0.32,
    expandedWidth: 1.08,
    expandedHeight: 0.98,
    titleFontSize: 0.026,
    itemFontSize: 0.018,
    rowGap: 0.075,
  },
};

const SmallActionButton: React.FC<{
  label: string;
  active?: boolean;
  onClick: () => void;
  position: Vector3Tuple;
  enableGaze: boolean;
  width?: number;
}> = ({ label, active = false, onClick, position, enableGaze, width = 0.28 }) => {
  const interactiveUserData = enableGaze ? { interactive: true, onClick } : undefined;
  const labelFontSize = width >= 0.4 ? 0.016 : 0.018;

  return (
    <Interactive onSelect={onClick}>
      <group position={position} userData={interactiveUserData} onClick={onClick}>
        <RoundedBox args={[width, 0.07, 0.02]} radius={0.014}>
          <meshStandardMaterial color={active ? '#0ea5e9' : '#334155'} roughness={0.4} />
        </RoundedBox>
        <Text position={[0, 0, 0.02]} fontSize={labelFontSize} color="#ffffff" fontWeight="bold">
          {label}
        </Text>
      </group>
    </Interactive>
  );
};

export const StandardChecklistPanel: React.FC<StandardChecklistPanelProps> = ({
  title,
  items,
  isExpanded = false,
  onToggleExpanded,
  position = [-2.92, 1.18, 1.05],
  rotation = [0, Math.PI / 2, 0],
  variant = 'task',
  minimumRequired,
  showProgressText = true,
  actions = [],
  collapsedActions,
  expandedActions,
  columns = 1,
  forceCollapsed = false,
  actionButtonWidth = 0.28,
  itemMaxWidth,
  collapsedHeaderText,
  expandedHeaderText,
  completeEnough,
  rowGap,
  columnGap,
  accentColor = '#0ea5e9',
  enableGaze = true,
  width,
  height,
  fontSize,
}) => {
  const defaults = VARIANT_DEFAULTS[variant];
  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const isCompleteEnough = completeEnough ?? (
    typeof minimumRequired === 'number'
      ? completedCount >= minimumRequired
      : completedCount === totalCount
  );
  const progressLabel = minimumRequired
    ? `${title} ${completedCount}/${totalCount} | Min ${minimumRequired}`
    : `${title} ${completedCount}/${totalCount}`;
  const defaultDisplayTitle = showProgressText ? progressLabel : title;
  const collapsedTitle = collapsedHeaderText ?? defaultDisplayTitle;
  const expandedTitle = expandedHeaderText ?? defaultDisplayTitle;
  const expandedWidth = width ?? defaults.expandedWidth;
  const expandedHeight = height ?? defaults.expandedHeight;
  const collapsedWidth = width ?? defaults.collapsedWidth;
  const collapsedHeight = defaults.collapsedHeight;
  const titleFontSize = fontSize ?? defaults.titleFontSize;
  const itemFontSize = fontSize ? fontSize * 0.78 : defaults.itemFontSize;
  const canToggle = Boolean(onToggleExpanded);
  const shouldExpand = isExpanded && !forceCollapsed;
  const collapsedActionItems = collapsedActions ?? [];
  const expandedActionItems = expandedActions ?? actions;
  const normalizedColumns = Math.max(1, columns);
  const rowsPerColumn = Math.ceil(items.length / normalizedColumns);
  const itemRowGap = rowGap ?? defaults.rowGap;
  const itemColumnGap = columnGap ?? (expandedWidth - 0.22) / normalizedColumns;
  const itemTextMaxWidth = itemMaxWidth ?? Math.max(0.22, itemColumnGap - 0.08);
  const getActionPosition = (
    index: number,
    total: number,
    panelWidth: number,
    baseY: number,
    z: number
  ): Vector3Tuple => {
    const gap = 0.05;
    const maxPerRow = Math.max(1, Math.floor((panelWidth - 0.08) / (actionButtonWidth + gap)));
    const row = Math.floor(index / maxPerRow);
    const column = index % maxPerRow;
    const itemsInRow = Math.min(maxPerRow, total - row * maxPerRow);
    const x = (column - (itemsInRow - 1) / 2) * (actionButtonWidth + gap);
    return [x, baseY - row * 0.095, z];
  };

  if (!shouldExpand) {
    return (
      <group position={position} rotation={rotation}>
        <RoundedBox args={[collapsedWidth, collapsedHeight, 0.035]} radius={0.026}>
          <meshStandardMaterial color="#0f172a" transparent opacity={0.64} roughness={0.48} />
        </RoundedBox>
        <Text position={[0, collapsedHeight * 0.23, 0.031]} fontSize={titleFontSize} color="#e2e8f0" fontWeight="bold">
          {collapsedTitle}
        </Text>
        {[...(canToggle ? [{ id: 'toggle', label: 'OPEN', active: true, onClick: onToggleExpanded! }] : []), ...collapsedActionItems].map((action, index, allActions) => (
          <SmallActionButton
            key={action.id || `${action.label}-${index}`}
            label={action.label}
            active={action.active}
            onClick={action.onClick}
            position={getActionPosition(index, allActions.length, collapsedWidth, -collapsedHeight * 0.24, 0.036)}
            enableGaze={enableGaze}
            width={actionButtonWidth}
          />
        ))}
      </group>
    );
  }

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[expandedWidth, expandedHeight, 0.04]} radius={0.032}>
        <meshStandardMaterial color="#0f172a" transparent opacity={0.68} roughness={0.48} />
      </RoundedBox>
      <mesh position={[0, expandedHeight / 2 - 0.055, 0.032]}>
        <planeGeometry args={[expandedWidth - 0.08, 0.065]} />
        <meshBasicMaterial color={isCompleteEnough ? '#16a34a' : accentColor} />
      </mesh>
      <Text position={[-expandedWidth / 2 + 0.07, expandedHeight / 2 - 0.055, 0.048]} fontSize={titleFontSize * 0.95} color="#ffffff" fontWeight="bold" anchorX="left">
        {expandedTitle}
      </Text>
      {canToggle && (
        <SmallActionButton
          label="HIDE"
          onClick={onToggleExpanded!}
          position={[expandedWidth / 2 - 0.12, expandedHeight / 2 - 0.055, 0.05]}
          enableGaze={enableGaze}
          width={Math.min(actionButtonWidth, 0.28)}
        />
      )}

      <group position={[-expandedWidth / 2 + 0.1, expandedHeight / 2 - 0.16, 0.048]}>
        {items.map((item, index) => {
          const column = Math.floor(index / rowsPerColumn);
          const row = index % rowsPerColumn;

          return (
            <group key={item.id} position={[column * itemColumnGap, -row * itemRowGap, 0]}>
              <mesh>
                <circleGeometry args={[0.013, 12]} />
                <meshBasicMaterial color={item.completed ? '#22c55e' : '#64748b'} />
              </mesh>
              <Text position={[0.029, 0, 0.008]} fontSize={itemFontSize} color={item.completed ? '#d1fae5' : '#cbd5e1'} anchorX="left" maxWidth={itemTextMaxWidth}>
                {item.label}
              </Text>
            </group>
          );
        })}
      </group>

      {expandedActionItems.length > 0 && (
        <group position={[0, -expandedHeight / 2 + 0.07, 0.05]}>
          {expandedActionItems.map((action, index) => (
            <SmallActionButton
              key={action.id || `${action.label}-${index}`}
              label={action.label}
              active={action.active}
              onClick={action.onClick}
              position={getActionPosition(index, expandedActionItems.length, expandedWidth, 0, 0)}
              enableGaze={enableGaze}
              width={actionButtonWidth}
            />
          ))}
        </group>
      )}
    </group>
  );
};

export default StandardChecklistPanel;
