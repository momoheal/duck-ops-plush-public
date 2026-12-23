import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
// All signed-zero input combinations yield the exact legacy quaternion.
const ZERO_ROTATIONS = Array.from({ length: 8 }, (_, i) => new Quaternion().setFromEuler(
  new Euler(i & 1 ? -0 : 0, i & 2 ? -0 : 0, i & 4 ? -0 : 0),
));

/**
 * Scratch transform for instanced scenery, not a scene node. Match Object3D's
 * Euler order, pre-multiplied parent rotation and compose without synchronizing
 * an unused node Euler from the result of each quaternion multiplication.
 */
export class StampTransform {
  private readonly position = new Vector3();
  private readonly scale = new Vector3();
  private readonly rotation = new Euler();
  private readonly orientation = new Quaternion();
  private readonly matrix = new Matrix4();

  set(x: number, y: number, z: number, w: number, h: number, d: number,
    yaw: number, pitch = 0, roll = 0, parent?: Quaternion) {
    this.position.set(x, y, z);
    this.scale.set(w, h, d);
    if (pitch === 0 && yaw === 0 && roll === 0 && !parent) {
      const zero = (Object.is(pitch, -0) ? 1 : 0) + (Object.is(yaw, -0) ? 2 : 0) + (Object.is(roll, -0) ? 4 : 0);
      return this.matrix.compose(this.position, ZERO_ROTATIONS[zero], this.scale);
    }
    const q = this.orientation.setFromEuler(this.rotation.set(pitch, yaw, roll));
    if (parent) q.premultiply(parent);
    return this.matrix.compose(this.position, q, this.scale);
  }
}