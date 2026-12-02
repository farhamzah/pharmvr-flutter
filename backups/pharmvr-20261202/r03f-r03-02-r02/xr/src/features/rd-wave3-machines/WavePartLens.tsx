import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AmbientLight, Box3, Color, DirectionalLight, PerspectiveCamera, Sphere, Vector3 } from 'three';
import { useAppStore } from '../../stores/useAppStore';

const detailLayer = 12;
const backdrop = new Color('#c9d6d4');
type Props = { open: boolean; machineName: string; part: string | null };

function PartLens({ machineName, part }: { machineName: string; part: string }) {
  const { scene, gl } = useThree();
  const enabledPart = useRef(false);
  const detail = useMemo(() => ({
    camera: new PerspectiveCamera(42, 1, .025, 45),
    key: new DirectionalLight('#e8f9ff', 2.2),
    fill: new AmbientLight('#e4f1ee', 1.15),
    origin: new Vector3(),
    radius: 0,
    width: 0,
    height: 0,
  }), []);

  useLayoutEffect(() => {
    const selected = scene.getObjectByName(machineName)?.getObjectByName(part);
    if (!selected) return;
    const sphere = new Box3().setFromObject(selected).getBoundingSphere(new Sphere());
    if (!Number.isFinite(sphere.radius) || sphere.radius <= 0) return;
    detail.origin.copy(sphere.center);
    detail.radius = sphere.radius;
    detail.camera.layers.set(detailLayer);
    detail.fill.layers.set(detailLayer);
    detail.key.layers.set(detailLayer);
    detail.key.position.copy(detail.origin).add(new Vector3(2.4, 3, 2.2));
    detail.key.target.position.copy(detail.origin);
    detail.width = 0;
    detail.height = 0;
    selected.traverse(node => { if (!node.userData.wave3FocusMarker) node.layers.enable(detailLayer); });
    scene.add(detail.fill, detail.key, detail.key.target);
    const ignoreWorldClick = (event: MouseEvent) => event.stopImmediatePropagation();
    gl.domElement.addEventListener('click', ignoreWorldClick, true);
    enabledPart.current = true;
    return () => {
      enabledPart.current = false;
      selected.traverse(node => node.layers.disable(detailLayer));
      scene.remove(detail.fill, detail.key, detail.key.target);
      gl.domElement.removeEventListener('click', ignoreWorldClick, true);
    };
  }, [scene, gl, machineName, part, detail]);

  useFrame(({ scene, gl, camera, size }) => {
    if (!enabledPart.current || gl.xr.isPresenting) {
      gl.render(scene, camera);
      return;
    }
    const lens = detail.camera;
    if (detail.width !== size.width || detail.height !== size.height) {
      detail.width = size.width;
      detail.height = size.height;
      const aspect = Math.max(.25, size.width / Math.max(size.height, 1));
      lens.aspect = aspect;
      lens.updateProjectionMatrix();
      if (size.width <= 700 && aspect < 1) lens.projectionMatrix.elements[9] = -.36;
      else lens.projectionMatrix.elements[8] = Math.min(.42, 390 / Math.max(1, size.width));
      lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
      const radius = Math.max(.55, detail.radius * 4.3 * Math.max(1, .82 / aspect));
      lens.position.set(.54 * radius, .40 * radius, .73 * radius).add(detail.origin);
      lens.lookAt(detail.origin);
    }
    const background = scene.background;
    scene.background = backdrop;
    try {
      gl.render(scene, lens);
    } finally {
      scene.background = background;
    }
  }, 1);
  return null;
}

/** A close-up of the selected mesh in the original Canvas; the player remains in place. */
export function WavePartLens({ open, machineName, part }: Props) {
  const spatial = useAppStore(state => state.isVRActive || state.platform === 'cardboard');
  return open && part && !spatial ? <PartLens machineName={machineName} part={part}/> : null;
}
