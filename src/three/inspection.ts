import * as T from "three";
import gsap from "gsap";

// Lightweight picking volumes keep individual targets selectable after geometry merging.
const spots = [
  {
    point: new T.Vector3(-4.78, 1.87, 1.55),
    radius: 1.36,
    aim: new T.Vector3(-3.48, 1.04, 1.47),
    zoom: 2.06,
    yaw: 0.88,
    pitch: 0.32,
  },
  {
    point: new T.Vector3(0.04, 1.13, -1),
    radius: 1.46,
    aim: new T.Vector3(0, 1, -0.12),
    zoom: 2.19,
    yaw: 0.19,
    pitch: 0.51,
  },
  {
    point: new T.Vector3(3.02, 3.18, -3.01),
    radius: 1.58,
    aim: new T.Vector3(2.93, 2.63, -2.8),
    zoom: 2.5,
    yaw: 0.14,
    pitch: 0.27,
  },
];

export function inspection(
  canvas: HTMLCanvasElement,
  camera: T.OrthographicCamera,
  request: () => void,
  reduced: MediaQueryList,
  onChange: (index: number | null) => void,
) {
  const raycaster = new T.Raycaster();
  const mouse = new T.Vector2(),
    projected = new T.Vector3();
  const volumes = spots.map(({ point, radius }) => new T.Sphere(point, radius));
  const luggage = new T.Sphere(new T.Vector3(-4.58, -0.62, 3.14), 0.89);
  const state = { mix: 0, x: 0, y: 0, z: 0, zoom: 1, yaw: 0, pitch: 0, dx: 0, dy: 0 };
  let active: number | null = null;
  let tween: gsap.core.Tween | undefined;
  let drag: { id: number; x: number; y: number; dx: number; dy: number } | undefined;
  let moved = false,
    adjusted = false;
  const clamp = T.MathUtils.clamp;
  function focus(index: number | null) {
    if (index !== null && !spots[index]) return;
    if (active === null && index === null && !state.dx && !state.dy) return;
    const spot = index === null ? null : spots[index];
    const target = spot
      ? { x: spot.aim.x, y: spot.aim.y, z: spot.aim.z, zoom: spot.zoom, yaw: spot.yaw, pitch: spot.pitch }
      : {};
    if (active === null && !state.mix) Object.assign(state, target);
    adjusted = false;
    active = index;
    onChange(index);
    tween?.kill();
    tween = gsap.to(state, {
      ...target,
      dx: 0,
      dy: 0,
      mix: spot ? 1 : 0,
      duration: reduced.matches ? 0 : 0.64,
      ease: "power2.inOut",
      onUpdate: request,
    });
  }
  function hit(event: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    mouse.set(
      (2 * (event.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (event.clientY - rect.top)) / rect.height,
    );
    raycaster.setFromCamera(mouse, camera);
    if (raycaster.ray.intersectsSphere(luggage)) return 0;
    return volumes.findIndex((sphere) => raycaster.ray.intersectsSphere(sphere));
  }
  function select(event: MouseEvent) {
    if (moved) return;
    if (active !== null) return focus(null);
    const index = hit(event);
    if (index >= 0) focus(index);
  }
  function start(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    moved = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: state.dx, dy: state.dy };
    canvas.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) {
      canvas.style.cursor = active !== null ? "zoom-out" : hit(event) >= 0 ? "zoom-in" : "grab";
      return;
    }
    const dx = event.clientX - drag.x,
      dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    adjusted = true;
    canvas.style.cursor = "grabbing";
    tween?.progress(1);
    state.dx = clamp(drag.dx - (dx / canvas.clientWidth) * 2.6, -1.1, 1.1);
    state.dy = clamp(drag.dy + dy / canvas.clientHeight, -0.58, 0.58);
    request();
  }
  function end(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    canvas.style.cursor = "grab";
  }
  function escape(event: KeyboardEvent) {
    if (event.key === "Escape") focus(null);
  }
  canvas.addEventListener("click", select);
  canvas.addEventListener("pointerdown", start);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("lostpointercapture", end);
  window.addEventListener("keydown", escape);
  const target = new T.Vector3();
  return {
    focus,
    followScroll() {
      if (active !== null || adjusted) focus(null);
    },
    adjust(aim: T.Vector3, azimuth: number, elevation: number) {
      aim.lerp(target.set(state.x, state.y, state.z), state.mix);
      camera.zoom = T.MathUtils.lerp(1, state.zoom, state.mix);
      const yaw = clamp(T.MathUtils.lerp(azimuth, state.yaw, state.mix) + state.dx, 0.035, 1.19);
      const pitch = clamp(T.MathUtils.lerp(elevation, state.pitch, state.mix) + state.dy, 0.18, 0.82);
      camera.position.setFromSphericalCoords(16, Math.PI / 2 - pitch, yaw);
    },
    project() {
      const style = canvas.parentElement?.style;
      spots.forEach((spot, i) => {
        projected.copy(spot.point);
        if (i === 1) projected.y += 1.04;
        projected.project(camera);
        style?.setProperty("--spot-x" + i, 50 + projected.x * 50 + "%");
        style?.setProperty("--spot-y" + i, 50 - projected.y * 50 + "%");
      });
    },
    dispose() {
      tween?.kill();
      canvas.removeEventListener("click", select);
      canvas.removeEventListener("pointerdown", start);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", end);
      window.removeEventListener("keydown", escape);
    },
  };
}
