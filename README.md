# Ramayana — The Eternal Journey

[Explore the live story](https://anant23452.github.io/ramayana/)

Pause at the wedding to watch the fire and drifting embers. In exile, pause to travel with Rama, Sita and Lakshmana. The Three.js camera follows their walk from daylight to moonlight automatically. Scroll ahead at any time to meet Jatayu.

Run `npm start` with Node.js 18 or later, then open http://127.0.0.1:5173/. No install or build step is required. A static host can also serve the front end directly.

Move the pointer or touch the midnight blue opening. The water lens shows Rama’s eye on the left, a blooming lotus in the middle, and Sita’s eye or smile on the right. Use arrow keys with focus on the opening to explore, or Escape to hide the lens. Scroll, use the bottom marker, or open Chapters to travel between the opening, the illustrated folio, Ayodhya, the royal palace, Rama’s birth, the brothers’ archery lesson, the wedding, exile, Sita’s abduction and the meeting with Hanuman. The bow returns to the beginning. Select Sound on the opening screen to hear the supplied score. The 94-second edit loops across chapters and can be paused or resumed at any time.

## Structure

- `art/` contains the original title artwork, chapter backgrounds and earlier concepts. The desktop artwork includes the lettering and navigation. Buttons are aligned with it. Portrait screens use separate controls and crops.
- `journey.js` draws the opening details with Canvas and refracts them with a Three.js shader. It coordinates scroll progress, accessibility, sound and interaction. Locomotive Scroll 5 loads from jsDelivr.
- `world.js` uses Three.js r170 to render flapping wings, a bending page and animated water highlights above the artwork.
- `index.html` includes SVG paths for the bow, river and birds.
- `style.css` controls framing and reduced motion.

Ayodhya uses a clean riverfront backdrop with a separate WebGL scene for the boat and rower, rippling surface, pennants, birds, and people on the steps. The boat position drives the wake and the oar drives expanding ripples. A network connection is needed for Locomotive Scroll and Three.js. If unavailable, native scrolling and the original local artwork remain accessible. Reduced motion skips the external scripts and SVG animations.

The opening rests until pointer or scroll input. Scroll to light the portraits and bring the two arrows together in the title. Over the river, steer with a pointer or tap the water. Faster sweeps briefly increase the current and rowing speed. The palace uses a moving perspective camera and projected architecture. The camera slowly moves closer to a still portrait of Rama in Kausalya’s arms as the light shifts.

The First Arrow uses an animated Canvas figure composited over the ashram. The draw, release and follow-through share coordinates with the bow and arrow. Reduced motion shows a held pose. The wedding focuses on the ritual knot by the fire. Turn the illustrated page to enter the forest. Jatayu sees the chariot reflected in his eye. The camera follows his wingbeats through the storm. After Jatayu falls, procedural clouds part above Lanka. A WebGL shader animates two waterfalls and ocean highlights on the island artwork. After Sita reaches Lanka, a burning edge reveals the empty hut and the brothers begin their search.

The final chapter orbits the modeled gada, then pulls back to a rear view of Hanuman. The camera circles the weapon while Hanuman’s face stays hidden. The meeting is an artistic interpretation. Use the chapter menu to jump between scenes or the lower-right control to advance one shot at a time.
