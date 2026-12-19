# 3D mode

A 3D scene earns its place only when it carries the idea: the subject's own object (a kiln, a product, a body map, a building, water shaped into the work) that the visitor turns, scrolls through or plays with. A floating abstract blob or a spinning logo is decoration and fails the audit.

## Plan it

Write in the plan: the object and why it is this subject's, what the visitor does with it, what scroll or pointer drives, the asset budget, and every fallback. Pick the stack once: three.js (default), or OGL for a single shader effect. Load three.js as its own chunk.

## Assets

- Model in GLB. Compress geometry with Meshopt (or Draco) and textures with KTX2, AVIF or WebP. With gltf-transform: `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp`.
- Two weights: about 1.5 MB or less for desktop and about 0.6 MB or less for phones. Load the light one on phones and on Save-Data.
- Bake lighting into textures where you can. Use instancing for repeated parts.
- When the product has no photographs, path-traced renders of the model (three-gpu-pathtracer) can serve as product pictures, one per variant and view.

## Render

- Start the scene after first paint so it never delays the title. Show a poster image in its place until the first frame is drawn, sized so nothing shifts.
- Heavy scenes render in a module worker on an OffscreenCanvas, with an in-page renderer when the browser lacks it.
- Cap the device pixel ratio at 2 on desktop and 1.5 on phones. Lower it while scrolling fast if frames drop.
- One render loop. Pause it when the canvas leaves the screen (IntersectionObserver) and when the tab is hidden.
- No allocations per frame, dispose geometry, materials and textures when the scene unmounts.
- Real-time shadows and post-processing only where the idea needs them, and off in the phone tier.
- Particles and fluids run on the GPU (GPGPU with render targets), with the particle count chosen by device tier.

## Scroll and input

- Drive the scene from scroll progress so a reload in the middle of the page lands on the same frame with no jump.
- Pointer, touch and keyboard all work. A keyboard or button alternative exists for anything that is dragged or held.
- The page never traps the wheel or the swipe. Scrolling past the scene always works.

## Fallbacks (all required)

- **Reduced motion**: a still poster or a static first frame, every section complete.
- **No WebGL**: the poster, no console error. Test by making `HTMLCanvasElement.prototype.getContext` return null before load.
- **Save-Data and low memory**: the light model or the poster.
- **Slow network**: the title and first screen are readable before the model arrives.

## Measure

- Performance trace while scrolling past the scene at 1440 and at 390 with 4x CPU throttling. The bar is a steady 55 fps or more, with no long task over 100 ms during scroll.
- Lighthouse mobile and desktop on the page with the scene. LCP is not the canvas, and CLS stays 0.
- Write the numbers, asset sizes and the approach to `design/3d.md`.
