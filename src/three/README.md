# BINIO STUDIO — authored device-screen scene

The desktop preview lazily loads a single original self-contained `public/art/room.glb`. It does not load the old procedural room, traveler, or route geometry. The normal portfolio route and mobile static view do not fetch Three.js or the GLB.

## Artist/export contract

- glTF 2.0 binary, Y-up, meter units, embedded textures/buffers. No external resource URIs or additional model loaders. Default glTF color space semantics are preserved. Soft static shadow map and matte PBR or authored unlit/emissive materials.
- Each screen has a visible plane mesh named `screen_<id>`: about, experience, skills, projects, certificates, arcade, contact. World-space extras: `width`, `height` (meters), normalized mutually orthogonal `right`, `up`, `normal` with right × up = normal. Node world origin is display center. A separate `view_<id>` Empty gives a camera position on its outward normal. The loader validates coordinates and exact mesh triangles.
- Preferred authored camera distance is preserved unless a foreground obstruction (e.g. chair) blocks one of five display samples. The loader tries nearer positions along that same normal and leaves the preferred distance if none clear. This keeps the physical screen, orientation and existing display artwork unchanged.
- Named `guide_skills`, `guide_projects`, `guide_experience` meshes/groups map to the respective existing semantic content. The actual closest visible mesh triangle determines click, not a synthetic large sphere or invisible HTML button.
- Only explicitly transparent mesh nodes marked `ignorePicking:true` are excluded from picking and static shadows. Opaque frames remain actual occluders. Optional `receiveShadow:false`/`castShadow:false` extras are respected.
- Optional `rotating_rooftop_light` pivot may animate about local Y; period from `rotationPeriodSeconds`, default 12s, clamped 6–60s. It casts no moving shadow. Visible overview only: capped ~24 invalidations/sec, suspended during drag, transition, screen view, offscreen/hidden, context loss or reduced motion. No real flashing light or continuous postprocessing.
- Up to four original fixture anchors `light_guide`, `light_roof`, `light_interior`, `light_interior_shelf`. Optional sRGB hex or [r,g,b] color, candela intensity (clamped .3–10), local range (clamped .8–4m), world target or direction for a spot; otherwise point. These cast real localized illumination, never allocate shadow maps. No invented fixtures if missing.

## Camera and projected content

`navigate(screenId|null,options)` returns true only after actual final rendered frame. Latest navigation supersedes previous promise, modal-safe Escape returns overview. Exterior orbit fits projected bounds of all model geometry; interior screen flights leave/enter through front aisle, then face authored normal/up and fit the actual display size. Full 360 orbit and zoom on overview; focused screens keep camera stable for interactive HTML. Screen projection is emitted only once settled or resized and uses exact four inset front-plane corners; nearest opaque intersection checks avoid false front overlays. If too small/obstructed or WebGL unavailable, same accessible content appears as a readable fallback rather than unreadable skewed UI.

One invalidation-driven renderer, one static model shadow pass. No network image/video, bloom or additional dependency. Fetch is abortable on disposal, runtime 15s asset timeout; GLB hard upper bound 12MiB. The current scene is a desktop-specific preview; verify final art SHA, real screen alignment, mobile no-GLB, root portfolio unchanged, and actual navigation before publication.
