import * as T from "three";
import { Parts } from "./Parts";

const walnut = 0x7e7770,
  oak = 0xb2a89a,
  cream = 0xf1eee7,
  green = 0x43857c;
const navy = 0x34445d,
  metal = 0xd4b17b,
  terracotta = 0xaa6250;

function library(b: Parts) {
  // Wall-mounted bookshelf, its long axis runs along the left wall.
  for (const z of [-0.73, 2.38]) b.box(walnut, [-5.02, 1.21, z], [0.83, 4.86, 0.13], 0.035);
  for (let i = 0; i < 5; i++) b.box(oak, [-5.01, -1.11 + i * 1.17, 0.82], [0.9, 0.115, 3.29], 0.024);
  const jackets = [green, navy, terracotta, cream, metal, 0x6589bd];
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 10; i++) {
      if ((j === 3 && i > 5) || (j === 1 && i < 4)) continue;
      const h = 0.64 + ((j * 2 + i * 3) % 7) * 0.057,
        z = -0.485 + i * 0.286,
        y = -1.05 + j * 1.17;
      b.box(jackets[(i + j * 3) % 6], [-4.94, y + h / 2, z], [0.65, h, 0.259], 0.015);
      b.box(metal, [-4.61, y + h * 0.7, z], [0.018, 0.065, 0.218]);
    }
  }
  // Hourglass on the top shelf.
  for (const y of [2.52, 3.27]) b.drum(navy, [-4.99, y, 1.75], 0.32, 0.09);
  b.drum(metal, [-4.99, 2.73, 1.75], 0.034, 0.32, 0.237);
  b.drum(metal, [-4.99, 3.05, 1.75], 0.237, 0.32, 0.034);
  for (const z of [1.49, 2.01]) b.drum(walnut, [-4.99, 2.9, z], 0.027, 0.74);
  // A little owl with a brass beak on the lower shelf.
  b.drum(navy, [-4.86, 0.18, -0.07], 0.29, 0.12);
  b.drum(terracotta, [-4.86, 0.44, -0.07], 0.23, 0.4, 0.18);
  b.box(cream, [-4.84, 0.743, -0.07], [0.407, 0.406, 0.56], 0.143);
  for (const side of [-1, 1]) {
    b.drum(terracotta, [-4.84, 0.97, -0.07 + side * 0.182], 0, 0.203, 0.102);
    b.drum(navy, [-4.625, 0.76, -0.07 + side * 0.122], 0.082, 0.04, 0.082, [0, 0, 1.571]);
    b.drum(cream, [-4.597, 0.785, -0.07 + side * 0.122], 0.023, 0.04, 0.023, [0, 0, 1.571]);
  }
  b.box(metal, [-4.591, 0.668, -0.07], [0.053, 0.093, 0.093], 0, [0.785, 0, 0]);
  // Leather travel case and luggage tag.
  b.box(terracotta, [-4.62, -0.7, 3.01], [1.48, 1.08, 0.69], 0.136);
  for (const s of [-1, 1]) {
    b.box(walnut, [-4.62 + s * 0.48, -0.7, 3.01], [0.133, 1.116, 0.72], 0.04);
    b.box(metal, [-4.62 + s * 0.48, -0.6, 3.389], [0.166, 0.185, 0.067], 0.026);
    b.box(navy, [-4.62 + s * 0.234, -0.064, 3.01], [0.087, 0.212, 0.12], 0.024);
  }
  b.box(navy, [-4.62, 0.042, 3.01], [0.55, 0.096, 0.129], 0.035);
  b.box(cream, [-4.59, -0.73, 3.363], [0.46, 0.325, 0.036], 0.016, [0, 0, -0.28]);
  b.drum(green, [-4.59, -0.73, 3.39], 0.103, 0.036, 0.103, [Math.PI / 2, 0, 0]);
}

function windowView(b: Parts) {
  b.box(0x96c4d1, [-1.87, 2.1, -3.198], [6.26, 4.07, 0.082]);
  b.drum(0xedc794, [-0.12, 3.06, -3.12], 0.51, 0.06, 0.51, [Math.PI / 2, 0, 0]);
  for (const [x, y] of [
    [-3.96, 3.32],
    [-1.71, 2.91],
    [0.42, 2.16],
  ]) {
    b.box(cream, [x, y, -3.072], [0.87, 0.138, 0.09], 0.045);
    b.box(cream, [x - 0.105, y + 0.115, -3.072], [0.408, 0.106, 0.088], 0.042);
  }
  for (let i = 0; i < 13; i++) {
    const h = 0.43 + ((i * 4) % 7) * 0.138;
    b.box(i % 2 === 0 ? 0x719bb2 : 0x5f839d, [-4.75 + 0.48 * i, 0.1 + h / 2, -3.064], [0.493, h, 0.099]);
  }
  for (const y of [0.05, 4.17]) b.box(oak, [-1.87, y, -2.974], [6.5, 0.145, 0.36], 0.04);
  for (const x of [-5.02, -2.91, -0.81, 1.24]) b.box(walnut, [x, 2.1, -2.991], [0.096, 4.13, 0.15]);
  b.box(walnut, [-1.87, 1.97, -2.99], [6.31, 0.092, 0.15]);
}

function gallery(b: Parts) {
  // Abstract seals and rules only. No credential names or marks baked into the scene.
  for (const [i, x] of [2.175, 3.798].entries()) {
    b.box(navy, [x, 3.21, -3.111], [1.43, 1.78, 0.146], 0.04);
    b.box(metal, [x, 3.21, -3.03], [1.309, 1.675, 0.039]);
    b.box(cream, [x, 3.21, -2.998], [1.256, 1.622, 0.04]);
    for (let row = 0; row < 4; row++)
      b.box(
        row ? 0x718c9f : navy,
        [x, 3.73 - row * 0.178, -2.97],
        [row ? 0.85 : 0.56, row ? 0.048 : 0.102, 0.026],
      );
    b.box(terracotta, [x, 2.745, -2.96], [0.17, 0.36, 0.03]);
    b.drum(i ? green : metal, [x, 2.9, -2.924], 0.176, 0.062, 0.176, [Math.PI / 2, 0, 0]);
  }
  for (const y of [1.06, 2.086, 4.3]) b.box(navy, [3.03, y, -2.94], [3.42, 0.125, 0.59], 0.029);
  for (const x of [1.37, 4.69]) b.box(navy, [x, 2.69, -2.97], [0.115, 3.27, 0.54], 0.035);
  for (let i = 0; i < 3; i++) {
    const x = 1.95 + i * 1.09;
    b.box(walnut, [x, 1.25, -2.89], [0.75, 0.174, 0.36], 0.042);
    for (let j = 0; j < 3; j++) {
      const h = 0.23 + 0.13 * ((i + j) % 3);
      b.box(
        [metal, green, terracotta][i],
        [x + 0.18 * (j - 1), 1.337 + h * 0.5, -2.87],
        [0.14, h, 0.14],
        0.019,
      );
    }
  }
}

function plant(b: Parts) {
  b.drum(terracotta, [4.55, -0.86, -2.52], 0.447, 0.779, 0.327);
  b.drum(oak, [4.55, -0.495, -2.52], 0.49, 0.145);
  b.drum(walnut, [4.55, -0.418, -2.52], 0.412, 0.025);
  for (let i = 0; i < 9; i++) {
    const yaw = i * 2.4,
      pitch = 0.21 + i * 0.103,
      h = 1.36 - i * 0.067;
    const x = 4.55 + Math.sin(yaw) * Math.sin(pitch) * h * 0.49;
    const z = -2.52 + Math.cos(yaw) * Math.sin(pitch) * h * 0.49;
    const y = -0.409 + Math.cos(pitch) * h * 0.49;
    const rot = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, 0, "YXZ")),
    );
    b.drum(i % 2 ? green : 0x70b572, [x, y, z], 0.021, h, 0.168, [rot.x, rot.y, rot.z]);
  }
}

export function buildRoom(scene: T.Scene, material: T.Material) {
  const b = new Parts();
  b.box(navy, [-0.24, -1.55, 0.23], [10.76, 0.483, 7.6], 0.18);
  for (let i = 0; i < 13; i++)
    b.box(
      i % 3 === 1 ? 0xb6afa3 : 0xc7bfb0,
      [-0.24, -1.3, -3.22 + i * 0.579],
      [10.65, 0.118, 0.573],
      0.021,
    );
  b.box(0xa7bfbc, [-5.485, 1.674, 0.136], [0.236, 5.85, 7.335], 0.071);
  b.box(0xd3d7dd, [-0.24, 1.674, -3.372], [10.72, 5.85, 0.24], 0.064);
  b.box(oak, [-0.24, 4.61, -3.372], [10.75, 0.132, 0.29], 0.046);
  b.box(oak, [-5.485, 4.61, 0.142], [0.29, 0.132, 7.37], 0.046);
  for (const x of [-3.49, 3.49])
    for (const z of [-2.07, 2.07]) b.box(walnut, [x, -0.912, z], [0.41, 0.708, 0.396], 0.055);
  b.box(0x38485e, [0, -1.216, 3.0], [7.49, 0.045, 1.71], 0.02);
  b.box(0xb4b2a5, [0, -1.188, 3.0], [7.29, 0.028, 1.51]);
  b.box(0x63748b, [0, -1.17, 3.0], [7.14, 0.017, 1.37]);
  for (const x of [-3.32, 3.32])
    for (let i = 0; i < 3; i++)
      b.box(cream, [x, -1.154, 2.58 + i * 0.42], [0.219, 0.02, 0.219], 0, [0, 0.785, 0]);
  const shell = b.finish(scene, material);
  // The cutaway still has a real exterior when the camera orbits behind it.
  // Shallow framing and panes add orientation without signage or another mesh.
  // Exterior cladding prevents interior props from casting a silhouette
  // through the cutaway walls; the inside/floor keep their contact shadows.
  b.box(0xd3d7dd,[-.24,1.674,-3.506],[10.72,5.85,.016]);
  b.box(0xa7bfbc,[-5.614,1.674,.136],[.018,5.85,7.335]);
  b.box(0x647586,[-1.86,2.10,-3.508],[6.34,4.15,.04]);
  for(const x of [-3.95,-1.86,.23])b.box(0x8faab7,[x,2.10,-3.536],[1.86,3.80,.023]);
  for(const y of [.17,2.10,4.04])b.box(navy,[-1.86,y,-3.55],[6.25,.075,.028]);
  b.box(navy,[3.02,1.12,-3.51],[1.48,1.68,.04]);
  b.box(0x718294,[3.02,1.12,-3.545],[1.35,1.52,.022]);
  for(const x of [-4.65,4.65])b.box(oak,[x,4.5,-3.515],[.12,.12,.055]);
  for(const z of [-2.42,.1,2.58])b.box(oak,[-5.616,1.65,z],[.035,4.85,.07]);
  b.box(navy,[-5.626,.22,.1],[.035,.07,6.72]);
  b.box(oak,[-5.626,4.42,.1],[.055,.085,6.72]);
  const exterior=b.finish(scene,material);
  exterior.castShadow=exterior.receiveShadow=false;
  library(b);
  windowView(b);
  gallery(b);
  plant(b);
  b.finish(scene, material);
  // A clock winds forward and backward with the visitor's scroll position.

  b.drum(navy, [-0.93, 4.49, -2.94], 0.663, 0.306, 0.663, [Math.PI / 2, 0, 0]);
  b.drum(metal, [-0.93, 4.49, -2.77], 0.608, 0.087, 0.608, [Math.PI / 2, 0, 0]);
  b.drum(cream, [-0.93, 4.49, -2.705], 0.525, 0.06, 0.525, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    b.box(
      navy,
      [-0.93 + Math.sin(a) * 0.442, 4.49 + Math.cos(a) * 0.442, -2.66],
      [0.034, 0.077, 0.018],
      0,
      [0, 0, -a],
    );
  }
  b.finish(scene, material);
  b.box(navy, [0, 0.18, 0], [0.046, 0.391, 0.042]);
  b.box(terracotta, [-0.098, 0.085, 0.038], [0.057, 0.321, 0.045], 0, [0, 0, 0.78]);
  b.bead(metal, [0, 0, 0.06], 0.069);
  const hands = b.finish(scene, material, [-0.93, 4.49, -2.626]);
  const glow = new T.MeshBasicMaterial({ vertexColors: true });
  for (const y of [1.13, 2.15, 4.24]) b.box(0x82d4d8, [3.03, y, -2.632], [3.25, 0.035, 0.045]);
  for (const y of [1.18, 2.36, 3.52]) b.box(0xbcc6ca, [-4.6, y, 0.83], [0.035, 0.036, 2.94]);
  b.box(0xbcc6ca, [-0.24, -1.52, 4.031], [9.98, 0.042, 0.02]);
  b.drum(0xe8caa0, [1.869, 2.059, -1.27], 0.161, 0.097, 0.161, [0, 0, -0.55]);
  const accents = b.finish(scene, glow);
  accents.castShadow = false;
  // Keep the walls from blocking the studio key light.
  shell.castShadow = false;
  return {
    update(t: number) {
      hands.rotation.z = -t * Math.PI * 2 - 0.52;
    },
    dispose() {
      glow.dispose();
    },
  };
}
