import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import UnifiedInteractable from '../../../components/navigation/UnifiedInteractable';
import * as THREE from 'three';
import SecondaryCartonerMachine from './SecondaryCartonerMachine';
import { CasePackingCell } from './MachineHardware';
import { SecondaryController, useSecondary } from './controller';
import { Action, RECIPE, Station, acceptedCount } from './model';
import { ROOM, PORTAL, MATERIAL_PORTAL, FG_TRANSFER, FURNITURE, STATIONS } from './navigation';

type V3 = [number, number, number];
const steel = { color: '#b7c5cc', metalness: .82, roughness: .28 };
export function Block({ p, size, color = '#edf2f4', metal = false, rotation = [0, 0, 0] }: { p: V3; size: V3; color?: string; metal?: boolean; rotation?: V3 }) {
  return <mesh position={p} rotation={rotation} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial {...(metal ? steel : { color, roughness: .55 })} /></mesh>;
}
export function Label({ text, p, width = 1.5, size = .095, color = '#f1fcff', rotation = [0, 0, 0] }: { text: string; p: V3; width?: number; size?: number; color?: string; rotation?: V3 }) {
  const height = Math.max(.10, Math.min(.38, width * .24));
  return <group position={p} rotation={rotation}><mesh position={[0, 0, -.018]}><boxGeometry args={[width, height, .04]} /><meshBasicMaterial color="#123864" /></mesh>
    <Text font="/assets/gowning-r02/OpenSans-Regular.woff" position={[0, 0, .008]} fontSize={size} maxWidth={width - .12} textAlign="center" color={color}>{text.replace(/\\n/g,'\n')}</Text>
  </group>;
}
function Door({ fraction, target, toggle, passive }: { fraction: React.MutableRefObject<number>; target: boolean; toggle: () => void; passive: boolean }) {
  const leaf = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    fraction.current = THREE.MathUtils.damp(fraction.current, target ? 1 : 0, 5, Math.min(dt, .05));
    if (Math.abs(fraction.current - (target ? 1 : 0)) < .005) fraction.current = target ? 1 : 0;
    if (leaf.current) leaf.current.position.x = -fraction.current * PORTAL.travel;
  });
  const trigger = () => { if (!passive) toggle(); };
  return <group position={[...PORTAL.center]} rotation={[0, -Math.PI / 2, 0]}>
    <Block p={[-.84, 1.23, 0]} size={[.09, 2.46, .2]} metal /><Block p={[.84, 1.23, 0]} size={[.09, 2.46, .2]} metal />
    <Block p={[0, 2.45, 0]} size={[1.78, .12, .2]} metal />
    <group ref={leaf}>
      <group>
        <Block p={[0, .49, .01]} size={[1.48, .98, .09]} metal />
        <Block p={[0, 2.265, .01]} size={[1.48, .23, .09]} metal />
        <Block p={[-.62, 1.565, .01]} size={[.24, 1.17, .09]} metal /><Block p={[.62, 1.565, .01]} size={[.24, 1.17, .09]} metal />
        <mesh position={[0, 1.565, .01]}><boxGeometry args={[.98, 1.17, .025]} /><meshPhysicalMaterial color="#a4d7e5" transparent opacity={.15} roughness={.12} depthWrite={false} /></mesh>
        <Interactive onSelect={trigger}><group onClick={e => { e.stopPropagation(); trigger(); }}>
          <Block p={[.52, 1.1, .10]} size={[.055, .38, .07]} color="#173d58" />
          <Label text="AKSES PERSONEL" p={[0, .63, .074]} width={1.1} size={.072} />
          <Block p={[.52, 1.1, -.09]} size={[.055, .38, .07]} color="#173d58" />
          <Label text="BUKA PINTU" p={[0, .63, -.063]} rotation={[0, Math.PI, 0]} width={1.1} size={.072} />
        </group></Interactive>
      </group>
    </group>
    <Label text="SECONDARY PACKAGING\nAKSES PERSONEL TERPISAH" p={[0, 2.9, .02]} width={2.4} size={.10} />
    <Label text="07 · SECONDARY PACKAGING\nAKSES PERSONEL" p={[0, 2.78, -.22]} rotation={[0, Math.PI, 0]} width={1.72} size={.068} />
    <Block p={[0, 2.62, .07]} size={[.42, .07, .05]} color={target ? '#23c896' : '#ebaf3b'} />
    <Block p={[0, 2.52, -.22]} size={[.42, .07, .05]} color={target ? '#23c896' : '#ebaf3b'} />
  </group>;
}
function RoomArchitecture({ includeConnector = false }: { includeConnector?: boolean }) {
  const hx = ROOM.width / 2, hz = ROOM.depth / 2, h = ROOM.height;
  const [px, , pz] = PORTAL.center, fgz = FG_TRANSFER.center[2];
  const eastSegments = [[-hz, fgz - 1.3], [fgz + 1.3, pz - .86], [pz + .86, hz]];
  return <>
    <mesh position={[0, -.075, 0]} receiveShadow><boxGeometry args={[ROOM.width, .15, ROOM.depth]} /><meshStandardMaterial color="#b5c8d4" roughness={.23} metalness={.16} /></mesh>
    {[[-hz, -4.6], [-3.2, hz]].map(([from, to]) => <Block key={from} p={[-hx-.08, h/2, (from+to)/2]} size={[.16, h, to-from]} />)}
    <Block p={[-hx-.08, .35, -3.9]} size={[.16, .7, 1.4]} /><Block p={[-hx-.08, (h+1.8)/2, -3.9]} size={[.16, h-1.8, 1.4]} />
    {[-1, 1].map(sign => <Block key={sign} p={[0, h/2, sign*(hz+.08)]} size={[ROOM.width+.3, h, .16]} />)}
    {eastSegments.map(([from, to]) => <Block key={from} p={[hx+.08, h/2, (from+to)/2]} size={[.16, h, to-from]} />)}
    <Block p={[hx+.08, (h+2.6)/2, fgz]} size={[.16, h-2.6, 2.6]} />
    <Block p={[hx+.08, (h+2.5)/2, pz]} size={[.16, h-2.5, 1.72]} />
    <Block p={[0, h+.05, 0]} size={[ROOM.width+.3, .10, ROOM.depth+.3]} color="#f0f3f4" />
    {/* Continuous coved skirting follows walls and leaves the real personnel aperture clear. */}
    <mesh position={[-hx+.1, .11, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.14, .14, ROOM.depth, 8, 1, false, 0, Math.PI / 2]} /><meshStandardMaterial color="#d6e1e5" roughness={.35} /></mesh>
    {eastSegments.map(([from, to]) => <mesh key={from} position={[hx-.1, .11, (from+to)/2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.14, .14, to-from, 8, 1, false, 0, Math.PI / 2]} /><meshStandardMaterial color="#d6e1e5" roughness={.35} /></mesh>)}
    {[-hz+.1, hz-.1].map(z => <Block key={z} p={[0, .09, z]} size={[ROOM.width-.2, .18, .18]} color="#d6e1e5" />)}
    {[-9, -6, -3, 0, 3, 6, 9].map(x => <React.Fragment key={x}>
      <Block p={[x, h-.02, 0]} size={[.025, .015, ROOM.depth]} color="#c2cbd0" />
      {[-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].map(z => <mesh key={z} position={[x, h-.07, z]}><boxGeometry args={[1.22, .035, .62]} /><meshStandardMaterial color="#fffefa" emissive="#fffefa" emissiveIntensity={1.6} /></mesh>)}
    </React.Fragment>)}
    {[-5.6, -.8, 4.2].map(z => <React.Fragment key={z}>
      <Block p={[-hx+.6, h-.08, z]} size={[.65, .06, .8]} color="#c1cbd0" />
      {Array.from({ length: 7 }, (_, i) => <Block key={i} p={[-hx+.6, h-.12, z + (i - 3) * .085]} size={[.55, .025, .027]} color="#7f969f" />)}
      <Block p={[hx-.1, .5, z]} size={[.09, .55, .6]} color="#bbc7cb" />
    </React.Fragment>)}
    <Label text="PharmVR  /  PENGEMASAN SEKUNDER" p={[-2.1, 3.15, -hz+.09]} width={6} size={.23} />
    <Label text="TRANSFER MATERIAL TERKONTROL\nDARI PRIMARY PACKAGING" p={[-hx+.1, 2.25, -3.9]} rotation={[0, Math.PI / 2, 0]} width={2.6} size={.095} />
    <Label text="FINISHED GOODS\nKARANTINA" p={[hx-.09, 2.95, fgz]} rotation={[0, -Math.PI / 2, 0]} width={2.7} size={.17} />
    {[-1.6, 1.2].map(z => <Block key={z} p={[-.2, .009, z]} size={[17.9, .012, .035]} color="#e7c34b" />)}
    <Label text="Dokumen bets sintetis  /  SIM-TAB-001" p={[0, 2.82, hz-.04]} rotation={[0, Math.PI, 0]} width={4.2} size={.12} />
    {includeConnector && <>
      <Block p={[px+2.25, -.075, (pz-1.2+hz)/2]} size={[4.5, .15, hz-pz+1.2]} color="#b5c8d4" />
      <Block p={[px+4.58, h/2, (pz-1.2+hz)/2]} size={[.16, h, hz-pz+1.2]} />
      {[pz-1.28, hz+.08].map(z => <Block key={z} p={[px+2.25, h/2, z]} size={[4.5, h, .16]} />)}
      <Block p={[px+2.25, h+.05, (pz-1.2+hz)/2]} size={[4.5, .1, hz-pz+1.2]} />
      <pointLight position={[px+2, h-.8, pz+.5]} intensity={14} distance={8} color="#f3fbff" />
      <Label text="KORIDOR AKSES PERSONEL\nSECONDARY PACKAGING · 07" p={[px+4.45, 2, pz]} rotation={[0, -Math.PI / 2, 0]} width={2.7} size={.11} />
    </>}
  </>;
}
function Table({ p, width, depth }: { p: V3; width: number; depth: number }) {
  return <group position={p}><Block p={[0, 1.05, 0]} size={[width, .08, depth]} metal />
    {[-1, 1].flatMap(x => [-1, 1].map(z => <Block key={`${x}:${z}`} p={[x * (width / 2 - .08), .52, z * (depth / 2 - .08)]} size={[.055, 1.02, .055]} metal />))}
    <Block p={[0, .22, 0]} size={[width - .12, .04, depth - .12]} metal /></group>;
}
function CaseAndPallet({ controller }: { controller: SecondaryController }) {
  const s = useSecondary(controller);
  const pallet = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!pallet.current) return;
    pallet.current.position.z = THREE.MathUtils.damp(pallet.current.position.z, s.handover ? FG_TRANSFER.center[2] : FURNITURE.pallet.position[2], 2.4, Math.min(dt, .05));
    const transferClear = s.handover && Math.abs(pallet.current.position.z - FG_TRANSFER.center[2]) < .06;
    pallet.current.position.x = THREE.MathUtils.damp(pallet.current.position.x, transferClear ? FG_TRANSFER.center[0]+1.55 : FURNITURE.pallet.position[0], 2, Math.min(dt, .05));
  });
  return <>
    <group position={FURNITURE.case.position}>
      <CasePackingCell cases={s.cases} />
      <Label text={`5. CASE PACKER\n${s.cases} / 2 CASE`} p={[0, 2.83, 0]} width={1.75} size={.12} />
      <Label text="12 KARTON / CASE" p={[0, .731, .895]} width={.77} size={.05} />
    </group>
    <group ref={pallet} position={FURNITURE.pallet.position}>
      <Block p={[0, .12, 0]} size={[2, .24, 1.55]} color="#126bba" />
      {[-.55, 0, .55].map(z => <Block key={z} p={[0, .05, z]} size={[1.75, .09, .22]} color="#0b4b8b" />)}
      {(s.palletized ? [0, 1] : []).map(i => <group key={i} position={[0, .565 + i * .65, 0]}>
        <Block p={[0, 0, 0]} size={[1.35, .64, 1.12]} color="#bb956b" /><Block p={[0, .325, 0]} size={[.07, .015, 1.12]} color="#dcc5a2" />
        <Block p={[-.48, -.08, .568]} size={[.27, .22, .012]} color="#f7f3e8" />
      </group>)}
      <Block p={[0, 1.16, .585]} size={[1.15, .62, .025]} color="#f7faf8" />
      <Text font="/assets/gowning-r02/OpenSans-Regular.woff" position={[0, 1.16, .606]} fontSize={.076} lineHeight={1.35} textAlign="center" color="#153451">{`${s.handover ? 'FINISHED GOODS\nKARANTINA' : 'PALLET LATIHAN\nMENUNGGU SERAH TERIMA'}\n${RECIPE.batch}\n${s.palletized ? acceptedCount(s) : 0} KARTON`}</Text>
      <Block p={[-.96, .012, 0]} size={[.04, .02, 2]} color="#e7c34b" /><Block p={[.96, .012, 0]} size={[.04, .02, 2]} color="#e7c34b" />
    </group>
  </>;
}
function FgTransfer({ controller }: { controller: SecondaryController }) {
  const s = useSecondary(controller), shutter = useRef<THREE.Group>(null);
  const [x, , z] = FG_TRANSFER.center;
  useFrame((_, dt) => { if (shutter.current) shutter.current.position.y = THREE.MathUtils.damp(shutter.current.position.y, s.handover ? 2.8 : 0, 4, Math.min(dt, .05)); });
  return <>
    <Block p={[x+1.65, -.07, z]} size={[3.3, .14, 3.9]} color="#c5cec8" />
    <Block p={[x+3.38, ROOM.height/2, z]} size={[.16, ROOM.height, 3.9]} />
    {[-1,1].map(sign => <Block key={sign} p={[x+1.65, ROOM.height/2, z+sign*2.03]} size={[3.3, ROOM.height, .16]} />)}
    <Block p={[x+1.65, ROOM.height+.04, z]} size={[3.3, .08, 4.05]} />
    <pointLight position={[x+1.6, 3.1, z]} intensity={12} distance={5} color="#f6f9df" />
    <Label text="GUDANG FINISHED GOODS\nKARANTINA · MENUNGGU QA" p={[x+3.26, 2.5, z]} rotation={[0, -Math.PI / 2, 0]} width={2.7} size={.13} color="#ffe6a5" />
    <group position={[x-.01, 0, z]} rotation={[0, -Math.PI / 2, 0]}>
      {[-1.33, 1.33].map(x => <Block key={x} p={[x, 1.32, 0]} size={[.12, 2.64, .18]} metal />)}
      <Block p={[0, 2.65, 0]} size={[2.78, .14, .22]} metal />
      <group ref={shutter}>{Array.from({ length: 13 }, (_, i) => <Block key={i} p={[0, .10 + i * .2, 0]} size={[2.55, .19, .06]} color="#acbfc6" />)}
        <Label text="TRANSFER FG TERKONTROL\nBUKAN AKSES PERSONEL" p={[0, 1.4, .06]} width={2.25} size={.12} />
      </group>
    </group>
  </>;
}
export type WorldProps = { controller: SecondaryController; passive?: boolean; onStation?: (id: Station) => void;
  onAction?: (action: Action) => void; entryDoorMode?: 'host' | 'local'; doorFraction: React.MutableRefObject<number>;
  doorTarget?: boolean; onDoorToggle?: () => void; includeConnector?: boolean; provideLighting?: boolean; sharedPresentation?:boolean };
export default function SecondaryPackingWorld({ controller, passive = true, onStation, onAction,
  entryDoorMode = 'host', doorFraction, doorTarget = false, onDoorToggle = () => {}, includeConnector = false, provideLighting = false,sharedPresentation=false }: WorldProps) {
  const s = useSecondary(controller);
  return <group name="SecondaryPackagingR01World">
    {provideLighting && <><ambientLight intensity={.45} /><hemisphereLight args={['#f6fcff', '#5e7381', .8]} />
      <directionalLight position={[-2, 4, 5]} intensity={2.4} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-13} shadow-camera-right={13} shadow-camera-top={11} shadow-camera-bottom={-11} shadow-camera-near={.1} shadow-camera-far={30} shadow-bias={-.0003} />
      <pointLight position={[-7, 3.6, -3]} intensity={22} distance={17} /><pointLight position={[6, 3.6, 4]} intensity={22} distance={17} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffffff" scale={[20,3,1]} position={[0,5,0]} rotation={[Math.PI/2,0,0]} />
        <Lightformer form="rect" intensity={2.5} color="#d8edff" scale={[12,4,1]} position={[-11,2,0]} rotation={[0,Math.PI/2,0]} />
        <Lightformer form="rect" intensity={2} color="#ffffff" scale={[11,3,1]} position={[10,3,4]} rotation={[0,-Math.PI/2,0]} />
      </Environment>
    </>}
    <RoomArchitecture includeConnector={includeConnector} />
    {entryDoorMode === 'local' && <Door fraction={doorFraction} target={doorTarget} toggle={onDoorToggle} passive={passive||sharedPresentation} />}
    <SecondaryCartonerMachine controller={controller} passive={passive} sharedPresentation={sharedPresentation}
      onInspect={onStation ? () => onStation('hmi') : undefined} onAction={a => onAction?.(a)} />
    <group position={[0, 0, FURNITURE.ipc.position[2]-3.5]}>
    <Table p={[-.25, 0, 3.5]} width={FURNITURE.ipc.width} depth={FURNITURE.ipc.depth} />
    <Label text="MEJA IPC" p={[-.25, .82, 4.18]} width={1.4} size={.14} />
    <group position={[.58,1.68,3.23]} rotation={[-.08,0,0]}>
      <Block p={[0,0,0]} size={[1.05,.93,.04]} color="#f7faf9" />
      <Text font="/assets/gowning-r02/OpenSans-Regular.woff" position={[0,.32,.025]} fontSize={.079} color="#14395e">KEGIATAN IPC</Text>
      <Text font="/assets/gowning-r02/OpenSans-Regular.woff" position={[-.44,.03,.025]} anchorX="left" fontSize={.053} lineHeight={1.6} color="#244459">{'Penampilan dan integritas dus\nIdentitas bets, ED, dan barcode\nJumlah blister per karton\nHasil timbang dan jejak isi\nSegregasi reject dan rekonsiliasi'}</Text>
    </group>
    <Block p={[-.85, 1.16, 3.5]} size={[.6, .12, .48]} metal /><Block p={[-.85, 1.24, 3.5]} size={[.38, .03, .32]} color="#edf4f5" />
    <Label text={s.sampleAtIpc ? '35.40 g\nCONTOH DRAF' : 'TIMBANGAN IPC\n-- g'} p={[-.85, 1.36, 3.74]} width={.6} size={.045} />
    {s.sampleAtIpc && <Block p={[-.85, 1.34, 3.5]} size={[.30, .16, .22]} color="#f4f5eb" />}
    <Block p={[.65, 1.13, 3.55]} size={[.08, .12, .3]} color="#133d59" rotation={[0, .4, -.4]} />
    {[['SAMPEL IPC', '#2368a4', -.95, s.units.filter(u=>u.destination==='sample').length], ['ACCEPTED', '#219c78', .1, acceptedCount(s)], ['REJECT / HOLD', '#c14f50', 1.1, s.units.filter(u=>u.destination==='rejected'||u.destination==='pending_reject').length]].map(([label, color, x, count]) => <group key={String(label)} position={[Number(x), .58, 3.5]}>
      <Block p={[0, 0, 0]} size={[.8, .45, .8]} color={String(color)} /><Block p={[0,.228,0]} size={[.68,.018,.68]} color="#214354" /><Label text={`${label}\n${count} KARTON`} p={[0, .03, .41]} width={.72} size={.053} />
    </group>)}
    </group>
    <group position={FURNITURE.materials.position}>
      <Table p={[0,0,0]} width={FURNITURE.materials.width} depth={FURNITURE.materials.depth} />
      <Label text="KARTON / LEAFLET\nSCAN IDENTITAS" p={[0,1.75,0]} width={1.75} size={.11} />
      <Block p={[-.4,1.3,0]} size={[.55,.4,.5]} color="#eeeae3" /><Block p={[.45,1.17,0]} size={[.45,.15,.4]} color="#fffdf5" />
    </group>
    <group position={FURNITURE.clearance.position}>
      <Table p={[0,0,0]} width={FURNITURE.clearance.width} depth={FURNITURE.clearance.depth} />
      <Label text="LINE CLEARANCE\nSIM-TAB-001" p={[0,1.65,0]} width={1.75} size={.12} />
      <Block p={[0,1.13,0]} size={[.55,.04,.75]} color="#edf4f7" />
      {!s.residueRemoved && <Label text="SIM-TAB-009" p={[.25,1.24,.2]} width={.72} size={.07} color="#ffd4b2" />}
    </group>
    <group position={[MATERIAL_PORTAL.center[0]+.14, 1.26, -3.9]} rotation={[0, Math.PI / 2, 0]}>
      {[-.68, .68].map(x => <Block key={x} p={[x, 0, -.10]} size={[.06, 1.1, .55]} metal />)}
      <Block p={[0, .53, -.10]} size={[1.4, .06, .55]} metal /><Block p={[0, -.53, -.10]} size={[1.4, .06, .55]} metal />
      <Block p={[0, s.primaryHatchClosed ? 0 : 1.1, -.33]} size={[1.25, 1, .045]} metal />
      <Block p={[0, -.48, .5]} size={[1.4, .06, 1]} metal />
      <Block p={[0, s.secondaryHatchOpen ? 1.04 : 0, .08]} size={[1.25, 1, .045]} color={s.secondaryHatchOpen ? '#94becb' : '#789ca9'} />
      <Label text={s.secondaryHatchOpen ? 'SECONDARY TERBUKA\nPRIMARY TERTUTUP' : 'MATERIAL HATCH\nINTERLOCK'} p={[0, .05, .12]} width={1.2} size={.075} />
    </group>
    <group position={FURNITURE.receiving.position}><Block p={[0,.5,0]} size={[1.2,.8,1.5]} metal /><Label text="BLISTER\nSIM-TAB-001" p={[.62,.85,0]} rotation={[0,Math.PI/2,0]} width={1} size={.1} /></group>
    <group position={FURNITURE.feeding.position}>
      <Table p={[0,0,0]} width={FURNITURE.feeding.width} depth={FURNITURE.feeding.depth} />
      {[-.85,0,.85].flatMap(x => [-.32,.32].map(z => <group key={`${x}:${z}`} position={[x,1.13,z]}>
        {Array.from({length:7},(_,i) => <Block key={i} p={[0,i*.027,0]} size={[.58,.018,.38]} metal />)}
        <Block p={[0,.19,0]} size={[.50,.045,.30]} color="#d5e1e6" metal />
      </group>))}
    </group>
    <Table p={[5.9,0,-.55]} width={.72} depth={.8} /><Block p={[5.9,1.105,-.55]} size={[.72,.055,.52]} color="#26313a" />
    <CaseAndPallet controller={controller} />
    <FgTransfer controller={controller} />
    <Label text="RUANG SECONDARY PACKAGING\nPengemasan Sekunder" p={[-ROOM.width/2+.09,2.82,2.45]} rotation={[0,Math.PI/2,0]} width={3.2} size={.14} />
    <Label text="1. TERIMA & FEED BLISTER" p={[-7.4,2.72,-.55]} width={2.2} size={.11} />
    <Label text="2. CARTONING\nBlister + leaflet ke dus" p={[-1.8,2.9,-.55]} width={1.8} size={.11} />
    <Label text="3. CODING / PRINTING\nBets, ED, barcode" p={[2.0,2.8,-.55]} width={1.5} size={.10} />
    <Label text="4. CHECKWEIGHER\nPemeriksaan isi" p={[3.7,2.8,-.55]} width={1.5} size={.10} />
    <Label text="6. PALLETIZING\nTransfer FG Karantina" p={[8,2.63,2.9]} width={2} size={.10} />
    <Block p={[9,.012,2]} size={[4,.014,.035]} color="#e7c34b" />
    {[0,2].map(z=><group key={z}><Block p={[9,.85,z]} size={[4,.045,.045]} color="#e1b834" />{[7,9,10.95].map(x=><Block key={x} p={[x,.45,z]} size={[.055,.9,.055]} color="#e1b834" />)}</group>)}
    <Label text="JALUR TRANSFER MATERIAL" p={[9.85,1.13,2.02]} width={1.9} size={.08} />
    {((!s.firstIpc&&s.units.length>0)||(acceptedCount(s)>=RECIPE.target&&s.finalIpcRevision!==s.revision))&&!s.heldSample&&<group position={[3.6,1.13,.33]}><Block p={[0,0,0]} size={[.55,.045,.4]} metal /><Block p={[0,.10,0]} size={[.3,.16,.22]} color="#f7f4e9" /></group>}
    {Object.entries(STATIONS).map(([key, station], i) => key === 'hmi' && sharedPresentation && !passive && onStation ? null : <UnifiedInteractable key={key} id={'secondary-station-'+key} label={station.label} disabled={passive} onSelect={() => { if (!passive) onStation?.(key as Station); }}>
      <group position={[station.position[0], station.position[1]+.22, station.position[2]]}>
        <mesh><sphereGeometry args={[.065,12,8]} /><meshStandardMaterial color="#32c7ce" emissive="#19b6c1" emissiveIntensity={.25} /></mesh>
        <mesh><sphereGeometry args={[.18,12,8]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
        <Text font="/assets/gowning-r02/OpenSans-Regular.woff" position={[0,.12,.01]} fontSize={.055} color="#144560">{String(i+1).padStart(2,'0')}</Text>
      </group>
    </UnifiedInteractable>)}
  </group>;
}
