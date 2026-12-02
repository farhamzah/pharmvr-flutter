import {useEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {Box3, Box3Helper, Color} from 'three';

/** Outline only the existing named assembly. The camera and machine remain under their usual owners. */
export function PartMarker({part}: {part: string}) {
  const scene = useThree(s => s.scene);
  const outline = useMemo(() => {
    const group = scene.getObjectByName('B03-xl')?.getObjectByName(part);
    if (!group) return null;
    const bounds = new Box3().setFromObject(group);
    if (bounds.isEmpty()) return null;
    return new Box3Helper(bounds.expandByScalar(.018), new Color('#ffba36'));
  }, [scene, part]);
  useEffect(() => () => {
    if (!outline) return;
    outline.geometry.dispose();
    if (!Array.isArray(outline.material)) outline.material.dispose();
  }, [outline]);
  return outline ? <primitive object={outline} raycast={() => null}/> : null;
}
