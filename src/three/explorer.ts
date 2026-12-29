import * as T from "three";
import { Parts } from "./Parts";

// Local origin is between the boots. Swap this factory to change the traveler.
export function makeExplorer(parent: T.Object3D, material: T.Material) {
  const root = new T.Group();
  parent.add(root);
  const b = new Parts();
  const navy = 0x203752,
    wax = 0xffb43e,
    orange = 0xfc552e,
    skin = 0xffc18d;
  b.drum(wax, [0, 0.58, 0], 0.195, 0.43, 0.25);
  b.box(navy, [0, 0.59, -0.243], [0.42, 0.47, 0.24], 0.09);
  b.box(0x54ada2, [0, 0.68, -0.366], [0.36, 0.155, 0.055], 0.025);
  b.drum(orange, [0, 0.79, 0], 0.242, 0.1);
  b.box(orange, [-0.117, 0.704, 0.21], [0.11, 0.22, 0.06], 0.018, [0, 0, -0.2]);
  b.box(navy, [0, 0.54, 0.223], [0.018, 0.275, 0.015]);
  const torso = b.finish(root, material);
  b.bead(0x392b30, [0, 0.22, -0.038], 0.295);
  b.box(skin, [0, 0.195, 0.09], [0.493, 0.414, 0.405], 0.175);
  for (const s of [-1, 1]) {
    b.bead(skin, [0.24 * s, 0.19, 0.036], 0.058);
    b.bead(navy, [0.109 * s, 0.201, 0.285], 0.035);
    b.box(0xec8763, [0.135 * s, 0.14, 0.277], [0.061, 0.023, 0.018]);
  }
  b.bead(orange, [0, 0.35, 0], 0.32);
  b.drum(orange, [0, 0.366, 0], 0.34, 0.154);
  b.bead(wax, [0, 0.674, 0], 0.094);
  const head = b.finish(torso, material, [0, 0.838, 0]);
  const limbs = [-1, 1].map((s) => {
    b.box(navy, [0, -0.112, 0], [0.154, 0.285, 0.178], 0.042);
    b.box(0x543b37, [0, -0.258, 0.034], [0.19, 0.158, 0.275], 0.047);
    b.box(0xf0b064, [0, -0.329, 0.034], [0.19, 0.041, 0.275], 0.018);
    const leg = b.finish(root, material, [s * 0.119, 0.35, 0]);
    b.drum(wax, [0, -0.109, 0], 0.079, 0.266, 0.1);
    b.bead(skin, [0, -0.275, 0], 0.084);
    const arm = b.finish(torso, material, [s * 0.266, 0.707, 0]);
    arm.rotation.z = s * 0.18;
    return { leg, arm, s };
  });
  return (a: number, z: number) => {
    const walk = a + z;
    const stride = Math.sin(walk * Math.PI * 6);
    const turn = Math.sin(walk * Math.PI) ** 2;
    root.scale.setScalar(1.23);
    root.position.set(-2.82 + 3.04 * a + 2.5 * z, -1.14, 3.05 + 0.18 * turn);
    root.rotation.y = 0.27 + 0.34 * a + 0.29 * z + 0.78 * turn;
    torso.position.y = 0.052 * Math.abs(stride);
    head.rotation.y = -0.47 + 0.82 * turn;
    head.rotation.x = -0.12 + 0.21 * turn;
    for (const { leg, arm, s } of limbs) {
      leg.rotation.x = stride * s * 0.54;
      arm.rotation.x = -stride * s * 0.44 - 0.24 - (s === 1 ? z * 1.7 : 0);
    }
  };
}
