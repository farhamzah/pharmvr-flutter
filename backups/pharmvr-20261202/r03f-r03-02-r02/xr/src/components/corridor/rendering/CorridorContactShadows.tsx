/* Rendering algorithm adapted from @react-three/drei 9.122.0 ContactShadows.
MIT License

Copyright (c) 2020 react-spring

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import React, { useRef } from 'react';
import { extend, useFrame, type Object3DNode, type ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';
import { HorizontalBlurShader, VerticalBlurShader } from 'three-stdlib';

// Corridor-only ownership adapter. Rendering follows installed Drei 9.122.0 ContactShadows.
// Each intrinsic host owns its resources; Fiber calls dispose on real host removal,
// not React effect replay. No resource is shared with another mounted shadow.
class CorridorContactShadowOwner extends THREE.Group {
  readonly target: THREE.WebGLRenderTarget;
  readonly blurTarget: THREE.WebGLRenderTarget;
  readonly plane: THREE.PlaneGeometry;
  readonly depthMaterial: THREE.MeshDepthMaterial;
  readonly horizontal: THREE.ShaderMaterial;
  readonly vertical: THREE.ShaderMaterial;
  readonly blurPlane: THREE.Mesh;
  readonly shadowMaterial: THREE.MeshBasicMaterial;
  readonly shadowCamera: THREE.OrthographicCamera;

  constructor(width: number, height: number, resolution: number, color: THREE.ColorRepresentation,
    opacity: number, near: number, far: number, depthWrite: boolean, renderOrder?: number) {
    super();
    this.rotation.x = Math.PI / 2;
    this.target = new THREE.WebGLRenderTarget(resolution, resolution);
    this.blurTarget = new THREE.WebGLRenderTarget(resolution, resolution);
    this.blurTarget.texture.generateMipmaps = this.target.texture.generateMipmaps = false;
    this.plane = new THREE.PlaneGeometry(width, height).rotateX(Math.PI / 2);
    this.depthMaterial = new THREE.MeshDepthMaterial();
    this.depthMaterial.depthTest = this.depthMaterial.depthWrite = false;
    this.depthMaterial.onBeforeCompile = shader => {
      shader.uniforms = { ...shader.uniforms, ucolor: { value: new THREE.Color(color) } };
      shader.fragmentShader = shader.fragmentShader.replace('void main() {',
        `uniform vec3 ucolor;
           void main() {
          `);
      shader.fragmentShader = shader.fragmentShader.replace('vec4( vec3( 1.0 - fragCoordZ ), opacity );',
        'vec4( ucolor * fragCoordZ * 2.0, ( 1.0 - fragCoordZ ) * 1.0 );');
    };
    this.horizontal = new THREE.ShaderMaterial(HorizontalBlurShader);
    this.vertical = new THREE.ShaderMaterial(VerticalBlurShader);
    this.vertical.depthTest = this.horizontal.depthTest = false;
    // Both blur passes replace this material before rendering; avoid an unused default allocation.
    this.blurPlane = new THREE.Mesh(this.plane, this.horizontal);
    this.shadowMaterial = new THREE.MeshBasicMaterial({transparent: true, map: this.target.texture, opacity, depthWrite});
    const mesh = new THREE.Mesh(this.plane, this.shadowMaterial);
    mesh.scale.set(1, -1, 1);
    mesh.rotation.set(-Math.PI / 2, 0, 0);
    if (renderOrder !== undefined) mesh.renderOrder = renderOrder;
    this.shadowCamera = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, near, far);
    this.add(mesh, this.shadowCamera);
  }

  blur(gl: THREE.WebGLRenderer, amount: number) {
    this.blurPlane.visible = true;
    this.blurPlane.material = this.horizontal;
    this.horizontal.uniforms.tDiffuse.value = this.target.texture;
    this.horizontal.uniforms.h.value = amount * 1 / 256;
    gl.setRenderTarget(this.blurTarget);
    gl.render(this.blurPlane, this.shadowCamera);
    this.blurPlane.material = this.vertical;
    this.vertical.uniforms.tDiffuse.value = this.blurTarget.texture;
    this.vertical.uniforms.v.value = amount * 1 / 256;
    gl.setRenderTarget(this.target);
    gl.render(this.blurPlane, this.shadowCamera);
    this.blurPlane.visible = false;
  }

  renderShadow(gl: THREE.WebGLRenderer, scene: THREE.Scene, blur: number, smooth: boolean) {
    const background = scene.background;
    const overrideMaterial = scene.overrideMaterial;
    this.visible = false;
    scene.background = null;
    scene.overrideMaterial = this.depthMaterial;
    gl.setRenderTarget(this.target);
    gl.render(scene, this.shadowCamera);
    this.blur(gl, blur);
    if (smooth) this.blur(gl, blur * 0.4);
    gl.setRenderTarget(null);
    this.visible = true;
    scene.overrideMaterial = overrideMaterial;
    scene.background = background;
  }

  dispose() {
    // RenderTarget.dispose releases its framebuffer, depthbuffer and owned color texture.
    // Do not separately dispose the target textures or the shared-within-owner blur plane.
    this.target.dispose();
    this.blurTarget.dispose();
    this.plane.dispose();
    this.depthMaterial.dispose();
    this.horizontal.dispose();
    this.vertical.dispose();
    this.shadowMaterial.dispose();
  }
}

extend({ CorridorContactShadowOwner });
declare module '@react-three/fiber' {
  interface ThreeElements {
    corridorContactShadowOwner: Object3DNode<CorridorContactShadowOwner, typeof CorridorContactShadowOwner>;
  }
}

type Props = Pick<ThreeElements['group'], 'position' | 'rotation' | 'visible' | 'name' | 'renderOrder'> & {
  scale?: number | [number, number]; frames?: number; opacity?: number;
  width?: number; height?: number; blur?: number; near?: number; far?: number;
  resolution?: number; smooth?: boolean; color?: THREE.ColorRepresentation; depthWrite?: boolean;
};
export function CorridorContactShadows({scale=10, frames=Infinity, opacity=1, width=1, height=1,
  blur=1, near=0, far=10, resolution=512, smooth=true, color='#000000', depthWrite=false, renderOrder, ...props}: Props) {
  const owner = useRef<CorridorContactShadowOwner>(null);
  width *= Array.isArray(scale) ? scale[0] : scale || 1;
  height *= Array.isArray(scale) ? scale[1] : scale || 1;
  // Match Drei's render-local frame budget, including resets on component rerender.
  let count = 0;
  useFrame(({gl, scene}) => {
    if (owner.current && (frames === Infinity || count < frames)) {
      count++;
      owner.current.renderShadow(gl, scene, blur, smooth);
    }
  });
  return <corridorContactShadowOwner ref={owner}
    args={[width, height, resolution, color, opacity, near, far, depthWrite, renderOrder]} {...props} />;
}
