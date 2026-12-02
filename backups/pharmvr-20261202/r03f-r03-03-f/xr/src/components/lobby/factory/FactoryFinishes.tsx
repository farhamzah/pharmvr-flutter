import {useMemo} from 'react';
import * as THREE from 'three';
import {Blocks, type Block} from '../AtriumPrimitives';
import {hall, mapDesk, portalPoint, portals, viraDesk, viraPosition} from './factoryLayout';

const warm = '#fff0cd';
const bronze = '#b9a284';
const halocenter = -1.58;

function canvas2d(width: number, height: number) {
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height;
  return {image, ctx: image.getContext('2d')!};
}

function gridNoise(x: number, y: number) {
  const hash = (ix: number, iy: number) => {
    const n = Math.imul(ix ^ 2654435761, 1597334677) ^ Math.imul(iy, 3812015801);
    return ((n ^ (n >>> 15)) >>> 0) / 4294967295;
  };
  const ix = Math.floor(x), iy = Math.floor(y);
  const a = x - ix, b = y - iy;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const upper = THREE.MathUtils.lerp(hash(ix, iy), hash(ix + 1, iy), u);
  const lower = THREE.MathUtils.lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), u);
  return THREE.MathUtils.lerp(upper, lower, v);
}

export function makeFactoryStone() {
  const size = 512;
  const {image, ctx} = canvas2d(size, size);
  const pixels = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cloud = gridNoise(x / 111 + 23, y / 111 + 2);
      const detail = gridNoise(x / 34, y / 29 + 13);
      const flow = x * .008 - y * .005 + 1.68 * cloud + detail * .24;
      const filament = Math.pow(1 - Math.abs(Math.sin(flow * 3.2)), 24);
      const mineral = Math.pow(1 - Math.abs(Math.sin(flow * 6.8 + .41)), 12);
      const seam = x < 2 || y < 2;
      const base = 187 + cloud * 30 + detail * 8 - filament * 26 - mineral * 10 - (seam ? 38 : 0);
      const index = (y * size + x) * 4;
      pixels.data[index] = base + 6;
      pixels.data[index + 1] = base + 3;
      pixels.data[index + 2] = base - 2;
      pixels.data[index + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return image;
}

function paintFloorLighting() {
  const {image, ctx} = canvas2d(1536, 1152);
  const scale = image.width / (hall.halfWidth * 2);
  const pixel = (x: number, z: number) => ({
    x: (x + hall.halfWidth) * scale,
    y: (z + hall.halfDepth) / (hall.halfDepth * 2) * image.height,
  });

  const glow = (x: number, z: number, radius: number, aspect: number, color: string) => {
    const point = pixel(x, z);
    const size = radius * scale;
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(1, aspect);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
    gradient.addColorStop(0, color);
    gradient.addColorStop(.58, color.replace(/,[^,]+\)$/, ',.06)'));
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-size, -size, size * 2, size * 2);
    ctx.restore();
  };

  for (const portal of portals) {
    for (const side of [-1, 1]) {
      const edge = side * (portal.width / 2 + .20);
      const a = portalPoint(portal, edge, .13);
      const b = portalPoint(portal, edge, 3.35);
      const origin = pixel(a.x, a.z), end = pixel(b.x, b.z);
      const light = ctx.createLinearGradient(origin.x, origin.y, end.x, end.y);
      light.addColorStop(0, 'rgba(255,225,176,.56)');
      light.addColorStop(.37, 'rgba(255,233,203,.23)');
      light.addColorStop(1, 'rgba(255,247,230,0)');
      const farLeft = portalPoint(portal, edge - .18, 3.35);
      const farRight = portalPoint(portal, edge + .18, 3.35);
      const nearRight = portalPoint(portal, edge + .065, .13);
      const corners = [a, nearRight, farRight, farLeft].map(p => pixel(p.x, p.z));
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.moveTo(corners[0].x, corners[0].y);
      corners.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
      ctx.closePath();
      ctx.fill();
    }
  }

  glow(mapDesk.x, mapDesk.z + .36, 1.92, .65, 'rgba(37,43,48,.32)');
  glow(mapDesk.x, mapDesk.z + .71, 1.81, .52, 'rgba(255,205,144,.26)');
  glow(viraDesk.x, viraDesk.z, 1.65, .55, 'rgba(37,43,48,.26)');
  glow(viraPosition.x, viraPosition.z, .65, .62, 'rgba(23,31,40,.29)');
  glow(0, halocenter, 4.95, .88, 'rgba(255,226,187,.23)');
  return image;
}

export function FactoryFloorLighting() {
  const image = useMemo(paintFloorLighting, []);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .005, 0]}>
    <planeGeometry args={[hall.halfWidth * 2, hall.halfDepth * 2]}/>
    <meshBasicMaterial transparent depthWrite={false} toneMapped={false}>
      <canvasTexture attach="map" args={[image]} colorSpace={THREE.SRGBColorSpace} anisotropy={4}/>
    </meshBasicMaterial>
  </mesh>;
}

function crownGraphic() {
  const {image, ctx} = canvas2d(2048, 192);
  const shade = ctx.createLinearGradient(0, 0, 0, image.height);
  shade.addColorStop(0, '#2d4660'); shade.addColorStop(.48, '#132b42'); shade.addColorStop(1, '#1c3e5a');
  ctx.fillStyle = shade; ctx.fillRect(0, 0, image.width, image.height);
  ctx.textAlign = 'center';
  for (let i = 0; i < 4; i++) {
    const cx = 256 + 512 * i;
    ctx.save();
    ctx.translate(cx, 42);
    ctx.fillStyle = '#d2ebfc';
    ctx.beginPath();
    ctx.moveTo(-26, 24); ctx.lineTo(-26, 2); ctx.lineTo(-10, 10); ctx.lineTo(-10, 2);
    ctx.lineTo(5, 10); ctx.lineTo(5, 2); ctx.lineTo(18, 10); ctx.lineTo(18, -12);
    ctx.lineTo(25, -12); ctx.lineTo(29, 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1f3d57';
    [-18, -5, 8].forEach(x => ctx.fillRect(x, 12, 5, 7));
    ctx.restore();
    ctx.fillStyle = '#f0f7ff';
    ctx.font = '700 45px "Segoe UI", Arial'; ctx.fillText('FACTORY LOBBY', cx, 121, 455);
    ctx.fillStyle = '#e7c99f';
    ctx.font = '600 17px "Segoe UI", Arial'; ctx.fillText('PHARMVR  /  ORIENTASI INDUSTRI FARMASI', cx, 151, 452);
  }
  return image;
}

const slots: Block[] = [-9.6, -6.4, 6.4, 9.6].flatMap(x =>
  Array.from({length: 11}, (_, i) => ({p: [x, 5.05, -7.4 + i * 1.48], s: [.27, .022, .65]})));

export function FactoryCeiling() {
  const fascia = useMemo(crownGraphic, []);
  return <>
    <mesh position={[0, hall.height + .065, 0]}>
      <boxGeometry args={[22.35, .18, 17.16]}/>
      <meshStandardMaterial color="#eee8df" roughness={.58} emissive="#d8d2c8" emissiveIntensity={.48}/>
    </mesh>
    <Blocks items={[-9.6, -6.4, 6.4, 9.6].map(x => ({p: [x, 5.175, 0], s: [.95, .225, 16.72]}))}
      color="#ac8e6d" roughness={.39} metalness={.26}/>
    <Blocks items={slots} color="#373d43" roughness={.48} metalness={.36}/>
    {[-10.0, -6.82, -5.98, 5.98, 6.82, 10.0].map(x => <mesh key={x} position={[x, 5.051, 0]}>
      <boxGeometry args={[.043, .018, 16.39]}/><meshBasicMaterial color={warm} toneMapped={false}/>
    </mesh>)}
    <group position={[0, 0, halocenter]}>
      <mesh position={[0, 5.18, 0]}>
        <cylinderGeometry args={[3.47, 3.47, .16, 96]}/>
        <meshPhysicalMaterial color="#e5ded1" metalness={.13} roughness={.42} clearcoat={.34}/>
      </mesh>
      <mesh position={[0, 5.083, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.18, 3.32, 96]}/><meshBasicMaterial color={warm} toneMapped={false}/>
      </mesh>
      <mesh position={[0, 4.97, 0]}>
        <cylinderGeometry args={[2.68, 2.40, .36, 96]}/>
        <meshPhysicalMaterial color="#eee5d9" metalness={.22} roughness={.33} clearcoat={.42}/>
      </mesh>
      <mesh position={[0, 4.49, 0]}>
        <cylinderGeometry args={[2.17, 2.17, .66, 96, 1, true, -Math.PI / 4]}/>
        <meshBasicMaterial toneMapped={false}><canvasTexture attach="map" args={[fascia]} colorSpace={THREE.SRGBColorSpace}/></meshBasicMaterial>
      </mesh>
      <mesh position={[0, 4.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.177, .033, 8, 96]}/><meshBasicMaterial color={warm} toneMapped={false}/>
      </mesh>
      <mesh position={[0, 4.13, 0]}>
        <cylinderGeometry args={[2.23, 2.23, .09, 96]}/><meshStandardMaterial color={bronze} metalness={.57} roughness={.31}/>
      </mesh>
      <mesh position={[0, 4.078, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.025, 2.195, 96]}/><meshBasicMaterial color={warm} toneMapped={false}/>
      </mesh>
      <mesh position={[0, 4.076, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.029, 96]}/><meshStandardMaterial color="#e6e2df" metalness={.19} roughness={.37} emissive="#b9b1a3" emissiveIntensity={.23}/>
      </mesh>
    </group>
  </>;
}
