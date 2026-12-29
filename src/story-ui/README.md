# BINIO STUDIO interactive preview

`test.html` is desktop-only; responsive device guard uses the unchanged lightweight mobile poster, no WebGL or GLB. `/` remains the existing ordinary portfolio. `StoryOverlay` owns chapter request/receipt and semantic navigation for About, Experience, Skills, Projects, Certificates, Arcade and Contact. It never renders an unrelated detail sidebar.

`SceneBridge` lazy-loads the scene and receives the exact screen-plane projection once the camera arrives at a device. A CSS affine transform maps ordinary interactive HTML onto its front display plane (orthographic camera), keeping readable real text, links, buttons, scroll and focus. A narrow/occluded/no-WebGL fallback shows the same accessible content in a readable centered panel, not simulated functionality. A visible Back action and keyboard navigation always remain. Native certificate dialog previews existing local certificate images and links to original verification; Escape closes dialog before scene navigation.

Content uses the existing public portfolio profile, experience stages, skill categories and certificates. Projects use verified public repository links and their neutral README-based summaries; no invented stats, credentials or personal information. Arcade is a credits/project navigation screen, not a fabricated game. Header branding changes apply only to this preview and mobile message, not the normal portfolio.

UI styling uses responsive container units relative to the physical screen rectangle. CRT profile, editor timeline, category board, portrait project list, vending certificate grid, arcade credits and contact panels are deliberately differentiated without a fake competency metric or inaccessible texture-only text.
