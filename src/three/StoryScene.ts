import * as T from "three";
import gsap from "gsap";
import { buildAtelier } from "./atelier";

export type Theme = "light" | "dark";
export interface StoryScene {
  setProgress(progress: number): void;
  setTheme(theme: Theme): void;
  resize(): void;
  dispose(): void;
}

/** A single paused timeline. Render only on invalidation, never in a permanent loop. */
export function createStoryScene(
  canvas: HTMLCanvasElement,
  onReady: (ready: boolean) => void,
): StoryScene | null {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 55);
  const ambient = new T.HemisphereLight(0xfff9ef, 0xcad9ff, 1.65);
  const key = new T.DirectionalLight(0xffedd7, 2.1);
  key.position.set(-4, 8, 5);
  key.castShadow = true;
  const mapSize = canvas.clientWidth < 540 ? 512 : 1024;
  key.shadow.mapSize.set(mapSize, mapSize);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.1, far: 22 });
  key.shadow.normalBias = 0.017;
  key.shadow.bias = -0.00035;
  const rim = new T.DirectionalLight(0xaccfff, 1.52);
  rim.position.set(3, 5, -6);
  const bulb = new T.PointLight(0xffb54e, 3.6, 4.2);
  bulb.position.set(1.79, 1.83, -1.14);
  scene.add(ambient, key, rim, bulb);
  const atelier = buildAtelier(scene);
  const view = { azimuth: -0.52, elevation: 0.48, x: -0.13, y: 1.02, width: 9.86 };
  const timeline = gsap
    .timeline({ paused: true, defaults: { duration: 0.84, ease: "sine.inOut" } })
    .to(view, { azimuth: 0.15, elevation: 0.765, x: 0, y: 0.57, width: 9.22 }, 0.08)
    .to(view, { azimuth: 0.56, elevation: 0.53, x: 0.05, y: 0.82, width: 9.88 }, 1.08)
    .to({}, { duration: 0.08 }, 1.92);
  let current = 0,
    width = 0,
    height = 0,
    raf = 0,
    inView = false,
    disposed = false,
    lost = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function render() {
    raf = 0;
    if (!inView || document.hidden || disposed || lost || !width || !height) return;
    const progress = reduced.matches ? Math.round(current * 2) / 2 : current;
    timeline.progress(progress);
    atelier.update(progress);
    const { azimuth, elevation, x, y } = view;
    // Brief push toward the traveler between the three wide shots.
    const push = 1 - 0.085 * Math.sin(progress * Math.PI * 2) ** 2;
    const span = Math.max(view.width, (7.68 * width) / height) * push;
    const halfHeight = (span * height) / width / 2;
    Object.assign(camera, { left: -span / 2, right: span / 2, top: halfHeight, bottom: -halfHeight });
    camera.updateProjectionMatrix();
    camera.position.setFromSphericalCoords(16, Math.PI / 2 - elevation, azimuth);
    camera.position.x += x;
    camera.position.y += y;
    camera.lookAt(x, y, 0);
    renderer.render(scene, camera);
    onReady(true);
  }
  function request() {
    if (!raf && inView && !document.hidden && !disposed && !lost) raf = requestAnimationFrame(render);
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio, width < 540 ? 1.5 : 1.75, Math.sqrt(1800000 / width / height));
    renderer.setDrawingBufferSize(width, height, dpr);
    request();
  }
  function setTheme(theme: Theme) {
    const night = theme === "dark";
    ambient.color.set(night ? 0xc3d5ff : 0xfffaef);
    ambient.intensity = night ? 1.32 : 1.76;
    key.intensity = night ? 1.99 : 2.12;
    rim.intensity = night ? 2.12 : 1.16;
    bulb.intensity = night ? 4.6 : 2.35;
    request();
  }
  function visibility() {
    if (document.hidden || !inView) stop();
    else request();
  }
  function onLost(event: Event) {
    event.preventDefault();
    lost = true;
    stop();
    onReady(false);
  }
  function onRestored() {
    lost = false;
    resize();
  }
  const intersection = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    visibility();
  });
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  intersection.observe(canvas);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  document.addEventListener("visibilitychange", visibility);
  reduced.addEventListener("change", request);
  window.addEventListener("resize", resize);
  resize();
  return {
    setProgress(value) {
      if (!Number.isFinite(value)) return;
      const next = T.MathUtils.clamp(value, 0, 1);
      if (next === current) return;
      const changed = !reduced.matches || Math.round(next * 2) !== Math.round(current * 2);
      current = next;
      if (changed) request();
    },
    setTheme,
    resize,
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      intersection.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", request);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      timeline.kill();
      atelier.dispose();
      key.shadow.dispose();
      renderer.dispose();
    },
  };
}
