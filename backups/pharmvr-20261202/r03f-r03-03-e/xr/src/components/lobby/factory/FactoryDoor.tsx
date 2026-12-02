import {usePresentationFrame as useFrame} from '../../../features/player-resume-r01/usePresentationFrame';
import UnifiedInteractable from '../../navigation/UnifiedInteractable';
import {useMemo, useRef, type MutableRefObject} from 'react';
import {RoundedBox} from '@react-three/drei';
import {} from '@react-three/fiber';
import {Interactive, useXR} from '@react-three/xr';
import * as THREE from 'three';
import {Blocks, CanvasSign, type Block} from '../AtriumPrimitives';
import ConnectionDoor from '../../../features/rd-complex-r01/ConnectionDoor';
import {rdInnerV} from '../../../features/rd-complex-r01/rdConnection';
import {connectorInnerV,connectorDoorWidth,factoryDestinations, leafCenter, leafThickness, leafWidth, portalHeight, sceneDoorWidth,
  type DoorFrames, type Portal} from './factoryLayout';

function portalTrim(width: number, outer: number, crown: number, band: number) {
  const shape = new THREE.Shape();
  const x = width / 2 + outer;
  const y = crown;
  const radius = .23;
  shape.moveTo(-x, .018);
  shape.lineTo(-x, y - radius);
  shape.quadraticCurveTo(-x, y, -x + radius, y);
  shape.lineTo(x - radius, y);
  shape.quadraticCurveTo(x, y, x, y - radius);
  shape.lineTo(x, .018);
  shape.lineTo(x - band, .018);
  shape.lineTo(x - band, y - radius);
  shape.quadraticCurveTo(x - band, y - band, x - radius, y - band);
  shape.lineTo(-x + radius, y - band);
  shape.quadraticCurveTo(-x + band, y - band, -x + band, y - radius);
  shape.lineTo(-x + band, .018);
  shape.closePath();
  return shape;
}

function Leaf({width}: {width: number}) {
  const edge = width / 2 - .026;
  const frame: Block[] = [
    {p: [-edge, portalHeight / 2, 0], s: [.052, portalHeight, leafThickness]},
    {p: [edge, portalHeight / 2, 0], s: [.052, portalHeight, leafThickness]},
    {p: [0, .045, 0], s: [width, .09, leafThickness]},
    {p: [0, portalHeight - .052, 0], s: [width, .104, leafThickness]},
    {p: [0, .98, 0], s: [width - .06, .026, leafThickness]},
  ];
  return <>
    <Blocks items={frame} color="#727c85" metalness={.77} roughness={.27}/>
    <mesh position={[0, portalHeight / 2 + .035, 0]}>
      <planeGeometry args={[width - .075, portalHeight - .15]}/>
      <meshPhysicalMaterial color="#8db8c7" roughness={.17} metalness={.20} clearcoat={.76}
        transparent opacity={.32} depthWrite={false} side={THREE.DoubleSide}/>
    </mesh>
    <mesh position={[0, 1.28, .056]}>
      <planeGeometry args={[width - .09, .092]}/>
      <meshBasicMaterial color="#d5e8ed" transparent opacity={.72} side={THREE.DoubleSide}/>
    </mesh>
    <mesh position={[0, .153, .018]}>
      <boxGeometry args={[width - .08, .205, .077]}/>
      <meshStandardMaterial color="#75848c" metalness={.65} roughness={.32}/>
    </mesh>
  </>;
}

const symbols: Record<Portal['id'], string> = {
  production: 'M 3 33 L 3 15 L 12 21 L 12 14 L 21 20 L 21 14 L 27 17 L 27 5 L 34 5 L 36 33 Z M 8 28 H 11 M 16 28 H 19 M 25 28 H 28',
  qc: 'M 15 4 H 24 M 17 5 V 17 L 7 30 Q 5 34 10 35 H 29 Q 34 34 31 30 L 22 17 V 5 M 11 26 H 28',
  qa: 'M 19 4 L 32 9 V 18 Q 32 28 19 35 Q 6 28 6 18 V 9 Z M 12 19 L 17 24 L 26 14',
  rnd: 'M 13 4 H 25 M 16 5 V 16 L 6 29 Q 3 35 10 35 H 28 Q 35 35 32 29 L 22 16 V 5 M 10 26 H 28 M 14 22 H 24 M 18 30 H 20',
  warehouse: 'M 3 15 L 19 5 L 35 15 V 34 H 3 Z M 10 33 V 20 H 28 V 33 M 10 25 H 28 M 10 30 H 28',
  engineering: 'M 16 5 H 22 L 24 10 L 29 9 L 32 13 L 30 17 L 34 21 L 32 26 L 27 26 L 24 29 L 24 34 H 17 L 15 29 L 10 29 L 6 25 L 8 21 L 5 16 L 8 11 L 13 12 Z M 24 19 A 5 5 0 1 1 14 19 A 5 5 0 0 1 24 19',
  ppic: 'M 5 33 H 34 M 10 29 V 22 M 17 29 V 17 M 24 29 V 11 M 31 29 V 5 M 5 17 L 16 12 L 23 6',
  purchasing: 'M 3 6 H 8 L 13 23 H 29 L 34 11 H 10 M 13 29 H 29 M 16 33 H 17 M 26 33 H 27',
  secondary_packing: 'M 4 12 L 19 5 L 34 12 L 19 20 Z M 4 12 V 29 L 19 36 L 34 29 V 12 M 19 20 V 36 M 11 9 L 26 16',
  premium: 'M 34 31 H 17 Q 9 31 9 22 Q 9 14 17 14 H 30 M 23 6 L 31 14 L 23 22',
};

function makeDepartmentPlaque(portal: Portal) {
  const image = document.createElement('canvas');
  image.width = 1024;
  image.height = 224;
  const ctx = image.getContext('2d')!;
  const primary = portal.id === 'production';
  const gradient = ctx.createLinearGradient(0, 0, 1024, 224);
  gradient.addColorStop(0, primary ? '#233b4e' : '#244766');
  gradient.addColorStop(.7, '#102944');
  gradient.addColorStop(1, '#173c59');
  ctx.beginPath(); ctx.roundRect(0, 0, 1024, 224, 29);
  ctx.fillStyle = gradient; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#7da5bf'; ctx.stroke();
  ctx.fillStyle = '#bad8eb'; ctx.fillRect(180, 164, 682, 2);
  ctx.save();
  ctx.translate(38, 54); ctx.scale(2.75, 2.75);
  ctx.strokeStyle = primary ? '#ffe5ba' : '#d9f2ff';
  ctx.lineWidth = 1.85; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.stroke(new Path2D(symbols[portal.id]));
  ctx.restore();
  ctx.fillStyle = '#eff7fb';
  ctx.font = '700 ' + (primary ? '86' : '71') + 'px "Segoe UI", Arial';
  ctx.fillText(portal.title, 174, 142, 785);
  ctx.font = '600 23px "Segoe UI", Arial';
  ctx.fillStyle = primary ? '#ffe5ba' : '#c2ddef';
  ctx.fillText(primary ? '01   /   PERSIAPAN PERSONEL' : portal.number + '   /   ' + portal.short, 178, 201, 664);
  return image;
}

export function FactoryDoor({portal, frames, authorized}: {
  portal: Portal;
  frames: MutableRefObject<DoorFrames>;
  authorized: boolean;
}) {
  const leaves = useRef<THREE.Group>(null);
  const half = portal.width / 2;
  const production = portal.id === 'production';
  const crown = production ? 4.02 : 3.58;
  const frameWidth = production ? .38 : .23;
  const accent = production ? '#ffdda3' : '#d5edfc';
  const trim = useMemo(() => portalTrim(portal.width, frameWidth, crown, production ? .24 : .15), [portal.width, frameWidth, crown, production]);
  const light = useMemo(() => portalTrim(portal.width, frameWidth - .057, crown - .054, production ? .034 : .024),
    [portal.width, frameWidth, crown, production]);
  const plaque = useMemo(() => makeDepartmentPlaque(portal), [portal]);
  const metal = useMemo(() => ({depth: .22, bevelEnabled: true, bevelSegments: 2, bevelThickness: .019, bevelSize: .018, curveSegments: 8}), []);
  const glow = useMemo(() => ({depth: .011, bevelEnabled: false, curveSegments: 8}), []);
  useFrame(() => {
    const center = leafCenter(portal, frames.current[portal.id].phase);
    const pair = leaves.current;
    if (pair) {
      pair.children[0].position.x = -center;
      pair.children[1].position.x = center;
    }
  }, -1);

  return <group position={[portal.x, 0, portal.z]} rotation={[0, portal.yaw, 0]} name={'FactoryDoor:' + portal.id}>
    <mesh position={[0, 0, -.058]}>
      <extrudeGeometry args={[trim, metal]}/>
      <meshPhysicalMaterial color={production ? '#af9471' : '#b6b6ae'} metalness={.73} roughness={.29}
        clearcoat={.37} clearcoatRoughness={.3}/>
    </mesh>
    <mesh position={[0, 0, .195]}><extrudeGeometry args={[light, glow]}/><meshBasicMaterial color={accent} toneMapped={false}/></mesh>
    <RoundedBox position={[0, production ? 3.335 : 3.161, .045]} args={[portal.width + (production ? .46 : .30), production ? 1.10 : .77, .27]} radius={.14} smoothness={4}>
      <meshStandardMaterial color="#122f45" metalness={.42} roughness={.29}/>
    </RoundedBox>
    <mesh position={[0, production ? 3.335 : 3.161, .186]}>
      <planeGeometry args={[portal.width + .10, production ? .89 : .62]}/>
      <meshBasicMaterial toneMapped={false} transparent>
        <canvasTexture attach="map" args={[plaque]} colorSpace={THREE.SRGBColorSpace} anisotropy={4}/>
      </meshBasicMaterial>
    </mesh>
    <CanvasSign text={portal.title} width={portal.width + .17} height={.50} bg="#122f51"
      position={[0, 3.14, -.089]} rotation={[0, Math.PI, 0]}/>
    {[-1, 1].map(side => <group key={side} position={[side * (half + .068), 0, 0]}>
      <RoundedBox position={[0, portalHeight / 2, .015]} args={[.144, portalHeight, .24]} radius={.032} smoothness={3}>
        <meshStandardMaterial color="#c1b4a0" metalness={.76} roughness={.29}/>
      </RoundedBox>
      <mesh position={[side * -.044, portalHeight / 2, .148]}>
        <boxGeometry args={[.013, portalHeight - .14, .016]}/>
        <meshBasicMaterial color={accent} toneMapped={false}/>
      </mesh>
    </group>)}
    <mesh position={[0, portalHeight + .015, .13]}>
      <boxGeometry args={[portal.width + .15, .036, .038]}/>
      <meshBasicMaterial color={accent} toneMapped={false}/>
    </mesh>
    <RoundedBox position={[0, portalHeight - .016, .16]} args={[.29, .077, .075]} radius={.026} smoothness={3}>
      <meshStandardMaterial color="#29394a" metalness={.31} roughness={.34}/>
    </RoundedBox>
    <mesh position={[0, portalHeight - .019, .2]}>
      <planeGeometry args={[.078, .015]}/>
      <meshBasicMaterial color={authorized ? '#a2e9d9' : '#ffcf88'} toneMapped={false}/>
    </mesh>
    <RoundedBox position={[half + .30, 1.19, .08]} args={[.15, .27, .12]} radius={.025} smoothness={3}>
      <meshStandardMaterial color="#29394a" metalness={.47} roughness={.34}/>
    </RoundedBox>
    <mesh position={[half + .30, 1.228, .147]}>
      <planeGeometry args={[.058, .062]}/><meshBasicMaterial color={authorized ? '#ace6d6' : '#f4b97c'} toneMapped={false}/>
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .006, 0]}>
      <planeGeometry args={[portal.width, .28]}/>
      <meshStandardMaterial color="#848e93" metalness={.65} roughness={.36}/>
    </mesh>
    <group ref={leaves} name={portal.id==='rnd'?'RD-Factory-Outer-Leaves':undefined}>
      {[-1, 1].map(side => <group key={side} position={[side * leafCenter(portal, 0), 0, 0]}>
        <Leaf width={leafWidth(portal)}/>
      </group>)}
    </group>
  </group>;
}

const sceneDoorHeight = 2.34;

export function FactoryDestinationDoor({portal, authorized, interactive, opening, activate,connectorPhase,reviewOnly=false,rdPhase}: {
  portal: Portal; authorized: boolean; interactive: boolean; opening: () => boolean; activate: () => void;connectorPhase?:()=>number;reviewOnly?:boolean;rdPhase?:()=>number;
}) {
  const {isPresenting} = useXR();
  const leaves = useRef<THREE.Group>(null);
  const phase = useRef(0);
  const destination = portal.scene && factoryDestinations[portal.scene];
  const doorWidth=portal.id==='premium'?connectorDoorWidth:sceneDoorWidth;
  useFrame((_, dt) => {
    phase.current = connectorPhase?connectorPhase():THREE.MathUtils.damp(phase.current, opening() ? 1 : 0, 9, dt);
    const pair = leaves.current;
    if (!pair) return;
    const center = doorWidth / 4 + phase.current * .95;
    pair.children[0].position.x = -center;
    pair.children[1].position.x = center;
  });

  if(portal.id==='rnd'&&rdPhase)return <group name="SceneDoor:rnd" position={[0,0,rdInnerV]}><ConnectionDoor id="factory-destination-rnd" phase={rdPhase} authorized={authorized} canActivate={()=>interactive} onActivate={activate}/></group>;
  return <group name={'SceneDoor:' + portal.id} position={[0, 0, portal.id==='premium'?connectorInnerV:-portal.depth + .12]}>
    <Blocks items={[
      ...(portal.id==='premium'?[]:[{p: [0, 1.26, -.28], s: [doorWidth, 2.52, .10]} as Block]),
      {p: [0, 2.53, -.11], s: [doorWidth, .13, .30]},
    ]} color="#0d263a" roughness={.55}/>
    <Blocks items={[
      {p: [-doorWidth / 2, 1.25, .02], s: [.12, 2.50, .30]},
      {p: [doorWidth / 2, 1.25, .02], s: [.12, 2.50, .30]},
      {p: [0, 2.46, .02], s: [doorWidth + .15, .19, .30]},
      {p: [0, .02, .025], s: [doorWidth, .04, .28]},
    ]} color="#bba986" metalness={.68} roughness={.28}/>
    <Blocks items={[
      {p: [-doorWidth / 2 + .052, 1.25, .18], s: [.017, 2.40, .018]},
      {p: [doorWidth / 2 - .052, 1.25, .18], s: [.017, 2.40, .018]},
      {p: [0, 2.438, .18], s: [doorWidth - .09, .017, .018]},
    ]} color="#e4cba6" metalness={.3} roughness={.30}/>
    <CanvasSign text={destination?.title ?? portal.title}
      sub={destination?.detail ?? (portal.id==='premium'?'PINTU OTOMATIS · LOBBY PREMIUM':reviewOnly?'REVIEW OWNER · DRAF LOKAL':'AKSES BELUM TERSEDIA')}
      width={portal.width - .4} height={.42} position={[0, 2.82, .055]} bg="#102f4a"/>
    <UnifiedInteractable id={'factory-destination-'+portal.id} label={portal.title} disabled={!interactive} onSelect={()=>{if(interactive)activate();}}>
      {/* A continuous invisible hit surface closes the narrow seam between the two leaves. */}
      <mesh name="FactoryDoorHitTarget" position={[0,sceneDoorHeight/2+.038,.15]}>
        <planeGeometry args={[doorWidth,sceneDoorHeight]}/>
        <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide}/>
      </mesh>
      <group ref={leaves} onClick={event => {
        event.stopPropagation();
        if (!isPresenting && interactive && event.delta < 6) activate();
      }}>
        {[-1, 1].map(side => <group key={side} position={[side * doorWidth / 4, 0, 0]}>
          <mesh position={[0, sceneDoorHeight / 2 + .038, 0]}>
            <boxGeometry args={[doorWidth / 2 - .011, sceneDoorHeight, .094]}/>
            <meshStandardMaterial color="#486473" metalness={.52} roughness={.31}/>
          </mesh>
          <RoundedBox args={[.51, .79, .045]} position={[0, 1.63, .058]} radius={.058} smoothness={3}>
            <meshStandardMaterial color="#1d3549" metalness={.68} roughness={.32}/>
          </RoundedBox>
          <RoundedBox args={[.444, .715, .028]} position={[0, 1.63, .085]} radius={.048} smoothness={3}>
            <meshPhysicalMaterial color="#81a7b5" metalness={.41} roughness={.21} clearcoat={.65}/>
          </RoundedBox>
          <RoundedBox args={[.07, .35, .077]} position={[-side * .334, 1.04, .095]} radius={.027} smoothness={3}>
            <meshStandardMaterial color="#cfbea0" metalness={.75} roughness={.23}/>
          </RoundedBox>
          {side === -1 && destination && <CanvasSign text={destination.title.toUpperCase()} width={.73} height={.11}
            position={[0, 2.14, .051]} bg="#395466" fg="#edf6fa"/>}
          <mesh position={[0, .267, .054]}>
            <boxGeometry args={[doorWidth / 2 - .05, .24, .012]}/>
            <meshStandardMaterial color="#607885" metalness={.59} roughness={.36}/>
          </mesh>
        </group>)}
      </group>
    </UnifiedInteractable>
    <RoundedBox args={[.114, .215, .07]} position={[doorWidth / 2 + .23, 1.19, .08]} radius={.022} smoothness={3}>
      <meshStandardMaterial color="#182f45" metalness={.36} roughness={.36}/>
    </RoundedBox>
    <mesh position={[doorWidth / 2 + .23, 1.225, .118]}>
      <planeGeometry args={[.064, .036]}/>
      <meshBasicMaterial color={authorized ? '#a2e9d9' : '#d4b183'} toneMapped={false}/>
    </mesh>
  </group>;
}

