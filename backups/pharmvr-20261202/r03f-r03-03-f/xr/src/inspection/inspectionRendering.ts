import type {WebGLRenderer} from 'three';

/** gl.clear(DEPTH_BUFFER_BIT) respects the previous material's depth-write mask.
 * Transparent GLB guards leave it false; enable writes before clearing world depth.
 * The next material sets its own mask normally. No camera, object or task mutation.
 */
export function clearInspectionDepth(renderer:Pick<WebGLRenderer,'state'|'clearDepth'>):void{
  renderer.state.buffers.depth.setMask(true);
  renderer.clearDepth();
}
