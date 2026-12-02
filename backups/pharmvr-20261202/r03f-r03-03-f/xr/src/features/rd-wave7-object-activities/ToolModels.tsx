import { useEffect, useMemo, type ReactNode } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { ToolKind } from './scenePlans';

export type Point = [number, number, number];
const steel = '#afc2c8';
const navy = '#213d4b';
const teal = '#289291';
const amber = '#d0a670';
const blueGlass = '#88c7d0';

export function Solid({ at, size, color = steel }: { at: Point; size: Point; color?: string }) {
  return <mesh position={at}><boxGeometry args={size} /><meshStandardMaterial
    color={color} metalness={color === steel ? .48 : .12} roughness={.43} /></mesh>;
}

export function Round({ at, radius, height, color = steel, glass = false, rotation, bottom = radius }: {
  at: Point; radius: number; height: number; color?: string; glass?: boolean; rotation?: Point; bottom?: number;
}) {
  return <mesh position={at} rotation={rotation}>
    <cylinderGeometry args={[radius, bottom, height, 18]} />
    <meshStandardMaterial color={color} roughness={glass ? .14 : .38} metalness={glass ? .01 : .42}
      transparent={glass} opacity={glass ? .40 : 1} depthWrite={!glass} />
  </mesh>;
}

export function ToolTag({ text, at, width = .70, active = false }: {text: string; at: Point; width?: number; active?: boolean}) {
  const texture = useMemo(() => {
    const paper = document.createElement('canvas');
    paper.width = 320;
    paper.height = 58;
    const pen = paper.getContext('2d');
    if (pen) {
      pen.fillStyle = active ? '#5ed7ca' : '#203f4c';
      pen.fillRect(0, 0, paper.width, paper.height);
      pen.fillStyle = active ? '#12363c' : '#f1fafa';
      pen.font = '600 29px Segoe UI, sans-serif';
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.fillText(text, 160, 30, 305);
    }
    const map = new CanvasTexture(paper);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, [text, active]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={at}><planeGeometry args={[width, .122]} />
    <meshBasicMaterial map={texture} toneMapped={false} />
  </mesh>;
}

const axis: Point = [Math.PI / 2, 0, 0];
const across: Point = [0, 0, Math.PI / 2];

const Base = ({ children }: { children: ReactNode }) => <>
  <Solid at={[0, .055, 0]} size={[.56, .11, .38]} color={navy} />{children}
</>;

function Beaker({ x, up = 0, sample = true }: {x: number; up?: number; sample?: boolean}) {
  return <>
    <Round at={[x, .2 + up, 0]} radius={.09} height={.27} color={blueGlass} glass />
    <Round at={[x, .12 + up, 0]} radius={.084} height={.105} color={sample ? '#c8b482' : '#5bbebd'} />
    <Round at={[x, .336 + up, 0]} radius={.098} height={.016} color={steel} />
  </>;
}

function Chamber({ kind, filled }: {kind: ToolKind; filled: boolean}) {
  return <Base>
    <Solid at={[0, .27, -.1]} size={[.49, .34, .23]} />
    <Solid at={[0, .285, .028]} size={[.405, .22, .028]} color={kind === 'chiller' ? '#396b81' : '#305766'} />
    <Solid at={[.149, .287, .063]} size={[.035, .14, .037]} color="#e6f2ee" />
    <Solid at={[-.09, .29, .058]} size={[.15, .076, .019]} color={filled ? '#62d3bb' : '#92a6ae'} />
    <Solid at={[0, .45, -.11]} size={[.48, .05, .28]} />
  </Base>;
}

function Compactor({ filled }: { filled: boolean }) {
  return <Base>
    <Solid at={[0, .22, -.12]} size={[.46, .28, .1]} />
    <Solid at={[-.212, .23, 0]} size={[.07, .25, .26]} />
    <Solid at={[.212, .23, 0]} size={[.07, .25, .26]} />
    {[-.107, .107].map(x => <Round key={x} at={[x, .257, .032]} radius={.094} height={.3} rotation={axis} />)}
    {filled && <Solid at={[0, .176, .131]} size={[.11, .025, .18]} color={amber} />}
    <Round at={[0, .427, -.05]} radius={.15} bottom={.072} height={.14} color={steel} />
  </Base>;
}

function Compression({ kind, filled }: { kind: 'press' | 'tester' | 'capsule'; filled: boolean }) {
  const tablet = kind === 'press';
  return <Base>
    {[.215, -.215].map(x => <Solid key={x} at={[x, .26, -.052]} size={[.053, .3, .3]} />)}
    <Solid at={[0, .433, -.045]} size={[.48, .075, .31]} />
    <Solid at={[0, .16, .013]} size={[.42, .042, .27]} />
    {kind === 'capsule' ? <>{[-.13, 0, .13].map(x => <group key={x}>
      <Round at={[x, .20, .04]} radius={.039} height={.066} color={amber} />
      <Round at={[x, .285, .04]} radius={.036} height={.056} color={teal} />
    </group>)}</> : <>
      <Round at={[0, .334, .015]} radius={.061} height={.155} color={steel} />
      <Round at={[0, .189, .015]} radius={.082} height={.035} color={navy} />
      {filled && <Round at={[0, .219, .015]} radius={.066} height={.029} color="#e8ddbb" />}
    </>}
    <Solid at={[tablet ? .178 : .119, .444, .125]} size={[.12, .04, .026]} color={teal} />
  </Base>;
}

export function ToolModel({ kind, filled = false, ovula = false }: {
  kind: ToolKind; filled?: boolean; ovula?: boolean;
}) {
  if (kind === 'file') return <group rotation={[-.11, 0, -.045]}>
    <Solid at={[0, .18, -.034]} size={[.3, .33, .046]} color="#6f969d" />
    <Solid at={[0, .178, -.003]} size={[.257, .28, .021]} color="#f0f2e5" />
    <Solid at={[0, .296, .018]} size={[.084, .031, .045]} />
    {[.24, .19, .14, .091].map((y, i) => <Solid key={y} at={[-.029 + i * .007, y, .01]}
      size={[.16 - i * .022, .008, .01]} color={i === 0 ? teal : '#819a9c'} />)}
  </group>;
  if (kind === 'jar') return <>
    <Round at={[0, .16, 0]} radius={.117} height={.28} color="#c9dadd" />
    <Round at={[0, .32, 0]} radius={.121} height={.064} color={teal} />
    <Solid at={[0, .162, .112]} size={[.16, .102, .021]} color="#f1eddb" />
    <Solid at={[0, .165, .125]} size={[.10, .013, .013]} color="#4a6869" />
    {filled && <Round at={[0, .04, .004]} radius={.12} height={.045} color={amber} />}
  </>;
  if (kind === 'tray') return <>
    <Solid at={[0, .074, 0]} size={[.48, .046, .29]} />
    {[-.22, .22].map(x => <Solid key={x} at={[x, .12, 0]} size={[.034, .07, .29]} color="#5a7b83" />)}
    {[-.128, .128].map(z => <Solid key={z} at={[0, .12, z]} size={[.48, .07, .033]} color="#5a7b83" />)}
    {[-.13, 0, .13].map(x => <group key={x}>
      <Round at={[x, .131, .021]} radius={.045} height={.034} color={filled ? amber : '#ded8bf'} />
      <Round at={[x, .132, -.071]} radius={.044} height={.032} color={amber} />
    </group>)}
  </>;
  if (kind === 'balance') return <Base>
    <Solid at={[0, .132, 0]} size={[.50, .085, .33]} />
    <Solid at={[0, .135, .178]} size={[.24, .074, .022]} color={filled ? '#55cdb7' : '#4a7482'} />
    <Round at={[0, .181, -.05]} radius={.15} height={.045} />
    {filled && <Round at={[0, .247, -.05]} radius={.103} height={.084} color={amber} />}
  </Base>;
  if (kind === 'chamber' || kind === 'chiller' || kind === 'analyzer' || kind === 'scanner') return <Chamber kind={kind} filled={filled} />;
  if (kind === 'press' || kind === 'tester' || kind === 'capsule') return <Compression kind={kind} filled={filled} />;
  if (kind === 'roller') return <Compactor filled={filled} />;
  if (kind === 'mixer' || kind === 'mill' || kind === 'pan') return <Base>
    <Solid at={[0, .27, -.135]} size={[.44, .28, .14]} />
    <Round at={[0, .285, .02]} rotation={axis} radius={.169} height={.22} color={kind === 'pan' ? steel : '#8daeb7'} />
    <Round at={[0, .285, .139]} rotation={axis} radius={.132} height={.025} color={navy} />
    {filled && <Round at={[0, .277, .157]} rotation={axis} radius={.096} height={.017} color={amber} />}
    {kind === 'mill' && <Round at={[0, .464, -.04]} radius={.13} bottom={.068} height={.14} />}
  </Base>;
  if (kind === 'sieve') return <Base>
    {[.16, .235, .31].map((y, index) => <group key={y}>
      <Round at={[0, y, 0]} radius={.17 - index * .018} height={.065} />
      <Round at={[0, y + .033, 0]} radius={.155 - index * .018} height={.01} color={filled ? amber : navy} />
      {[-.06, 0, .06].map(x => <Solid key={x} at={[x, y + .043, 0]} size={[.009, .009, .18]} />)}
    </group>)}
  </Base>;
  if (kind === 'hopper' || kind === 'column' || kind === 'basket') return <Base>
    <Solid at={[-.213, .238, -.097]} size={[.052, .32, .17]} />
    {kind === 'hopper'
      ? <Round at={[0, .302, 0]} radius={.15} bottom={.041} height={.22} />
      : <Round at={[0, .285, 0]} radius={.13} height={.33} color={blueGlass} glass />}
    {kind === 'basket' && <Round at={[0, .283, 0]} radius={.072} height={.18} color={steel} />}
    <Round at={[0, .142, 0]} radius={.09} height={.063} color={filled ? amber : '#547480'} />
    <Solid at={[.131, .398, -.033]} size={[.13, .054, .13]} color={teal} />
  </Base>;
  if (kind === 'vessels') return <Base>
    {[-.16, 0, .16].map(x => <group key={x} scale={[.86, 1, 1]} position={[x, 0, 0]}><Beaker x={0} sample={filled} /></group>)}
    <Solid at={[0, .384, -.128]} size={[.57, .058, .127]} />
  </Base>;
  if (kind === 'pipette' || kind === 'spatula' || kind === 'paddle') return <group position={[0, .19, .02]} rotation={[0, 0, -.92]}>
    <Round at={[0, .074, 0]} radius={kind === 'pipette' ? .04 : .025} height={.29} color={teal} />
    <Round at={[0, -.122, 0]} radius={.019} height={.17} color={kind === 'pipette' ? blueGlass : steel} />
    {kind !== 'pipette' && <Solid at={[0, -.201, 0]} size={[.1, .076, .033]} />}
  </group>;
  if (kind === 'bowl') return <Base>
    <Round at={[0, .238, 0]} radius={.19} bottom={.105} height={.16} />
    <Round at={[0, .324, 0]} radius={.174} height={.018} color={filled ? amber : navy} />
    <Solid at={[.23, .264, 0]} size={[.17, .035, .045]} />
  </Base>;
  if (kind === 'mold' || kind === 'study') return <>
    <Solid at={[0, .178, -.057]} size={[.5, .32, .10]} color={kind === 'mold' ? steel : navy} />
    {Array.from({ length: kind === 'mold' ? 10 : 6 }, (_, index) => <mesh key={index}
      position={[(index % (kind === 'mold' ? 5 : 3) - (kind === 'mold' ? 2 : 1)) * .083,
        index >= (kind === 'mold' ? 5 : 3) ? .12 : .24, -.001]}
      rotation={[0, 0, kind === 'mold' && !ovula ? -.27 : 0]} scale={[ovula ? .7 : .54, 1, .38]}>
      <sphereGeometry args={[.049, 13, 8]} />
      <meshStandardMaterial color={filled ? amber : '#36535f'} roughness={.53} />
    </mesh>)}
  </>;
  return null;
}
