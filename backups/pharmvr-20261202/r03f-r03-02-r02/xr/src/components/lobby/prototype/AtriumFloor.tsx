import {useEffect,useMemo} from 'react';
import * as THREE from 'three';

function hash(x:number,y:number){
  return ((Math.imul(x,1597334677)^Math.imul(y,3812015801))>>>0)/4294967295;
}

function noise(x:number,y:number){
  const ix=Math.floor(x),iy=Math.floor(y);
  const tx=x-ix,ty=y-iy;
  const u=tx*tx*(3-2*tx),v=ty*ty*(3-2*ty);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash(ix,iy),hash(ix+1,iy),u),
    THREE.MathUtils.lerp(hash(ix,iy+1),hash(ix+1,iy+1),u),v);
}

function stoneTexture(){
  const canvas=document.createElement('canvas');
  const size=768;
  canvas.width=canvas.height=size;
  const context=canvas.getContext('2d')!;
  const image=context.createImageData(size,size);
  for(let y=0;y<size;y++){
    for(let x=0;x<size;x++){
      const u=x/size*10,v=y/size*8;
      const tileX=Math.floor(u),tileY=Math.floor(v);
      const edge=Math.min(u-tileX,v-tileY,1-u+tileX,1-v+tileY);
      const cut=hash(tileX,tileY);
      const px=(u-tileX)*(tileX%2===0?1:-1)+cut*3;
      const py=v-tileY+cut*5;
      const warp=noise(px*3.5,py*3.5)*2.4+noise(px*13,py*12)*.38;
      const grain=noise(px*68,py*68);
      const vein=1-Math.abs(Math.sin(6.5*(px*.7+py)+warp));
      const streak=Math.pow(vein,12)*14+Math.pow(vein,3)*5;
      const clouds=noise(px*4.5,py*4.5)*23+noise(px*19,py*19)*7;
      const grout=edge<.007?27*(1-edge/.007):0;
      const base=161+clouds+(cut-.5)*18+grain*5-streak-grout;
      const i=(y*size+x)*4;
      image.data[i]=base+8;
      image.data[i+1]=base+6;
      image.data[i+2]=base+4;
      image.data[i+3]=255;
    }
  }
  context.putImageData(image,0,0);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}

/** Approximate the low-frequency light reflected by the fixed architecture in one floor pass.
 * There is no extra camera, render target, or scene duplication. Machinery and people are not mirrored.
 */
const floorLight = /* glsl */`
varying vec3 vAtriumFloor;

float roundedAtriumFrame(vec2 point, vec2 halfSize, float radius) {
  vec2 d = abs(point) - halfSize + radius;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - radius;
}

vec3 atriumReflectedLight(vec3 baseLight) {
  vec3 reflected = reflect(normalize(vAtriumFloor - cameraPosition), vec3(0.0, 1.0, 0.0));
  float grazes = pow(1.0 - clamp(reflected.y, 0.0, 1.0), 2.0);
  float tWall = (-4.61 - vAtriumFloor.z) / min(reflected.z, -0.001);
  vec3 wall = vAtriumFloor + reflected * max(0.0, tWall);
  float towardWall = step(0.0, tWall) * smoothstep(0.02, 0.15, -reflected.z);
  float portalX = wall.x - 5.0 * floor((wall.x + 2.5) / 5.0);
  float outer = roundedAtriumFrame(vec2(portalX, wall.y - 1.83), vec2(1.92, 1.86), 0.38);
  float inner = roundedAtriumFrame(vec2(portalX, wall.y - 1.40), vec2(1.52, 1.49), 0.29);
  float portal = (1.0 - smoothstep(-0.22, 0.24, outer)) * towardWall * (1.0 - smoothstep(7.1, 7.5, abs(wall.x)));
  float edgeLight = (0.27 * exp2(-6.0 * inner * inner) + 0.73 * exp2(-47.0 * inner * inner)) * portal;
  float floorBreakup = 0.8 + 0.2 * sin(3.6 * vAtriumFloor.x + sin(8.0 * vAtriumFloor.z));
  float darkening = portal * grazes * floorBreakup * 0.47;
  vec3 light = mix(baseLight, vec3(0.065, 0.136, 0.212), darkening);

  float tRing = (4.98 - vAtriumFloor.y) / max(0.02, reflected.y);
  vec2 ceiling = vAtriumFloor.xz + reflected.xz * tRing;
  float radius = length(ceiling - vec2(0.0, 0.65));
  float innerRing = radius - 2.35;
  float outerRing = radius - 3.64;
  float ring = exp2(-17.0 * innerRing * innerRing) + 0.75 * exp2(-14.0 * outerRing * outerRing);
  ring *= 1.0 - smoothstep(8.0, 25.0, tRing);

  float side = reflected.x < 0.0 ? -1.0 : 1.0;
  float tWindow = (side * 8.7 - vAtriumFloor.x) / (side * max(0.005, abs(reflected.x)));
  vec3 windowHit = vAtriumFloor + reflected * max(0.0, tWindow);
  float panes = smoothstep(0.8, 1.2, windowHit.y) * (1.0 - smoothstep(3.1, 4.05, windowHit.y));
  panes *= step(0.0, tWindow) * (1.0 - smoothstep(6.2, 7.7, abs(windowHit.z - 2.15)));
  float paneDistance = fract((windowHit.z + 4.1) / 2.4) - 0.5;
  float mullion = 1.0 - exp2(-24.0 * paneDistance * paneDistance);
  float tEntry = (9.61 - vAtriumFloor.z) / max(0.001, reflected.z);
  vec3 entry = vAtriumFloor + reflected * max(0.0, tEntry);
  float entryDistance = roundedAtriumFrame(vec2(entry.x, entry.y - 1.55), vec2(1.92, 1.52), 0.36);
  float entryGlow = exp2(-13.0 * entryDistance * entryDistance) * step(0.0, tEntry) * smoothstep(0.04, 0.16, reflected.z);
  float plinthDistance = roundedAtriumFrame(vAtriumFloor.xz, vec2(2.613, 1.142), 0.54);
  float plinthGlow = smoothstep(-0.015, 0.028, plinthDistance) * exp2(-28.0 * plinthDistance * plinthDistance);
  vec3 bounce = vec3(0.38, 0.68, 1.05) * edgeLight * 0.88
    + vec3(0.92, 0.68, 0.39) * entryGlow * 0.32
    + vec3(0.93, 0.69, 0.41) * ring * 0.57
    + vec3(0.51, 0.68, 0.84) * panes * (0.68 + 0.32 * mullion) * 0.27;
  return light + bounce * (0.36 + 0.64 * grazes) * floorBreakup + vec3(0.065, 0.31, 0.56) * plinthGlow;
}
`;

function finishFloor(shader:THREE.WebGLProgramParametersWithUniforms){
  shader.vertexShader=shader.vertexShader
    .replace('#include <common>','#include <common>\nvarying vec3 vAtriumFloor;')
    .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvAtriumFloor = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <common>','#include <common>\n'+floorLight)
    .replace('#include <opaque_fragment>','outgoingLight = atriumReflectedLight(outgoingLight);\n#include <opaque_fragment>');
}

export function AtriumFloor(){
  const map=useMemo(stoneTexture,[]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <mesh rotation={[-Math.PI/2,0,0]} position={[0,.003,2.23]}>
    <planeGeometry args={[17.96,15.24]}/>
    <meshStandardMaterial map={map} metalness={.08} roughness={.29} envMapIntensity={.48} onBeforeCompile={finishFloor}/>
  </mesh>;
}
