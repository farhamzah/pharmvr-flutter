import { Suspense, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import {isPresentationPaused, subscribePresentationPause} from '../player-resume-r01/presentationPause';
import * as THREE from 'three';
import { ColonyCounter } from './InspectionModels';
import { HardnessTester, FriabilityTester, DisintegrationTester } from '../../components/qc/PhysicalTesters';
import { HPLCSystem, DissolutionTester } from '../../components/qc/AnalyticalInstruments';
import { SampleReceivingStation, GlasswareInventory } from '../../components/qc/QCInventory';
import { AnalyticalBalance } from '../../components/qc/AnalyticalBalance';
import { WetChemistryBench } from '../../components/qc/WetChemistryBench';
import { Label } from './Architecture';
import { ISLANDS, ROOMS, roomAt, type Room } from './layout';
import { LAB_PROTOCOLS, SYNTHETIC_SAMPLE, teachingValue, type LabId } from './domain';
import { useQCComplexStore } from './store';
import RoomLayer from './RoomLayer';
import { Bar, Bottles, Cabinet, Chair, LED, P, Pane, PillMark, Plant, Round, Sign, Tray, Tube, Workbench, type V3 } from './PremiumKit';

/** Existing instrument geometry stays in use; the QC domain owns every learning action. */
function Passive({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const bay = useQCComplexStore(state => state.room + ':' + Math.round(state.position.x));
  useLayoutEffect(() => { ref.current?.traverse(o => { if (o instanceof THREE.Mesh) o.raycast = () => {}; }); }, [bay]);
  return <group ref={ref} userData={{ ignoreGaze: true }}>{children}</group>;
}
function Monitor({ at, title, chart, yaw = 0 }: { at: V3; title: string; chart?: boolean; yaw?: number }) {
  return <group position={at} rotation={[0, yaw, 0]}><Round at={[0, .39, 0]} size={[.77, .48, .045]} color="#233641" rough={.4} /><Sign at={[0, .39, .025]} width={.7} height={.4} title={title} sub="PharmVR / synthetic training" kind={chart ? 'chart' : 'procedure'} /><Tube at={[0, .12, 0]} height={.3} radius={.025} /><Round at={[0, -.01, .07]} size={[.38, .025, .25]} color="#6d838c" metal={.75} /><Round at={[0, -.025, .29]} size={[.4, .018, .13]} color="#334954" rough={.7} />{Array.from({ length: 6 }, (_, i) => <Bar key={i} at={[-.15 + i * .06, -.014, .3]} size={[.038, .003, .09]} color="#87999f" metal={.1} />)}</group>;
}
function Hood({ at, bio = false, yaw = 0 }: { at: V3; bio?: boolean; yaw?: number }) {
  return <group position={at} rotation={[0, yaw, 0]}><Workbench at={[0, 0, 0]} width={1.65} depth={.86} /><Bar at={[0, 1.57, -.36]} size={[1.61, 1.26, .08]} color="#c9d8d9" metal={.35} />
    {[-1, 1].map(s => <Bar key={s} at={[s * .78, 1.61, 0]} size={[.1, 1.29, .8]} color="#dce6e2" metal={.45} />)}
    <Round at={[0, 2.24, 0]} size={[1.68, .31, .88]} color="#e3e8e2" metal={.3} /><Bar at={[0, 2.15, .46]} size={[1.5, .12, .025]} color="#12758d" /><Label at={[0, 2.16, .48]} size={.07} color="white">{bio ? 'BIOLOGICAL SAFETY / SIM' : 'FUME HOOD / LOCAL EXTRACT'}</Label>
    <Pane at={[0, 1.82, .45]} size={[1.43, .56, .025]} opacity={.14} /><Bar at={[0, 1.55, .46]} size={[1.44, .035, .035]} /><LED at={[0, 2.05, -.1]} size={[1.31, .02, .035]} warm />
    {Array.from({ length: 11 }, (_, i) => <Bar key={i} at={[-.65 + i * .13, .98, .31]} size={[.04, .012, .11]} color="#3b5b67" />)}
    <Bottles at={[-.3, .99, 0]} columns={3} rows={1} color={bio ? '#d7dfe1' : '#b18a44'} /><Tube at={[0, 2.85, -.19]} height={.92} radius={.14} />
    <Sign at={[0, 2.48, .46]} width={1.36} height={.19} title={bio ? 'Kabinet keselamatan biologis' : 'Lemari asam'} sub={bio ? 'Pemilihan menurut kajian risiko' : 'Ekstraksi lokal untuk reagen'} />
  </group>;
}
function Chamber({ at, title, sub, yaw = 0 }: { at: V3; title: string; sub: string; yaw?: number }) {
  return <group position={at} rotation={[0, yaw, 0]}><Round at={[0, 1.08, 0]} size={[1.04, 2.16, .8]} color="#adbfc5" metal={.8} rough={.28} /><Round at={[0, 1.08, .42]} size={[.91, 1.7, .055]} color="#c9d6d5" metal={.5} /><Bar at={[0, 1.14, .456]} size={[.58, 1.21, .012]} color="#506970" metal={.25} />
    {[.68, .96, 1.24, 1.52].map((y, i) => <group key={y}><Bar at={[0, y, .47]} size={[.52, .018, .018]} /><Bottles at={[0, y, .475]} rows={1} columns={3} pitch={.14} scale={.72} color={i % 2 ? '#e6e4c1' : '#e8eded'} /></group>)}
    <Pane at={[0, 1.14, .53]} size={[.58, 1.21, .018]} opacity={.24} /><Round at={[.37, 1.1, .5]} size={[.027, .39, .034]} color="#536f7b" metal={.9} />
    <Sign at={[0, 1.99, .43]} width={.8} height={.23} title={title} sub={sub} kind="procedure" />
    {Array.from({ length: 6 }, (_, i) => <Bar key={i} at={[0, .115 + i * .022, .42]} size={[.85, .008, .01]} color="#3c5968" />)}
    {[-1, 1].map(s => <mesh key={s} position={[s * .4, .04, .25]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.045, .045, .035, 12]} /><meshStandardMaterial color="#324e5c" /></mesh>)}
  </group>;
}
function Sink({ at, yaw = 0, eye = false }: { at: V3; yaw?: number; eye?: boolean }) {
  return <group position={at} rotation={[0, yaw, 0]}><Workbench at={[0, 0, 0]} width={.73} depth={.65} /><Round at={[0, .973, 0]} size={[.6, .025, .46]} color="#9fb5bd" metal={.9} /><Round at={[0, .986, 0]} size={[.46, .018, .32]} color="#3c5e6a" metal={.75} /><mesh position={[0, 1.16, -.2]} rotation={[0, 0, Math.PI]}><torusGeometry args={[.17, .017, 8, 16, Math.PI]} /><meshStandardMaterial color="#c9dcdf" metalness={.9} roughness={.17} /></mesh>
    {eye && [-1, 1].map(s => <group key={s}><Tube at={[s * .13, 1.06, .12]} radius={.012} height={.17} color="#059074" /><Round at={[s * .13, 1.16, .12]} size={[.065, .035, .055]} color="#198e7d" /></group>)}
    <Sign at={[0, 1.64, -.21]} width={.75} height={.24} title={eye ? 'Emergency eyewash' : 'Cuci tangan'} sub={eye ? 'Akses harus selalu bebas' : 'Hand hygiene'} kind="procedure" />
    <Round at={[.28, 1.36, -.25]} size={[.13, .23, .09]} color="#e9efe8" /><Bar at={[.28, 1.33, -.19]} size={[.06, .05, .02]} color="#139ba5" />
  </group>;
}
function ArchiveRack({ at, yaw = 0, width = 1.55 }: { at: V3; yaw?: number; width?: number }) {
  return <group position={at} rotation={[0, yaw, 0]}>{[-1, 1].flatMap(a => [-1, 1].map(b => <Bar key={a + ':' + b} at={[a * (width / 2 - .035), 1.06, b * .23]} size={[.035, 2.12, .035]} />))}
    {[.2, .65, 1.1, 1.55, 2].map((y, i) => <group key={y}><Bar at={[0, y, 0]} size={[width, .035, .5]} />{[-1, 1].map(s => <group key={s}><Round at={[s * width * .24, y + .16, .02]} size={[width * .43, .28, .42]} color={i === 1 ? '#dbc16b' : '#b7d3de'} metal={.1} /><Bar at={[s * width * .24, y + .16, .235]} size={[width * .3, .12, .01]} color="#f3f4e9" metal={0} /><Bar at={[s * width * .24, y + .19, .244]} size={[width * .24, .012, .003]} color="#175276" metal={0} /></group>)}</group>)}
  </group>;
}
function Petri({ at }: { at: V3 }) {
  return <group position={at}>{[0, 1, 2, 3].map(i => <group key={i}><mesh position={[0, .022 + i * .035, 0]}><cylinderGeometry args={[.085, .085, .029, 20]} /><meshStandardMaterial color="#dfc46a" roughness={.35} /></mesh><mesh position={[0, .037 + i * .035, 0]}><cylinderGeometry args={[.09, .09, .008, 20]} /><meshStandardMaterial color="#dce8de" transparent opacity={.4} depthWrite={false} /></mesh></group>)}</group>;
}
function Microscope({ at, yaw = 0 }: { at: V3; yaw?: number }) {
  return <group position={at} rotation={[0, yaw, 0]}><Round at={[0, .025, 0]} size={[.29, .05, .3]} color="#e2e8df" /><Round at={[0, .22, -.1]} size={[.12, .38, .09]} color="#d1dcd7" /><Bar at={[0, .16, .015]} size={[.28, .025, .21]} color="#2a4853" />{[-1, 1].map(s => <Tube key={s} at={[s * .05, .43, -.015]} height={.19} radius={.026} rotate={[.4, 0, 0]} color="#304c57" />)}<Tube at={[0, .3, .035]} height={.11} radius={.03} /><mesh position={[.075, .24, -.085]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.055, .055, .04, 16]} /><meshStandardMaterial color="#355569" /></mesh></group>;
}
function Autoclave({ at }: { at: V3 }) {
  return <group position={at} rotation={[0, Math.PI, 0]}><Round at={[0, .96, 0]} size={[.95, 1.92, .78]} color="#afc0c4" metal={.85} /><mesh position={[0, 1.06, .43]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.33, .33, .075, 32]} /><meshStandardMaterial color="#8ca1aa" metalness={.9} roughness={.2} /></mesh><mesh position={[0, 1.06, .5]}><torusGeometry args={[.25, .016, 8, 24]} /><meshStandardMaterial color="#d2e2df" metalness={.9} /></mesh>{[0, Math.PI / 3, 2 * Math.PI / 3].map(a => <group key={a} position={[0, 1.06, .54]} rotation={[0, 0, a]}><Bar size={[.5, .025, .025]} color="#6f8e9e" /></group>)}<Sign at={[0, 1.72, .41]} width={.76} height={.23} title="Autoklaf" sub="Sterilization / SIM" kind="procedure" /></group>;
}
function Counter({ at, yaw = 0, width = 2.8, title, sub, monitor = true }: { at: V3; yaw?: number; width?: number; title: string; sub: string; monitor?: boolean }) {
  return <group position={at} rotation={[0, yaw, 0]}><Round at={[0, .48, 0]} size={[width, .9, 1.05]} radius={.12} color="#e3e8e0" metal={.15} /><Round at={[0, .1, 0]} size={[width, .16, 1.08]} color="#99aeb5" metal={.85} radius={.07} /><Round at={[0, .98, 0]} size={[width + .1, .08, 1.12]} color="#a6b9be" metal={.85} rough={.2} radius={.1} /><LED at={[0, .89, .545]} size={[width - .12, .018, .015]} warm /><LED at={[0, .2, .545]} size={[width - .16, .015, .015]} warm /><Sign at={[0, .54, .54]} width={width - .14} height={.37} title={title} sub={sub} symbol="reception" />{monitor && <Monitor at={[-.54, 1.03, 0]} title="QC / SAMPLE CHECK-IN" />}<Tray at={[.56, 1.03, 0]} color="#168b9c" /></group>;
}
function Flask({ at, color = '#debe45' }: { at: V3; color?: string }) {
  return <group position={at}><mesh position={[0, .105, 0]}><coneGeometry args={[.1, .2, 18, 1, true]} /><meshStandardMaterial color="#deeff1" transparent opacity={.28} side={THREE.DoubleSide} roughness={.12} metalness={.12} depthWrite={false} /></mesh><Tube at={[0, .25, 0]} height={.13} radius={.025} color="#bddee4" /><mesh position={[0, .042, 0]}><cylinderGeometry args={[.075, .09, .06, 18]} /><meshStandardMaterial color={color} transparent opacity={.75} roughness={.2} /></mesh></group>;
}
function InstrumentDetail() {
  return <group name="QC-Reference-Instrument-Details">
<RoomLayer id="physics">    <group position={[6.65, 1.68, -8.43]}><mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.27, .27, .15, 32]} /><meshStandardMaterial color="#c5e0e6" transparent opacity={.22} roughness={.12} depthWrite={false} /></mesh>{[-1, 1].map(s => <mesh key={s} position={[0, 0, s * .08]}><torusGeometry args={[.27, .008, 6, 40]} /><meshStandardMaterial color="#a3c0c9" metalness={.8} /></mesh>)}<Tube at={[0, 0, 0]} height={.24} radius={.02} rotate={[Math.PI / 2, 0, 0]} /><Bar at={[0, -.08, 0]} size={[.018, .33, .13]} color="#cee0e2" /></group>
    {[5.02, 5.38].map(x => <Tube key={x} at={[x, 1.7, -8.52]} height={.75} radius={.022} />)}<Round at={[5.2, 2.07, -8.51]} size={[.48, .13, .27]} color="#9aafb5" metal={.75} /><Tube at={[5.2, 1.86, -8.5]} height={.32} radius={.044} />
</RoomLayer><RoomLayer id="chemistry">    <Flask at={[-9.75, .99, -6.8]} color="#deba35" /><Flask at={[-9.35, .99, -6.8]} color="#bf75ae" /><Tube at={[-9.75, 1.4, -6.86]} height={.8} radius={.009} /><Bar at={[-9.62, 1.72, -6.86]} size={[.26, .013, .013]} /><Tube at={[-9.48, 1.5, -6.86]} height={.46} radius={.012} color="#97cedc" />
</RoomLayer><RoomLayer id="instruments">    <group position={[-1.3, 1.01, -6.85]}><Round size={[.45, .04, .16]} color="#e0e8e2" />{[-.14, 0, .14].map(x => <group key={x}><Tube at={[x, .22, 0]} height={.38} radius={.019} color="#e0eceb" /><Round at={[x, .4, 0]} size={[.05, .08, .05]} color="#1878a7" /><Tube at={[x, .01, 0]} height={.2} radius={.008} color="#a7d6dd" /></group>)}</group>
</RoomLayer><RoomLayer id="physics">    <group position={[6.93, 1.03, -6.78]}><Bar size={[.43, .018, .04]} /><Bar at={[-.13, 0, .04]} size={[.02, .02, .12]} /><Bar at={[.11, 0, .04]} size={[.02, .02, .12]} /><Round at={[.03, .027, 0]} size={[.13, .035, .08]} color="#274e63" /></group>
</RoomLayer>  </group>;
}
function RoomDetails({ room }: { room: Room }) {
  const north = room.bounds[2] < 0, x = (room.bounds[0] + room.bounds[1]) / 2, width = Math.min(room.bounds[1] - room.bounds[0] - .7, 6.1), yaw = north ? 0 : Math.PI;
  const en: Record<string, string> = { reception: 'Sample Receiving', chemistry: 'Chemical Analysis Lab', instruments: 'Instrumental Analysis Lab', physics: 'Physical Analysis Lab', microbiology: 'Microbiology Lab', stability: 'Stability & Retained Samples', documentation: 'QC Data & Records' };
  return <group><Sign at={[x, 2.72, north ? -9.32 : 9.32]} yaw={yaw} width={width} height={.5} title={room.title} sub={en[room.id]} symbol={room.id} />
    <Sign at={[x, 2.86, north ? -3.65 : 3.65]} yaw={yaw} width={width} height={.54} title={room.title} sub={en[room.id]} symbol={room.id} />
    {[-1, 1].map(s => <Tube key={s} at={[x + s * width * .4, 3.23, north ? -3.65 : 3.65]} height={.6} radius={.009} />)}
    <group position={[room.bounds[1] - .16, 1.92, north ? -3.15 : 3.15]} rotation={[0, -Math.PI / 2, 0]}><Sign at={[0, 0, 0]} width={1.25} height={.8} title={room.id === 'documentation' ? 'Integritas Data' : 'QC / Area Kerja'} sub={room.id === 'reception' ? 'Label / Segel / Jumlah\nChain of custody\nRegistrasi LIMS latihan' : room.id === 'documentation' ? 'Data awal dipertahankan\nReview peran berwenang\nTanpa auto-release batch' : 'Alat / Area / Sampel\nStatus diperiksa dahulu\nData sintetis untuk latihan'} kind="procedure" /></group>
    {room.id !== 'reception' && <group position={[room.bounds[0] + .16, 1.98, north ? -4.55 : 4.65]} rotation={[0, Math.PI / 2, 0]}><Round size={[2.15, 1.13, .055]} color="#f1f2e9" radius={.08} /><LED at={[-1.06, 0, -.01]} size={[.02, 1.08, .02]} warm /><LED at={[0, .55, -.01]} size={[2.1, .018, .02]} warm /><Sign at={[0, 0, .04]} width={2.05} height={1.04} kind="brand" title="PharmVR" /></group>}
    {room.id !== 'reception' && room.id !== 'stability' && <Cabinet at={[room.bounds[1] - .6, 0, north ? -5.5 : 5.2]} yaw={-Math.PI / 2} width={2.35} binders={room.id === 'documentation'} />}
  </group>;
}
export default function QCEquipment() {
  const record = useQCComplexStore(s => s.record), physics = record.labs.physics;
  const paused = useSyncExternalStore(subscribePresentationPause, isPresentationPaused);
  return <group name="QC-Premium-Reference-Interior"><Suspense fallback={null}><Passive>
    <RoomLayer id="reception"><group position={[-10.85, .15, 6]} rotation={[0, Math.PI / 2, 0]}><SampleReceivingStation position={[0, 0, 0]} sampleIdentity={SYNTHETIC_SAMPLE} compact /></group></RoomLayer>
    <RoomLayer id="physics"><group position={[5.2, 1.15, -8.43]} scale={1.4}><HardnessTester position={[0, 0, 0]} controlledReadout={{ running: physics.running, paused, value: physics.read ? teachingValue(record, 'physics') : undefined }} /></group><group position={[6.65, 1.12, -8.43]} scale={1.35}><FriabilityTester position={[0, 0, 0]} /></group>
    <DisintegrationTester position={[8.4, 1.03, -8.43]} /><DissolutionTester position={[10.45, 1.03, -8.43]} /></RoomLayer>
    <RoomLayer id="instruments"><HPLCSystem position={[-2.4, 1, -8.43]} /><HPLCSystem position={[-.65, 1, -8.43]} /></RoomLayer><RoomLayer id="chemistry"><WetChemistryBench position={[-8.9, .96, -8.43]} /><GlasswareInventory position={[-10.55, 1.03, -8.5]} />
    <AnalyticalBalance position={[-10.5, .98, -6.45]} /></RoomLayer>
  </Passive></Suspense>
    {ISLANDS.map(i => <RoomLayer key={i.id} id={roomAt({x:i.x,z:i.z})}><group name={'Premium-' + i.id}><Workbench at={[i.x, 0, i.z]} width={i.width} depth={i.depth} yaw={i.yaw} island title={i.title} sub={i.sub} />
      <group position={[i.x, .985, i.z]} rotation={[0, i.yaw, 0]}><Tray at={[-i.width * .25, 0, 0]} color={i.id.includes('chemistry') ? '#9963ae' : '#2084ae'} /><Tray at={[i.width * .15, 0, 0]} color="#d4ad2f" columns={3} />{i.width > 2.2 && <Bar at={[i.width * .37, .03, -.1]} size={[.19, .04, .18]} color="#e8eeee" metal={.5} />}</group>
    </group></RoomLayer>)}
<RoomLayer id="reception">    <Counter at={[-10.87, 0, 6]} yaw={Math.PI / 2} width={2.9} title="QC Reception" sub="Resepsi QC / Registrasi LIMS" monitor={false} />
    <Counter at={[-6.82, 0, 5.2]} yaw={-Math.PI / 2} width={2.35} title="Sample Drop-off" sub="Penyerahan sampel sintetis" />
    <Cabinet at={[-6.72, 0, 7.8]} yaw={-Math.PI / 2} width={1.35} binders />
    <Sign at={[-11.8, 2.05, 3.5]} yaw={Math.PI / 2} width={2.2} height={1.15} kind="brand" title="PharmVR" /><Plant at={[-11.25, 0, 8.7]} scale={.85} />
</RoomLayer><RoomLayer id="chemistry">    <Hood at={[-5.65, 0, -8.45]} /><Sink at={[-11.25, 0, -3.3]} eye />
    <Cabinet at={[-11.7, .98, -7.7]} yaw={Math.PI / 2} width={1.25} height={1.55} />
</RoomLayer><RoomLayer id="instruments">    <Monitor at={[1.75, 1, -8.43]} title="HPLC / CHROMATOGRAM" chart /><Round at={[1.25, 1.12, -8.5]} size={[.7, .31, .5]} color="#e2e7e2" /><Pane at={[1.25, 1.27, -8.45]} size={[.46, .035, .31]} opacity={.4} /><Sign at={[1.25, 1.55, -9.26]} title="UV-Vis" sub="Spectrophotometry" width={1.3} height={.29} symbol="instruments" />
</RoomLayer><RoomLayer id="physics">    {[[5.2, 'Kekerasan Tablet', 'Tablet hardness'], [6.65, 'Friabilitas', 'Friability'], [8.4, 'Waktu Hancur', 'Disintegration'], [10.45, 'Disolusi', 'Dissolution']].map(([x, title, sub]) => <Sign key={title} at={[Number(x), 2.15, -9.3]} width={1.32} height={.28} title={String(title)} sub={String(sub)} symbol="physics" />)}
    <Bottles at={[10.8, .98, -7.96]} columns={3} rows={1} scale={.8} />
</RoomLayer><RoomLayer id="documentation">    <group position={[-3.5, 0, 8.4]} rotation={[0, Math.PI, 0]}><Monitor at={[-.9, .99, 0]} title="PharmVR / LIMS REVIEW" /><Monitor at={[.9, .99, 0]} title="QC / AUTHORIZED REVIEW" /><Cabinet at={[0, 1.55, -.68]} width={3.5} height={.82} binders /></group>
    <Chair at={[-4.4, 0, 7.1]} /><Chair at={[-2.6, 0, 7.1]} /><Plant at={[-5.5, .98, 8.45]} scale={.35} />
</RoomLayer><RoomLayer id="microbiology">    <Hood at={[.1, 0, 8.45]} yaw={Math.PI} bio /><Chamber at={[1.75, 0, 8.45]} title="INC-01 / SIM" sub="35 C / latihan" yaw={Math.PI} /><Chamber at={[3.05, 0, 8.45]} title="INC-02 / SIM" sub="22 C / latihan" yaw={Math.PI} /><Autoclave at={[4.5, 0, 8.45]} />
    <Sink at={[-.4, 0, 7]} yaw={Math.PI / 2} /><Microscope at={[4.2, .985, 6.55]} yaw={Math.PI} /><group position={[3.52,.985,6.48]} rotation={[0,Math.PI,0]} scale={.75}><ColonyCounter ready={record.labs.microbiology.prepared} read={record.labs.microbiology.read}/></group><Petri at={[3.92,.985,6.84]}/><Chair at={[5.15, 0, 7.4]} stool />
</RoomLayer><RoomLayer id="stability">    {[4.9, 6.45, 8].map((z, i) => <Chamber key={z} at={[6.77, 0, z]} title={'ST-0' + (i + 1) + ' / SIM'} sub={i === 1 ? '40 C / 75% RH' : '30 C / 75% RH'} yaw={Math.PI / 2} />)}
    <ArchiveRack at={[9.15, 0, 8.55]} width={1.65} /><ArchiveRack at={[11.35, 0, 5.3]} yaw={-Math.PI / 2} width={1.55} /><Cabinet at={[11.35, 0, 7.35]} yaw={-Math.PI / 2} width={1.6} />
    <Sign at={[11.8, 1.95, 3.1]} yaw={-Math.PI / 2} width={1.45} height={.65} title="ENVIRONMENTAL MONITORING" sub="Log kondisi / SIM" symbol="stability" kind="chart" />
</RoomLayer>    <InstrumentDetail />{ROOMS.map(room => <RoomLayer key={room.id} id={room.id}><RoomDetails room={room} /></RoomLayer>)}
  </group>;
}
