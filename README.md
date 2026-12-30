# Ramayana — The Eternal Journey

Run `npm start` with Node.js 18 or later, then open http://127.0.0.1:5173/. No install or build step is required. A static host can also serve the front end directly.

Hover over the title or tap it to reveal Rama's eyes. Scroll, use the bottom marker, or open Chapters to travel between the opening, the illustrated folio and Ayodhya. The bow returns to the beginning. Sound toggles synthesized wind ambience.

## Structure

- `art/` contains the three concept frames and a recreated hover frame. The desktop artwork includes the lettering and navigation. Buttons are aligned with it. Portrait screens use separate controls and crops.
- `journey.js` coordinates scroll progress, accessibility, sound and interaction. Locomotive Scroll 5 loads from jsDelivr.
- `world.js` uses Three.js r170 to render curved petals, flapping wings, a bending page and animated water highlights above the artwork.
- `index.html` includes SVG paths for the flame, gold accents, river and birds.
- `style.css` controls framing and reduced motion.

Ayodhya uses a clean riverfront backdrop with a separate WebGL scene for the boat and rower, rippling surface, pennants, birds, and people on the steps. The boat position drives the wake and the oar drives expanding ripples. A network connection is needed for Locomotive Scroll and Three.js. If unavailable, native scrolling and the original local artwork remain accessible. Reduced motion skips the external scripts and SVG animations.
