import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {Interactive, useXR} from '@react-three/xr';
import {SRGBColorSpace, type CanvasTexture, type Vector2} from 'three';
import {equipmentPhotoUrl, factoryAreaNotes, factoryEquipment} from './factoryGuide';
import {departments, factoryDestinations, hall, type DepartmentId} from './factoryLayout';

export const screenWidth = 1024;
export const screenHeight = 480;
export const screenSize = [2.44, 1.10] as const;
export const screenAngle = Math.PI / 2 - .42;
export const screenPosition = [0, 1.07, 0] as const;

type ScreenTab = 'map' | 'equipment';
type Button = {x: number; y: number; w: number; h: number; label: string; active?: boolean; key: string; select: () => void};
type ScreenView = {tab: ScreenTab; area: DepartmentId; machine: number};

const initialView: ScreenView = {tab: 'map', area: 'production', machine: 0};
const cyan = '#9deaff', ink = '#e8f6ff', muted = '#9abbd1', gold = '#ffdb9c';
const chart = {x: 34, y: 176, w: 520, h: 264};
const areaPin = (x: number, z: number) => [294 + x * 17.65, 307 + z * 12.8] as const;

function screenButtons(view: ScreenView, setView: (view: ScreenView) => void): Button[] {
  const {tab, area, machine} = view;
  const tabs = (['map', 'equipment'] as const).map((name, i) => ({
    x: i === 0 ? 629 : 791, y: 20, w: i === 0 ? 151 : 205, h: 54, label: i === 0 ? 'DENAH' : 'PERALATAN',
    key: name, active: tab === name, select: () => setView({...view, tab: name}),
  }));
  const areaGap = 8;
  const areaWidth = (screenWidth - 56 - areaGap * (departments.length - 1)) / departments.length;
  const areas = departments.map((portal, i) => {
    const id = portal.id as DepartmentId;
    return {x: 28 + i * (areaWidth + areaGap), y: 91, w: areaWidth, h: 53, label: portal.short, key: id, active: id === area,
      select: () => setView({...view, area: id, machine: 0})};
  });
  const choices = tab === 'equipment' ? factoryEquipment[area].map((item, i) => ({
    x: 28, y: 158 + i * 48, w: 461, h: 43, label: item.name, key: 'machine-' + i, active: machine === i,
    select: () => setView({...view, machine: i}),
  })) : departments.map(portal => {
    const [x, y] = areaPin(portal.x, portal.z);
    const id = portal.id as DepartmentId;
    return {x: x - 32, y: y - 19, w: 64, h: 38, label: portal.short, key: 'pin-' + id, active: area === id,
      select: () => setView({...view, area: id, machine: 0})};
  });
  return [...tabs, ...areas, ...choices];
}

function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color = ink, weight = 600) {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px "Segoe UI", Arial, sans-serif';
  ctx.fillText(value, x, y);
}

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, border?: string, radius = 10) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1.6; ctx.stroke(); }
}

function copy(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, width: number, size: number,
  color = muted, weight = 500) {
  let line = '';
  ctx.font = weight + ' ' + size + 'px "Segoe UI", Arial, sans-serif';
  for (const word of value.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (line && ctx.measureText(next).width > width) { text(ctx, line, x, y, size, color, weight); y += size + 7; line = word; }
    else line = next;
  }
  if (line) text(ctx, line, x, y, size, color, weight);
  return y + size + 7;
}

function drawEquipmentPhoto(ctx: CanvasRenderingContext2D, image: HTMLImageElement | null | undefined, position: string) {
  const x = 526, y = 179, size = 226;
  box(ctx, x, y, size, size, '#1b394f', '#658fa8', 11);
  if (!image) {
    text(ctx, image === null ? 'Gambar tidak tersedia' : 'Memuat gambar...', x + 18, y + size / 2, 17, muted);
    return;
  }
  const width = image.naturalWidth / 2, height = image.naturalHeight / 2;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 11);
  ctx.clip();
  ctx.drawImage(image, position.endsWith('right') ? width : 0, position.startsWith('bottom') ? height : 0,
    width, height, x, y, size, size);
  ctx.restore();
}

function draw(canvas: HTMLCanvasElement, view: ScreenView, buttons: Button[], photo?: HTMLImageElement | null) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const background = ctx.createLinearGradient(0, 0, screenWidth, screenHeight);
  background.addColorStop(0, '#071a31'); background.addColorStop(.66, '#0b2941'); background.addColorStop(1, '#123f55');
  ctx.fillStyle = background; ctx.fillRect(0, 0, screenWidth, screenHeight);
  text(ctx, 'PHARMVR  /  DIREKTORI PABRIK', 30, 38, 17, cyan, 700);
  text(ctx, view.tab === 'map' ? 'Peta fasilitas' : 'Katalog peralatan', 28, 72, 34);
  const department = departments.find(portal => portal.id === view.area)!;
  const destination = department.scene && factoryDestinations[department.scene];
  if (view.tab === 'map') {
    box(ctx, chart.x, chart.y, chart.w, chart.h, '#112e46', '#356381');
    const [left, top] = areaPin(-hall.halfWidth, -hall.halfDepth), [right, bottom] = areaPin(hall.halfWidth, hall.halfDepth);
    box(ctx, left, top, right - left, bottom - top, '#193e55', '#588ca6', 12);
    ctx.strokeStyle = '#224d64'; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = left + 13; x < right; x += 25) { ctx.moveTo(x, top + 2); ctx.lineTo(x, bottom - 2); }
    for (let y = top + 16; y < bottom; y += 20) { ctx.moveTo(left + 2, y); ctx.lineTo(right - 2, y); }
    ctx.stroke();
    ctx.strokeStyle = cyan; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.beginPath();
    ctx.moveTo(294, bottom); ctx.lineTo(294, top); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, 'LOBBY PREMIUM', 231, bottom + 18, 15, muted, 700);
    text(ctx, 'ANDA DI SINI', 192, 311, 13, cyan, 700);
    box(ctx, 574, 161, 422, 285, '#112d43', '#487b93');
    text(ctx, 'DEPARTEMEN ' + department.number, 600, 200, 19, gold, 700);
    text(ctx, department.title, 598, 243, 33);
    text(ctx, destination?.title ?? (department.id==='rnd'?'R&D / review Owner':'Scene belum tersedia'), 599, 278, 24, cyan);
    copy(ctx, factoryAreaNotes[view.area], 599, 319, 369, 22);
    text(ctx, destination ? 'AKSES SESUAI AKUN' : department.id==='rnd'?'REVIEW OWNER / DRAF LOKAL':'BELUM TERHUBUNG', 599, 412, 17, gold, 700);
  } else {
    const item = factoryEquipment[view.area][view.machine];
    box(ctx, 506, 158, 490, 287, '#112e46', '#487b93');
    if (item) {
      drawEquipmentPhoto(ctx, photo, item.photo[1]);
      text(ctx, item.room.toUpperCase(), 770, 196, 15, cyan, 700);
      const description = copy(ctx, item.name, 770, 233, 207, 25, ink, 730);
      copy(ctx, item.purpose, 770, description + 5, 207, 18);
      text(ctx, 'ILUSTRASI PHARMVR', 527, 425, 14, cyan, 700);
    } else {
      text(ctx, department.title, 530, 216, 34);
      copy(ctx, factoryAreaNotes[view.area], 530, 258, 435, 23);
      text(ctx, 'Belum ada peralatan yang dimodelkan.', 530, 397, 21, cyan);
    }
  }
  for (const button of buttons) {
    const {x, y, w, h, label, key, active} = button;
    box(ctx, x, y, w, h, active ? '#b5edff' : '#153c57', active ? '#d9f5ff' : '#487b93', 9);
    const list = key.startsWith('machine-');
    ctx.textAlign = list ? 'left' : 'center';
    text(ctx, label, list ? x + 16 : x + w / 2, y + h / 2 + 7, list ? 22 : 20, active ? '#062a42' : ink, 700);
    ctx.textAlign = 'left';
  }
  text(ctx, 'SENTUH AREA ATAU PILIH PERALATAN', 28, 469, 14, muted, 700);
  text(ctx, 'ORIENTASI SIMULASI  /  ILUSTRASI', 732, 469, 14, muted, 700);
}

export function FactoryTouchscreen({reachable}: {reachable: () => boolean}) {
  const [view, setView] = useState(initialView);
  const {isPresenting} = useXR();
  const canvas = useMemo(() => Object.assign(document.createElement('canvas'), {width: screenWidth, height: screenHeight}), []);
  const texture = useRef<CanvasTexture>(null);
  const buttons = useMemo(() => screenButtons(view, setView), [view]);
  const photo = view.tab === 'equipment' ? factoryEquipment[view.area][view.machine]?.photo : undefined;
  const photoUrl = photo && equipmentPhotoUrl(photo);
  const [loadedPhoto, setLoadedPhoto] = useState<{url: string; image: HTMLImageElement | null}>();
  useEffect(() => {
    if (!photoUrl) return;
    const image = new Image();
    image.onload = () => setLoadedPhoto({url: photoUrl, image});
    image.onerror = () => setLoadedPhoto({url: photoUrl, image: null});
    image.src = photoUrl;
    return () => { image.onload = image.onerror = null; };
  }, [photoUrl]);

  useLayoutEffect(() => {
    draw(canvas, view, buttons, loadedPhoto?.url === photoUrl ? loadedPhoto?.image : undefined);
    if (texture.current) texture.current.needsUpdate = true;
  }, [canvas, view, buttons, photoUrl, loadedPhoto]);

  const tap = (uv?: Vector2) => {
    if (!uv || !reachable()) return;
    const x = uv.x * screenWidth, y = (1 - uv.y) * screenHeight;
    buttons.find(b => x >= b.x && y >= b.y && x < b.x + b.w && y < b.y + b.h)?.select();
  };

  return <Interactive onSelect={({intersection}) => tap(intersection?.uv)}>
    <mesh name="FacilityTouchscreen" userData={{tab: view.tab, area: view.area, machine: view.machine}}
      onClick={event => {
        event.stopPropagation();
        if (!isPresenting && event.delta < 6) tap(event.uv);
      }}>
      <planeGeometry args={[...screenSize]}/>
      <meshBasicMaterial toneMapped={false}>
        <canvasTexture ref={texture} attach="map" args={[canvas]} colorSpace={SRGBColorSpace} anisotropy={4}/>
      </meshBasicMaterial>
    </mesh>
  </Interactive>;
}
