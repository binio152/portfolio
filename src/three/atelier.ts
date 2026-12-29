import { buildRoom } from "./room";
import * as T from "three";
import { Parts } from "./Parts";
import { makeExplorer } from "./explorer";

const ink = 0x303c51,
  blue = 0x526d9a,
  mist = 0xa7bbcc,
  ivory = 0xe8e4d8;
const persimmon = 0xc56855,
  brass = 0xd9b378,
  jade = 0x408c89,
  mint = 0x92d2c3;
const wood = 0xb38c71,
  paper = 0xf0eee5,
  slate = 0x60748a,
  felt = 0x39576c;
function bench(b: Parts) {
  b.box(ink, [0, -0.46, 0], [7.65, 0.36, 4.75], 0.17);
  b.box(brass, [0, -0.31, 0], [7.85, 0.055, 4.92], 0.025);
  b.box(wood, [0, -0.16, 0], [8, 0.29, 5], 0.14);
  b.box(0xc9a485, [0, 0, 0], [8.01, 0.12, 5.01], 0.06);
  b.box(felt, [0, 0.088, 0.16], [7.48, 0.06, 4.04], 0.03);
  for (const side of [-1, 1]) {
    for (const z of [-1.65, 1.96]) b.drum(brass, [3.54 * side, 0.12, z], 0.045, 0.01);
    for (let i = 0; i < 6; i++) b.box(slate, [side * (2.52 + i * 0.13), -0.45, 2.378], [0.057, 0.12, 0.02]);
  }
  // A counterweighted enamel drafting lamp.
  const x = 3.08,
    z = -1.27;
  b.drum(ink, [x, 0.2, z], 0.48, 0.16, 0.52);
  b.drum(persimmon, [x, 0.31, z], 0.43, 0.08, 0.46);
  b.drum(brass, [x, 0.47, z], 0.12, 0.26);
  for (const t of [-0.085, 0.085]) {
    b.pipe(
      ink,
      [
        [x + t, 0.5, z],
        [3.5 + t, 1.95, z],
      ],
      0.052,
    );
    b.pipe(
      ink,
      [
        [3.5, 1.95 + t, z],
        [2.36, 2.85 + t, z],
      ],
      0.052,
    );
  }
  for (const [u, v] of [
    [3.5, 1.95],
    [2.36, 2.85],
    [x, 0.56],
  ]) {
    b.drum(persimmon, [u, v, z], 0.16, 0.25, 0.16, [Math.PI / 2, 0, 0]);
    b.drum(brass, [u, v, z + 0.145], 0.075, 0.055, 0.075, [Math.PI / 2, 0, 0]);
  }
  b.drum(persimmon, [2.21, 2.6, z], 0.22, 0.45, 0.24, [0, 0, -0.55]);
  b.drum(persimmon, [2.04, 2.32, z], 0.26, 0.39, 0.58, [0, 0, -0.55]);
  b.drum(brass, [1.936, 2.15, z], 0.58, 0.04, 0.59, [0, 0, -0.55]);
  b.drum(ivory, [1.92, 2.127, z], 0.53, 0.02, 0.53, [0, 0, -0.55]);
  b.bead(0xffedaf, [1.87, 2.06, z], 0.15);
  // Ceramic coffee cup and saucer.
  b.drum(ink, [3.02, 0.15, -0.05], 0.47, 0.045);
  b.drum(ivory, [3.02, 0.44, -0.05], 0.345, 0.53, 0.29);
  b.drum(0x512910, [3.02, 0.71, -0.05], 0.303, 0.012);
  b.pipe(
    ivory,
    [
      [3.32, 0.59, -0.05],
      [3.52, 0.59, -0.05],
      [3.56, 0.4, -0.05],
      [3.3, 0.32, -0.05],
    ],
    0.056,
  );
}

function laptop(b: Parts) {
  b.box(ink, [0, 0.06, 0], [3.05, 0.12, 1.89], 0.06);
  b.box(mist, [0, 0.135, 0], [3.07, 0.1, 1.9], 0.05);
  b.box(slate, [0, 0.19, -0.24], [2.78, 0.03, 0.93]);
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 14; col++) {
      if (row === 4 && col >= 5 && col <= 8) continue;
      b.box(
        row === 0 && col === 0 ? persimmon : ink,
        [(col - 6.5) * 0.195, 0.22, row * 0.18 - 0.6],
        [0.168, 0.045, 0.146],
      );
    }
  b.box(ink, [0, 0.22, 0.12], [0.94, 0.045, 0.146]);
  b.box(slate, [0, 0.19, 0.56], [1, 0.013, 0.54]);
  b.box(0xbdd3dc, [0, 0.2, 0.56], [0.96, 0.012, 0.506]);
  b.box(ink, [0, 1.13, -1], [3.09, 1.94, 0.16], 0.08);
  b.box(0x14293a, [0, 1.13, -0.91], [2.86, 1.68, 0.025]);
  b.bead(mist, [0, 2.04, -0.9], 0.022);
  for (let i = 0; i < 3; i++) b.bead([persimmon, brass, mint][i], [-1.26 + i * 0.13, 1.83, -0.89], 0.042);
  b.box(slate, [0, 1.69, -0.89], [2.82, 0.016, 0.015]);
}

function circuit(b: Parts) {
  b.box(jade, [0, 1, -0.865], [0.82, 0.82, 0.065], 0.03);
  b.box(ink, [0, 1, -0.81], [0.59, 0.59, 0.056]);
  b.box(mint, [0, 1, -0.76], [0.33, 0.33, 0.05]);
  for (const s of [-1, 1])
    for (let i = -2; i <= 2; i++) {
      const y = 1 + i * 0.134,
        x = s * (0.68 + 0.11 * (i + 2));
      b.pipe(
        i === 0 ? brass : mint,
        [
          [s * 0.4, y, -0.845],
          [s * 0.58, y, -0.845],
          [s * 0.77, y + i * 0.098, -0.845],
          [x, y + i * 0.098, -0.845],
        ],
        0.017,
      );
      b.bead(brass, [x, y + i * 0.098, -0.845], 0.045);
      b.box(brass, [i * 0.14, 1 + s * 0.47, -0.845], [0.05, 0.12, 0.035]);
    }
}

function skyline(b: Parts) {
  for (const [x, z, h, w] of [
    [-3.3, -1.54, 1.53, 0.56],
    [-2.72, -1.72, 2.07, 0.48],
    [-3.06, -0.99, 1.12, 0.68],
    [-1.72, -1.92, 1.59, 0.5],
    [-1.25, -1.82, 1.07, 0.46],
  ]) {
    b.box(mist, [x, h / 2, z], [w, h, 0.48], 0.035);
    b.box(slate, [x, h, z], [w * 0.78, 0.09, 0.39]);
    for (let j = 0; j < Math.floor(h / 0.24); j++) {
      b.box(blue, [x, 0.15 + j * 0.228, z + 0.241], [w * 0.76, 0.09, 0.013]);
      b.box(j % 3 === 0 ? brass : blue, [x + w / 2, 0.15 + j * 0.228, z], [0.01, 0.09, 0.34]);
    }
  }
  const x = -2.28,
    z = -1.18;
  b.drum(ivory, [x, 1.24, z], 0.098, 2.48, 0.205);
  b.drum(persimmon, [x, 2.44, z], 0.34, 0.18, 0.12);
  b.drum(ivory, [x, 2.59, z], 0.34, 0.15);
  b.drum(blue, [x, 2.76, z], 0.33, 0.2);
  b.drum(ivory, [x, 2.91, z], 0.23, 0.12, 0.36);
  b.drum(brass, [x, 3.02, z], 0.185, 0.1);
  b.drum(ivory, [x, 3.42, z], 0.025, 0.78, 0.1);
  b.drum(persimmon, [x, 3.75, z], 0.035, 0.26);
  b.bead(persimmon, [x, 3.92, z], 0.057);
}

function book(b: Parts, color: number, w: number, h: number) {
  b.box(paper, [0, h / 2, 0], [w - 0.08, h - 0.06, 1.1], 0.025);
  for (const y of [0.024, h - 0.024]) b.box(color, [0, y, 0], [w, 0.048, 1.17], 0.022);
  b.box(color, [0, h / 2, 0.55], [w, h, 0.14], 0.066);
  for (const x of [-1, 1]) b.box(brass, [x * (w / 2 - 0.18), h / 2, 0.622], [0.045, h * 0.93, 0.013]);
  b.box(ivory, [-0.15, h / 2, 0.623], [0.61, 0.072, 0.014]);
  b.box(brass, [0, h, 0], [0.56, 0.014, 0.52]);
  b.box(color, [0, h + 0.01, 0], [0.47, 0.014, 0.43]);
}

function stationery(b: Parts, report: boolean) {
  b.box(report ? jade : persimmon, [0, 0.06, 0], [1.58, 0.12, 1.99], 0.055);
  b.box(ivory, [0, 0.14, 0], [1.49, 0.09, 1.88], 0.025);
  b.box(ink, [0, 0.22, -0.86], [0.71, 0.075, 0.19], 0.035);
  b.box(brass, [0, 0.26, -0.89], [0.44, 0.045, 0.12]);
  if (report) {
    b.box(blue, [-0.24, 0.2, -0.57], [0.74, 0.016, 0.13]);
    for (let i = 0; i < 5; i++) {
      const h = [0.19, 0.42, 0.26, 0.48, 0.61][i];
      b.box(i === 4 ? persimmon : jade, [-0.47 + 0.225 * i, 0.204, 0.22 - h / 2], [0.16, 0.023, h]);
    }
    for (let i = 0; i < 3; i++) b.box(slate, [0, 0.2, 0.4 + i * 0.145], [1.14, 0.02, 0.045]);
  } else {
    for (let i = 0; i < 8; i++) b.box(mist, [0, 0.19, -0.59 + i * 0.184], [1.19, 0.01, 0.017]);
    for (const [x, z] of [
      [-0.4, -0.45],
      [0.38, -0.2],
      [-0.38, 0.51],
      [0.38, 0.51],
    ]) {
      b.pipe(
        blue,
        [
          [x, 0.21, z],
          [x / 2, 0.21, z],
          [x / 2, 0.21, 0.04],
        ],
        0.02,
      );
      b.drum(persimmon, [x, 0.211, z], 0.072, 0.02);
    }
    b.box(ink, [0, 0.21, 0.04], [0.56, 0.037, 0.42]);
    b.box(jade, [0, 0.238, 0.04], [0.37, 0.02, 0.26]);
  }
  b.drum(brass, [0.91, 0.059, 0], 0.054, 1.48, 0.054, [Math.PI / 2, 0, 0]);
  b.drum(ink, [0.91, 0.059, 0.82], 0, 0.17, 0.055, [Math.PI / 2, 0, 0]);
  b.drum(persimmon, [0.91, 0.059, -0.8], 0.058, 0.12, 0.058, [Math.PI / 2, 0, 0]);
}

function dashboard(b: Parts) {
  for (let i = 0; i < 4; i++) {
    b.box(slate, [0.6, 0.51 + 0.272 * i, -0.875], [1.34, 0.013, 0.014]);
    for (let j = 0; j < 3; j++)
      b.box(i === 3 ? mint : mist, [-1.13 + 0.38 * j, 0.6 + 0.26 * i, -0.875], [0.31, 0.068, 0.018]);
  }
}

function flows(b: Parts) {
  // Two input rails feed the first stack, then the storage cylinder.
  for (let j = 0; j < 2; j++) {
    const x = -3.33 + j * 0.81;
    b.pipe(
      brass,
      [
        [x, 0.065, -1.15],
        [x, 0.065, -0.37],
        [-2.95, 0.065, -0.37],
        [-2.95, 0.065, 0.46],
      ],
      0.047,
    );
    for (let i = 0; i < 3; i++) {
      const h = 0.17 + i * 0.225;
      b.box(i === 2 ? jade : ink, [x, h, -1.17], [0.704, 0.204, 0.78], 0.04);
      b.box(i === 2 ? ivory : brass, [x - 0.17, h, -0.772], [0.21, 0.05, 0.025]);
      b.bead(mint, [x + 0.195, h, -0.773], 0.046);
    }
    b.box(mint, [x, 0.749, -1.17], [0.455, 0.026, 0.086]);
  }
  b.pipe(
    brass,
    [
      [2.57, 0.062, 0.85],
      [2.57, 0.062, 0.25],
      [2.06, 0.062, 0.25],
      [2.06, 0.062, -0.65],
      [1.36, 0.062, -0.65],
    ],
    0.05,
  );
  for (let i = 0; i < 3; i++) b.drum(ivory, [2.06, 0.076, 0.15 - i * 0.306], 0.081, 0.06);

  for (let i = 0; i < 3; i++) {
    const x = -2.95 + i * 0.92,
      z = 0.57 + i * 0.52;
    b.box(mist, [x, 0.08, z], [0.77, 0.16, 0.77], 0.08);
    b.box(ink, [x, 0.173, z], [0.63, 0.05, 0.63], 0.024);
    if (i < 2)
      b.pipe(
        brass,
        [
          [x, 0.075, z],
          [x + 0.55, 0.075, z],
          [x + 0.55, 0.075, z + 0.52],
          [x + 0.92, 0.075, z + 0.52],
        ],
        0.054,
      );
  }
  b.pipe(
    brass,
    [
      [-1.11, 0.075, 1.61],
      [1.72, 0.075, 1.61],
      [1.72, 0.075, 0.66],
      [2.48, 0.075, 0.66],
    ],
    0.06,
  );
  for (let i = 0; i < 3; i++) {
    b.drum(ink, [1.72, 0.08, 1.61 - i * 0.46], 0.13, 0.14);
    b.drum(mint, [1.72, 0.16, 1.61 - i * 0.46], 0.074, 0.03);
  }
  for (let i = 0; i < 3; i++) {
    b.drum(i === 2 ? mint : jade, [2.57, 0.17 + i * 0.307, 0.84], 0.48, 0.25);
    b.drum(ink, [2.57, 0.304 + i * 0.307, 0.84], 0.4, 0.066);
    b.bead(ivory, [2.57, 0.165 + i * 0.307, 1.319], 0.042);
  }
}

function office(b: Parts) {
  // Staggered southern skyline and an offset observation deck.
  for (let i = 0; i < 5; i++) {
    const x = -3.24 + i * 0.69,
      h = [1.22, 1.85, 1.46, 2.2, 1.17][i];
    b.box(mist, [x, h / 2, -1.7], [0.6, h, 0.49], 0.04);
    for (let u = -1; u <= 1; u++) b.box(blue, [x + 0.155 * u, h / 2, -1.45], [0.07, h - 0.2, 0.015]);
  }
  b.drum(mist, [-2.4, 1.54, -1.04], 0.255, 3.08, 0.39);
  for (let i = 0; i < 14; i++) b.drum(blue, [-2.4, 0.12 + i * 0.21, -1.04], 0.391 - i * 0.009, 0.054);
  b.drum(brass, [-2.69, 2.39, -1.04], 0.405, 0.104);
  for (let i = 0; i < 3; i++) {
    const x = -3.22 + i * 0.44,
      h = 1.56 - i * 0.117;
    b.box([blue, jade, persimmon][i], [x, h / 2, 0.15], [0.4, h, 1.08], 0.044);
    b.box(paper, [x, h * 0.68, 0.696], [0.27, 0.39, 0.018]);
    b.drum(ink, [x, 0.24, 0.71], 0.097, 0.03, 0.097, [Math.PI / 2, 0, 0]);
  }
  for (let i = 0; i < 3; i++) {
    b.box([jade, mist, ivory][i], [-2.49, 0.06 + i * 0.107, 1.435 - i * 0.05], [1.75, 0.105, 1.05], 0.04);
    b.box(brass, [-3 + i * 0.55, 0.096 + i * 0.107, 1.99 - i * 0.05], [0.45, 0.044, 0.18]);
  }
}

function workflow(b: Parts) {
  b.box(paper, [-0.88, 1, -0.86], [0.64, 0.84, 0.035], 0.017);
  for (let i = 0; i < 4; i++)
    b.box(i === 0 ? blue : slate, [-0.88, 1.25 - i * 0.15, -0.834], [0.44, 0.061, 0.022]);
  b.box(brass, [0, 1, -0.868], [1.38, 0.05, 0.018]);
  b.box(persimmon, [0, 1, -0.81], [0.46, 0.46, 0.05], 0.025, [0, 0, 0.785]);
  for (const a of [0, Math.PI / 2]) b.box(paper, [0, 1, -0.768], [0.068, 0.35, 0.025], 0, [0, 0, a]);
  for (const a of [Math.PI / 4, -Math.PI / 4])
    b.box(paper, [0, 1, -0.766], [0.042, 0.236, 0.025], 0, [0, 0, a]);
  b.drum(jade, [0.89, 1, -0.82], 0.393, 0.061, 0.393, [Math.PI / 2, 0, 0]);
  b.pipe(
    paper,
    [
      [0.66, 1, -0.76],
      [0.834, 0.86, -0.76],
      [1.12, 1.2, -0.76],
    ],
    0.045,
  );
}

export function buildAtelier(scene: T.Scene) {
  const b = new Parts();
  // A small nearest-sampled ramp produces restrained cel shading with no
  // glossy PBR or post-processing cost.
  const ramp = new T.DataTexture(new Uint8Array([95, 151, 206, 255]), 4, 1, T.RedFormat);
  ramp.minFilter = ramp.magFilter = T.NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const material = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  const room = buildRoom(scene, material);
  bench(b);
  b.finish(scene, material);
  const desk = new T.Group();
  desk.position.y = 0.12;
  scene.add(desk);
  const explorer = makeExplorer(scene, material);
  laptop(b);
  const computer = b.finish(desk, material, [0, 0, 0.05]);
  const study = new T.Group(),
    data = new T.Group(),
    work = new T.Group();
  desk.add(study, data, work);
  circuit(b);
  const pcb = b.finish(computer, material);
  skyline(b);
  b.finish(study, material);
  let base = 0;
  for (const [color, width, height, angle] of [
    [blue, 1.83, 0.36, 0.05],
    [persimmon, 1.66, 0.27, -0.11],
    [jade, 1.49, 0.32, 0.1],
  ]) {
    book(b, color, width, height);
    b.finish(study, material, [-2.58, base, 0.85], angle);
    base += height;
  }
  stationery(b, false);
  b.finish(study, material, [2.23, 0, 1.04], -0.13);
  dashboard(b);
  const chart = b.finish(computer, material);
  const bars = [0.35, 0.68, 0.46, 0.82, 1.02].map((h, i) => {
    b.box(i === 4 ? brass : jade, [0, h / 2, 0], [0.19, h, 0.024]);
    return b.finish(chart, material, [0.088 + i * 0.248, 0.51, -0.836]);
  });
  flows(b);
  b.finish(data, material);
  const blocks = [3, 2, 1].map((n, i) => {
    for (let j = 0; j < n; j++)
      b.box([jade, blue, persimmon][i], [0, 0.24 + j * 0.5, 0], [0.57, 0.47, 0.57], 0.066);
    return b.finish(data, material, [-2.95 + i * 0.92, 0.2, 0.57 + i * 0.52]);
  });
  workflow(b);
  const flow = b.finish(computer, material);
  office(b);
  b.finish(work, material);
  stationery(b, true);
  const report = b.finish(work, material, [2.07, 0, 1.03], 0.13);

  b.bead(ivory, [0, 0, 0], 0.094);
  const packet = b.finish(data, material);
  const route = new T.CurvePath<T.Vector3>();
  const nodes = [
    [-1.11, 1.61],
    [1.72, 1.61],
    [1.72, 0.66],
    [2.48, 0.66],
  ].map(([x, z]) => new T.Vector3(x, 0.185, z));
  nodes.slice(1).forEach((node, i) => route.add(new T.LineCurve3(nodes[i], node)));

  function reveal(object: T.Object3D, amount: number) {
    object.visible = amount > 0.001;
    object.scale.y = Math.max(0.001, amount);
  }
  const step = T.MathUtils.smoothstep;
  return {
    explorer,
    update(t: number) {
      const a = step(t, 0.08, 0.42),
        z = step(t, 0.58, 0.92);
      room.update(t);
      computer.position.x = -0.06 + a * 0.33 - z * 0.44;
      computer.position.z = 0.12 - 0.76 * a + 0.89 * z;
      computer.rotation.y = -0.11 + 0.23 * a + 0.14 * z;
      reveal(study, 1 - step(t, 0.06, 0.255));
      reveal(data, step(t, 0.24, 0.39) - step(t, 0.58, 0.755));
      reveal(work, step(t, 0.745, 0.935));
      report.position.y = (1 - z) * 0.58;
      report.rotation.y = 0.13 + (1 - z) * 0.44;
      route.getPoint(step(t, 0.36, 0.64), packet.position);
      pcb.visible = t < 0.235;
      chart.visible = t >= 0.235 && t < 0.755;
      flow.visible = t >= 0.755;
      bars.forEach((bar, i) =>
        reveal(bar, step(t, 0.235 + i * 0.031, 0.352 + i * 0.031) * (1 - step(t, 0.585, 0.752))),
      );
      blocks.forEach((block, i) => reveal(block, step(t, 0.25 + i * 0.031, 0.39 + i * 0.031)));
    },
    dispose() {
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) obj.geometry.dispose();
      });
      room.dispose();
      explorer.dispose();
      material.dispose();
      ramp.dispose();
    },
  };
}
