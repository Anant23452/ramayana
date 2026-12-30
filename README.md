# Ramayana — The Eternal Journey

Run `npm start` with Node.js 18 or later, then open http://127.0.0.1:5173/. No install or build step is required. A static host can also serve the front end directly.

Move the pointer or touch the matte black opening. The water lens shows Rama’s eye on the left, a blooming lotus in the middle, and Sita’s eye or smile on the right. Use arrow keys with focus on the opening to explore, or Escape to hide the lens. Scroll, use the bottom marker, or open Chapters to travel between the opening, the illustrated folio, Ayodhya, the royal palace and the birth of Rama. The bow returns to the beginning. Sound toggles synthesized wind ambience.

## Structure

- `art/` contains the original title artwork, chapter backgrounds and earlier concepts. The desktop artwork includes the lettering and navigation. Buttons are aligned with it. Portrait screens use separate controls and crops.
- `journey.js` draws the opening details with Canvas and refracts them with a Three.js shader. It coordinates scroll progress, accessibility, sound and interaction. Locomotive Scroll 5 loads from jsDelivr.
- `world.js` uses Three.js r170 to render flapping wings, a bending page and animated water highlights above the artwork.
- `index.html` includes SVG paths for the bow, river and birds.
- `style.css` controls framing and reduced motion.

Ayodhya uses a clean riverfront backdrop with a separate WebGL scene for the boat and rower, rippling surface, pennants, birds, and people on the steps. The boat position drives the wake and the oar drives expanding ripples. A network connection is needed for Locomotive Scroll and Three.js. If unavailable, native scrolling and the original local artwork remain accessible. Reduced motion skips the external scripts and SVG animations.

Let the pointer rest to see the arrows meet in the title. Over the river, steer with a pointer or tap the water. Faster sweeps briefly increase the current and rowing speed. The palace uses a moving perspective camera and projected architecture. The camera slowly moves closer to a still portrait of Kausalya and Rama as the light shifts.
