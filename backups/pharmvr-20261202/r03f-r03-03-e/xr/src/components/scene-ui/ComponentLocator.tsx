import { Line } from '@react-three/drei';

type Point = [number, number, number];
const ignoreRay = () => null;

/** The inspection panel owns the text. The machine carries only a small locator. */
export function ComponentLocator({point, anchor = point, selected = true}: {
  point: Point; anchor?: Point; selected?: boolean;
}) {
  return <group userData={{ignoreGaze:true}}>
    {anchor !== point && selected && <Line points={[point,anchor]} color="#4dc4bd" lineWidth={1.3}
      transparent opacity={.8} depthTest={false} raycast={ignoreRay}/>}
    <group position={anchor}>
      <mesh renderOrder={18} raycast={ignoreRay}>
        <sphereGeometry args={[selected ? .024 : .027,12,8]}/>
        <meshBasicMaterial color={selected ? '#ffd177' : '#62e8df'} depthTest={false}/>
      </mesh>
      {selected && <mesh renderOrder={17} raycast={ignoreRay}>
        <ringGeometry args={[.047,.055,24]}/>
        <meshBasicMaterial color="#ffd177" depthTest={false} transparent opacity={.9}/>
      </mesh>}
    </group>
  </group>;
}
