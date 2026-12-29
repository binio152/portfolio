# Story overlay · /test only

The overlay uses the portfolio's existing VI / EN / KO content. The test entry
is separate; the original / entry and its source files are unchanged.
The room is dynamically imported by one SceneBridge. It is not a dependency of /.

Navigation is explicit (chapter controls, overview buttons or raycast) rather
than hijacking the page scroll. Reading a long chapter uses normal document
scroll. StoryOverlay keeps a pending monotonically numbered request and
commits content only when the current request receives an arrival receipt.
A new request supersedes the previous one. A failed/canceled request keeps the
previous chapter. Fallback WebP mode supplies an immediate receipt, accessible
HTML controls remain available. The overlay exposes a localized polite status
while moving; arrow navigation, locale/theme and overview remain operable.
Focus enters the arrived heading and the chapter starts at the page top.
The room controller owns orbit, interruption, animation and reduced motion.

Engine API:
- createStoryScene(canvas, onReady, onFocus): onFocus is a USER raycast or escape request only
- navigate(zone|null,{reducedMotion}): Promise<boolean> (true on completed arrival,
  false canceled/disposed/interrupted)
- setTheme, setProgress, resize, dispose.
- zone mappings Seoul→0, laptop/desk→1, wall→2, contact/overview→null.
No static HTML hotspots are placed over an orbiting model: accessible chapter
buttons are always available; real canvas picking handles the in-scene areas.

The `/test` entry checks media queries before rendering SceneBridge. Narrow
screens/phone-shaped coarse-pointer landscape use localized DesktopOnly
with a static poster, portfolio and CV links; no canvas or engine import.
Wide desktop touch displays retain 3D. Responsive switching disposes the
renderer when leaving desktop. Desktop no-WebGL still uses interactive HTML
chapter navigation with the static fallback.
