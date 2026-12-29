import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Point = [number, number, number];

// All parts in a rigid assembly share one draw call, including keys and windows.
export class Parts {
  private parts: T.BufferGeometry[] = [];
  private add(g: T.BufferGeometry, color: number, at: Point, rot: Point = [0, 0, 0]) {
    const geo = g.index ? g.toNonIndexed() : g;
    geo.deleteAttribute("uv");
    geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)));
    geo.translate(...at);
    const rgb = new T.Color(color);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    this.parts.push(geo);
  }
  box(c: number, p: Point, size: Point, r = 0, rot?: Point) {
    this.add(r ? new RoundedBoxGeometry(...size, 1, r) : new T.BoxGeometry(...size), c, p, rot);
  }
  drum(c: number, p: Point, r: number, h: number, bottom = r, rot?: Point) {
    this.add(new T.CylinderGeometry(r, bottom, h, 24), c, p, rot);
  }
  bead(c: number, p: Point, r: number) {
    this.add(new T.SphereGeometry(r, 12, 8), c, p);
  }
  pipe(c: number, points: Point[], radius: number) {
    const line = new T.CurvePath<T.Vector3>();
    for (let i = 1; i < points.length; i++)
      line.add(new T.LineCurve3(new T.Vector3(...points[i - 1]), new T.Vector3(...points[i])));
    this.add(new T.TubeGeometry(line, points.length * 5, radius, 8), c, [0, 0, 0]);
  }
  finish(parent: T.Object3D, mat: T.Material, p: Point = [0, 0, 0], yaw = 0) {
    const mesh = new T.Mesh(mergeGeometries(this.parts)!, mat);
    mesh.position.set(...p);
    mesh.rotation.y = yaw;
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    this.parts = [];
    return mesh;
  }
}
