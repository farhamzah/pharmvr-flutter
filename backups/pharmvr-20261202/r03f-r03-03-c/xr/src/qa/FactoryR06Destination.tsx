import {useLayoutEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import {CanvasSign} from '../components/lobby/AtriumPrimitives';
import {factoryAreaNotes} from '../components/lobby/factory/factoryGuide';
import {departments, factoryDestinations, type FactoryScene} from '../components/lobby/factory/factoryLayout';
import {HygieneArchitecture} from '../components/hygiene/architecture/HygieneRoom';
import {QAOfficeRoom} from '../components/qa/QAOfficeRoom';
import {QCLabRoom} from '../components/qc/QCLabRoom';
import {DissolutionTester, HPLCSystem} from '../components/qc/AnalyticalInstruments';
import {RawMaterialWarehouseArchitecture} from '../components/rawMaterialWarehouse/architecture/RawMaterialWarehouseArchitecture';
import {RawMaterialWarehouseProps} from '../components/rawMaterialWarehouse/props/RawMaterialWarehouseProps';
import {rawMaterialWarehouseSpawnPosition} from '../data/sceneLayouts/rawMaterialWarehouseLayout';
import {TrainingRoomArchitecture} from '../components/training-safety/architecture/TrainingRoomArchitecture';

export type PreviewScene = FactoryScene | 'training_room';
type Camera = {position: [number, number, number]; yaw: number; pitch: number};
const cameras: Partial<Record<PreviewScene, Camera>> = {
  hygiene: {position: [.5, 1.65, -2.75], yaw: 2.28, pitch: -.095},
  qa_office: {position: [1.5, 1.65, 2.1], yaw: .33, pitch: -.14},
  qc_lab: {position: [2.0, 1.65, 3.7], yaw: .14, pitch: -.12},
  raw_material_warehouse: {position: rawMaterialWarehouseSpawnPosition, yaw: -.58, pitch: .03},
  training_room: {position: [0, 1.65, -3], yaw: Math.PI, pitch: -.045},
};

// Local review mounts the scene's models, without the session or evidence lifecycle of the canonical scene.
export default function FactoryR06Destination({destination}: {destination: PreviewScene}) {
  const pose = cameras[destination] ?? {position: [0, 1.65, 2.4] as [number, number, number], yaw: 0, pitch: 0};
  const area = departments.find(portal => portal.scene === destination);
  useLayoutEffect(() => () => {
    if (document.body.dataset.r06Destination === destination) delete document.body.dataset.r06Destination;
  }, [destination]);
  useFrame(({camera, gl}) => {
    if (gl.xr.isPresenting) return;
    camera.position.set(...pose.position);
    camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
    document.body.dataset.r06Destination = destination;
  }, -1);

  return <group name={'R06Preview:' + destination}>
    <color attach="background" args={['#c6d2d9']}/>
    <hemisphereLight args={['#ecf9ff', '#a9a89f', 1.2]}/>
    <directionalLight position={[1.6, 5, 4.4]} intensity={2.15}/>
    {destination === 'hygiene' && <HygieneArchitecture/>}
    {destination === 'qa_office' && <QAOfficeRoom/>}
    {destination === 'training_room' && <TrainingRoomArchitecture/>}
    {destination === 'qc_lab' && <>
      <QCLabRoom/>
      <DissolutionTester position={[.5, .89, .2]}/>
      <HPLCSystem position={[3.8, .89, -4]}/>
    </>}
    {destination === 'raw_material_warehouse' && <>
      <RawMaterialWarehouseArchitecture/>
      <RawMaterialWarehouseProps/>
    </>}
    {destination !== 'training_room' && !cameras[destination] && <group position={[0, 1.58, -2.1]}>
      <CanvasSign text={factoryDestinations[destination].title} sub="RUANG ORIENTASI" width={3.78} height={.72} position={[0, .36, 0]}/>
      <CanvasSign text={area ? factoryAreaNotes[area.id as keyof typeof factoryAreaNotes] : ''} wrap
        width={3.78} height={.85} position={[0, -.43, 0]} bg="#0f2e4b"/>
    </group>}
  </group>;
}
