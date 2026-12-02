import React from 'react';
import StandardCleanroomShell from '../shared/layout/StandardCleanroomShell';
import CovedCorner from './CovedCorner';

export type CovedCornerDoorOpening = {
  wall: 'front' | 'back' | 'left' | 'right';
  center: number;
  width: number;
  padding?: number;
};

type CoveSegment = {
  wall: CovedCornerDoorOpening['wall'];
  center: number;
  length: number;
  capStart?: boolean;
  capEnd?: boolean;
};

type CleanroomShellProps = {
  width?: number;
  depth?: number;
  height?: number;
  roomName?: string;
  roomClass?: string;
  showCovedCorner?: boolean;
  showWallCeilingCove?: boolean;
  showWallWallCove?: boolean;
  covedCornerRadius?: number;
  wallCeilingCoveRadius?: number;
  wallWallCoveRadius?: number;
  covedCornerColor?: string;
  covedCornerSegments?: number;
  doorOpenings?: CovedCornerDoorOpening[];
  showSolidEnvelope?: boolean;
  showLights?: boolean;
  solidEnvelopeColor?: string;
  children?: React.ReactNode;
};

const MIN_COVE_SEGMENT_LENGTH = 0.24;

const createWallCoveSegments = (
  wall: CovedCornerDoorOpening['wall'],
  length: number,
  doorOpenings: CovedCornerDoorOpening[],
): CoveSegment[] => {
  const wallOpenings = doorOpenings
    .filter((opening) => opening.wall === wall)
    .map((opening) => {
      const halfOpening = opening.width / 2 + (opening.padding ?? 0.12);
      return {
        start: Math.max(-length / 2, opening.center - halfOpening),
        end: Math.min(length / 2, opening.center + halfOpening),
      };
    })
    .filter((opening) => opening.end > opening.start)
    .sort((a, b) => a.start - b.start);

  const segments: CoveSegment[] = [];
  let cursor = -length / 2;
  let cursorCameFromOpening = false;

  wallOpenings.forEach((opening) => {
    if (opening.start - cursor >= MIN_COVE_SEGMENT_LENGTH) {
      segments.push({
        wall,
        center: (cursor + opening.start) / 2,
        length: opening.start - cursor,
        capStart: cursorCameFromOpening,
        capEnd: true,
      });
    }
    cursor = Math.max(cursor, opening.end);
    cursorCameFromOpening = true;
  });

  if (length / 2 - cursor >= MIN_COVE_SEGMENT_LENGTH) {
    segments.push({
      wall,
      center: (cursor + length / 2) / 2,
      length: length / 2 - cursor,
      capStart: cursorCameFromOpening,
    });
  }

  return segments;
};

export const CleanroomShell: React.FC<CleanroomShellProps> = ({
  width = 8,
  depth = 6.4,
  height = 3.8,
  roomName = 'PRODUCTION KIT DEMO',
  roomClass = 'DEV SANDBOX - NOT A PRODUCTION MODULE',
  showCovedCorner = true,
  showWallCeilingCove = true,
  showWallWallCove = true,
  covedCornerRadius = 0.14,
  wallCeilingCoveRadius = 0.14,
  wallWallCoveRadius = 0.14,
  covedCornerColor = '#e8f0f2',
  covedCornerSegments = 8,
  doorOpenings = [{ wall: 'front', center: 0, width: 1.25, padding: 0.02 }],
  showSolidEnvelope = false,
  showLights = true,
  solidEnvelopeColor = '#eef4f5',
  children,
}) => {
  const halfW = width / 2;
  const halfD = depth / 2;
  const wallOffset = 0.01;
  const yOffset = 0.004;
  const safeSegments = Math.max(6, Math.min(8, Math.round(covedCornerSegments)));
  const wallCeilingHorizontalInset = wallWallCoveRadius;
  const wallCeilingWidth = Math.max(0.5, width - wallCeilingHorizontalInset * 2);
  const wallCeilingDepth = Math.max(0.5, depth - wallCeilingHorizontalInset * 2);
  const wallWallLength = Math.max(0.5, height - covedCornerRadius - wallCeilingCoveRadius);
  const wallWallCenterY = covedCornerRadius + wallWallLength / 2;
  const coveSegments = [
    ...createWallCoveSegments('back', width, doorOpenings),
    ...createWallCoveSegments('front', width, doorOpenings),
    ...createWallCoveSegments('left', depth, doorOpenings),
    ...createWallCoveSegments('right', depth, doorOpenings),
  ];

  const getSegmentTransform = (segment: CoveSegment): { position: [number, number, number]; rotation: [number, number, number] } => {
    switch (segment.wall) {
      case 'front':
        return {
          position: [segment.center, yOffset, halfD - wallOffset],
          rotation: [0, Math.PI, 0],
        };
      case 'left':
        return {
          position: [-halfW + wallOffset, yOffset, segment.center],
          rotation: [0, Math.PI / 2, 0],
        };
      case 'right':
        return {
          position: [halfW - wallOffset, yOffset, segment.center],
          rotation: [0, -Math.PI / 2, 0],
        };
      case 'back':
      default:
        return {
          position: [segment.center, yOffset, -halfD + wallOffset],
          rotation: [0, 0, 0],
        };
    }
  };

  return (
    <StandardCleanroomShell
      width={width}
      depth={depth}
      height={height}
      roomName={roomName}
      roomClass={roomClass}
      showCovedCorners={false}
      showHVAC={false}
      showLights={showLights}
      showMagnehelic={false}
      showThermohygrometer={false}
      showSolidEnvelope={showSolidEnvelope}
      solidEnvelopeColor={solidEnvelopeColor}
    >
      {showCovedCorner && (
        <>
          {coveSegments.map((segment) => {
            const transform = getSegmentTransform(segment);
            return (
              <CovedCorner
                key={`${segment.wall}-${segment.center.toFixed(2)}-${segment.length.toFixed(2)}`}
                type="floor-wall"
                length={segment.length}
                radius={covedCornerRadius}
                color={covedCornerColor}
                position={transform.position}
                rotation={transform.rotation}
                segments={safeSegments}
                capStart={segment.capStart}
                capEnd={segment.capEnd}
              />
            );
          })}
          {showWallCeilingCove && (
            <>
              <CovedCorner
                type="wall-ceiling"
                length={wallCeilingWidth}
                radius={wallCeilingCoveRadius}
                color={covedCornerColor}
                position={[0, height - yOffset, -halfD + wallOffset]}
                segments={safeSegments}
              />
              <CovedCorner
                type="wall-ceiling"
                length={wallCeilingWidth}
                radius={wallCeilingCoveRadius}
                color={covedCornerColor}
                position={[0, height - yOffset, halfD - wallOffset]}
                rotation={[0, Math.PI, 0]}
                segments={safeSegments}
              />
              <CovedCorner
                type="wall-ceiling"
                length={wallCeilingDepth}
                radius={wallCeilingCoveRadius}
                color={covedCornerColor}
                position={[-halfW + wallOffset, height - yOffset, 0]}
                rotation={[0, Math.PI / 2, 0]}
                segments={safeSegments}
              />
              <CovedCorner
                type="wall-ceiling"
                length={wallCeilingDepth}
                radius={wallCeilingCoveRadius}
                color={covedCornerColor}
                position={[halfW - wallOffset, height - yOffset, 0]}
                rotation={[0, -Math.PI / 2, 0]}
                segments={safeSegments}
              />
            </>
          )}
          {showWallWallCove && (
            <>
              <CovedCorner
                type="wall-wall"
                length={wallWallLength}
                radius={wallWallCoveRadius}
                color={covedCornerColor}
                position={[-halfW + wallOffset, wallWallCenterY, -halfD + wallOffset]}
                segments={safeSegments}
              />
              <CovedCorner
                type="wall-wall"
                length={wallWallLength}
                radius={wallWallCoveRadius}
                color={covedCornerColor}
                position={[halfW - wallOffset, wallWallCenterY, -halfD + wallOffset]}
                scale={[-1, 1, 1]}
                segments={safeSegments}
              />
              <CovedCorner
                type="wall-wall"
                length={wallWallLength}
                radius={wallWallCoveRadius}
                color={covedCornerColor}
                position={[-halfW + wallOffset, wallWallCenterY, halfD - wallOffset]}
                scale={[1, 1, -1]}
                segments={safeSegments}
              />
              <CovedCorner
                type="wall-wall"
                length={wallWallLength}
                radius={wallWallCoveRadius}
                color={covedCornerColor}
                position={[halfW - wallOffset, wallWallCenterY, halfD - wallOffset]}
                scale={[-1, 1, -1]}
                segments={safeSegments}
              />
            </>
          )}
        </>
      )}
      {children}
    </StandardCleanroomShell>
  );
};

export default CleanroomShell;
