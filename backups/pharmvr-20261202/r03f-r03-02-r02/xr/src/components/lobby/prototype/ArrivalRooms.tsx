
import { Interactive, useXR } from '@react-three/xr';
import { RoundedBox } from '@react-three/drei';
import { Blocks, CanvasSign, type Block } from '../AtriumPrimitives';
import { AtriumPlant } from './AtriumPlant';
import { progressFields, progressMessage, progressValue, type ProgressView } from './arrivalProgress';
import { bays, entryDoors, targets, type EntryDoorId } from './arrivalLayout';
import {useLobbyExhibitMotion} from '../../../features/learning-gallery-r01/LobbyExhibitMotion';
import {PremiumProgressSeats,PremiumProgressMonitor} from '../../../features/learning-gallery-r01/PremiumProgress';

function makeShell(halfWidth: number, back: number): Block[] {
  const front = -5.26;
  const length = front - back;
  const center = (front + back) / 2;
  return [
    { p: [0, -.07, center], s: [halfWidth * 2 + .16, .14, length] },
    { p: [0, 1.58, back - .08], s: [halfWidth * 2 + .18, 3.16, .16] },
    { p: [-halfWidth - .08, 1.58, center], s: [.16, 3.16, length] },
    { p: [halfWidth + .08, 1.58, center], s: [.16, 3.16, length] },
    { p: [0, 3.21, center], s: [halfWidth * 2 + .20, .10, length] },
  ];
}

// Keep the guarded transfer lane visibly open behind its door; a solid rear panel read as a wall to walk through.
const factoryRearFlank = (bays.factory.halfWidth * 2 + .18 - entryDoors.factoryEntry.width) / 2;
const factoryShell: Block[] = [
  ...makeShell(bays.factory.halfWidth, bays.factory.back).filter((_, i) => i !== 1),
  ...[-1, 1].map(side => ({
    p: [side * (entryDoors.factoryEntry.width / 2 + factoryRearFlank / 2), 1.58, bays.factory.back - .08] as [number, number, number],
    s: [factoryRearFlank, 3.16, .16] as [number, number, number],
  })),
  {p: [0, 3.02, bays.factory.back - .08], s: [entryDoors.factoryEntry.width, .28, .16]},
];
const factoryContinuation: Block[] = [
  {p: [0, -.07, bays.factory.back - 1.5], s: [bays.factory.halfWidth * 2 + .16, .14, 3]},
  ...[-1, 1].map(side => ({p: [side * (bays.factory.halfWidth + .08), 1.58, bays.factory.back - 1.5] as [number, number, number],
    s: [.16, 3.16, 3] as [number, number, number]})),
  {p: [0, 3.21, bays.factory.back - 1.5], s: [bays.factory.halfWidth * 2 + .20, .10, 3]},
  {p: [0, 1.58, bays.factory.back - 3.08], s: [bays.factory.halfWidth * 2 + .18, 3.16, .16]},
];
const progressShell = makeShell(bays.progress.halfWidth, bays.progress.back);
const sideBenches: Block[] = [-1, 1].flatMap(side => [
  { p: [side * 1.49, .23, -9.27], s: [.90, .46, 1.21] },
  { p: [side * 1.85, .62, -9.27], s: [.17, .32, 1.18] },
]);
const monitorCards = progressFields.slice(0, 8);

export function FactoryVestibule({connected=false}:{connected?:boolean}={}) {
  return <group name="Transisi ke fasilitas pabrik">
    <Blocks items={factoryShell} color="#a2aeb2" metalness={.18} roughness={.48}/>
    {!connected&&<Blocks items={factoryContinuation} color="#a2aeb2" metalness={.18} roughness={.48}/>}
    {!connected&&<CanvasSign text="LOBBY PABRIK" sub="Factory Lobby" width={2.05} height={.51}
      position={[0, 1.78, bays.factory.back - 2.985]} bg="#224963"/>}
    {!connected&&[.5, 1.5, 2.5].map(offset => <mesh key={offset} position={[0, 3.135, bays.factory.back - offset]}>
      <boxGeometry args={[2.86, .035, .066]}/><meshBasicMaterial color="#fff0d9" toneMapped={false}/>
    </mesh>)}
    {[-5.78, -6.62, -7.46, -8.3].map(z => <mesh key={z} position={[0, 3.135, z]}>
      <boxGeometry args={[2.86, .035, .066]}/><meshBasicMaterial color="#fff0d9" toneMapped={false}/>
    </mesh>)}
    {[-1, 1].map(side => <mesh key={side} position={[side * 1.43, .016, -7.35]}>
      <boxGeometry args={[.035, .015, 4.12]}/><meshBasicMaterial color="#a8d8ed" toneMapped={false}/>
    </mesh>)}
  </group>;
}

export function ArrivalDestinationFrame({ id }: { id: EntryDoorId }) {
  const door = entryDoors[id];
  const frame = door.width / 2;
  const bay = bays[door.bay];
  const flank = bay.halfWidth - frame;
  return <group position={[door.x, 0, door.z]}>
    <Blocks items={[-1, 1].map(side => ({
      p: [side * (frame + flank / 2), 1.55, -.095], s: [flank + .025, 3.1, .20],
    }))} color="#748790" metalness={.37} roughness={.42}/>
    <Blocks items={[
      { p: [-frame, 1.44, .019], s: [.104, 2.88, .19] },
      { p: [frame, 1.44, .019], s: [.104, 2.88, .19] },
      { p: [0, 2.855, .016], s: [door.width + .10, .15, .19] },
      { p: [0, .013, .04], s: [door.width, .024, .29] },
    ]} color="#c2ad8e" metalness={.66} roughness={.3}/>
    <RoundedBox args={[door.width + .10, .212, .15]} position={[0, 3.036, .045]} radius={.028} smoothness={3}>
      <meshStandardMaterial color="#1c3b50" metalness={.36} roughness={.31}/>
    </RoundedBox>
    <CanvasSign text={targets[id].title.toUpperCase()} width={door.width - .06} height={.177}
      position={[0, 3.036, .125]} bg="#1c3b50"/>
    {[-1, 1].map(side => <mesh key={side} position={[side * (frame - .018), 1.44, .121]}>
      <boxGeometry args={[.015, 2.68, .014]}/><meshBasicMaterial color="#ffe6be" toneMapped={false}/>
    </mesh>)}
  </group>;
}

export function ProgressRoom({ view, select }: { view: ProgressView; select: () => void }) {
  const { isPresenting } = useXR();
  const {enabled:ownerPreview}=useLobbyExhibitMotion();
  return <group position={[targets.progress.x, 0, 0]} name="Ruang Progres Saya">
    <Blocks items={progressShell} color="#c6c6ba" metalness={.14} roughness={.43}/>
    {ownerPreview?<PremiumProgressSeats/>:<Blocks items={sideBenches} color="#47616b" metalness={.22} roughness={.53}/>}
    {[-1, 1].map(side => <group key={side}>
      <mesh position={[side * 2.27, 2.93, -8.03]}>
        <boxGeometry args={[.036, .043, 5.18]}/><meshBasicMaterial color="#ffe8c2" toneMapped={false}/>
      </mesh>
      <mesh position={[side * 2.25, .31, -8.17]}>
        <boxGeometry args={[.115, .58, 5.34]}/><meshStandardMaterial color="#59737d" roughness={.43}/>
      </mesh>
      <AtriumPlant at={[side * 1.715, 0, -10.5]} scale={.89} turn={side * 1.13}/>
    </group>)}
    <mesh position={[0, .012, -7.65]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.33, 4.44]}/><meshStandardMaterial color="#81949a" metalness={.19} roughness={.44}/>
    </mesh>
    <CanvasSign text="KEMBALI KE LOBBY PREMIUM" width={2.65} height={.27}
      position={[0, 2.77, -5.34]} rotation={[0, Math.PI, 0]} bg="#39515c"/>
    <Interactive onSelect={() => { if (isPresenting) select(); }}>
      <group position={[0, 1.78, -10.80]} onClick={event => {
        if (isPresenting) return;
        event.stopPropagation();
        select();
      }}>
        {ownerPreview?<PremiumProgressMonitor view={view}/>:<><RoundedBox args={[3.48, 1.74, .13]} radius={.065} smoothness={4}>
          <meshStandardMaterial color="#344853" metalness={.65} roughness={.26}/>
        </RoundedBox>
        <mesh position={[0, 0, .069]}>
          <planeGeometry args={[3.34, 1.60]}/><meshBasicMaterial color="#142b3e"/>
        </mesh>
        <CanvasSign text="PROGRES SAYA" sub={progressMessage[view.status]} width={3.14} height={.34}
          position={[0, .574, .081]} bg="#234b64"/>
        {monitorCards.map(([field, label], i) => <CanvasSign key={field}
          text={label} sub={progressValue(view, field)} width={1.51} height={.239}
          position={[i % 2 ? .798 : -.798, .253 - Math.floor(i / 2) * .275, .081]} bg="#23445a"/>)}</>}
      </group>
    </Interactive>
  </group>;
}

