import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const HYGIENE_ASSET_URL = `${import.meta.env.BASE_URL}assets/hygiene/hygiene-station-B.glb`;
const reflections = new WeakMap<THREE.WebGLRenderer, { target: THREE.WebGLRenderTarget; owners: number }>();

/** One cached local GLB, private instances/materials. Never dispose shared geometry/textures.
 * Local neutral reflection room changes station metals only, not room lighting.
 */
export function useHygieneAsset(component?: 'SensorFaucet'): THREE.Group {
  const { scene } = useGLTF(HYGIENE_ASSET_URL, false);
  const { gl } = useThree();
  const model = useMemo(() => {
    scene.updateMatrixWorld(true);
    const source = component ? scene.getObjectByName(component) : scene;
    if (!source) throw new Error(`Hygiene GLB component missing: ${component}`);
    const clone = source.clone(true) as THREE.Group;
    source.matrixWorld.decompose(clone.position, clone.quaternion, clone.scale);
    const materials = new Map<THREE.Material, THREE.Material>();
    clone.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true; object.receiveShadow = true;
      const privateMaterial = (original: THREE.Material) => {
        if (!materials.has(original)) materials.set(original, original.clone());
        return materials.get(original)!;
      };
      object.material = Array.isArray(object.material)
        ? object.material.map(privateMaterial) : privateMaterial(object.material);
    });
    return clone;
  }, [scene, component]);
  useEffect(() => {
    let reflection = reflections.get(gl);
    if (!reflection) {
      const generator = new THREE.PMREMGenerator(gl);
      const room = new RoomEnvironment(gl);
      reflection = {target: generator.fromScene(room, 0.06), owners: 0};
      room.dispose(); generator.dispose(); reflections.set(gl, reflection);
    }
    reflection.owners++;
    const materials = new Set<THREE.Material>();
    model.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => {
        materials.add(material);
        if (material instanceof THREE.MeshStandardMaterial) {
          material.envMap = reflection!.target.texture; material.envMapIntensity = 0.65;
          material.needsUpdate = true;
        }
      });
    });
    return () => {
      materials.forEach(material => material.dispose());
      if (--reflection!.owners === 0) { reflection!.target.dispose(); reflections.delete(gl); }
    };
  }, [model, gl]);
  return model;
}
