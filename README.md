# Last Round

A first-person bar game for WebXR headsets, desktop and phones. No build step.

## Run

    python3 -m http.server 8000

Open http://localhost:8000. The front page is `index.html` and the game is in `play/`, so the `js/` paths below are inside `play/`. A headset needs an `https://` address (any static host works), then press **Enter VR**.
Add `?low` to the address to turn off shadows and post effects.

## Controls

| | Desktop | Headset |
|---|---|---|
| Move | WASD, Shift to hurry | left stick, right stick turns |
| Pick up, buy, talk, toast, offer a truce | E | grip or trigger; tap glasses to toast |
| Drink, or take what Nico sold you | hold left click | bring the rim to your mouth and tip |
| Punch | left click | swing |
| Block | right click, empty hands | fists by your face |
| Throw | F or right click | let go mid-swing |

## The alley

Walk into the front door to go outside. Nico sells three made-up things off a crate, $20 each, and you start with $60:

- Velvet: colours swim for a minute
- Static: faster, harder hits, less damage taken, then a crash
- Moss: everyone but you slows down

Taking two at once, or one while very drunk, knocks you out. Prices and durations are in `js/props.js`, effects in `js/main.js` and `js/post.js`, blood in `js/gore.js`.

Nico also sells weapons off the table under the window: nailed bat $30, machete $60, pistol $120, sawn-off $200. Anyone you knock out has $15 to $40 on them. Left click swings or fires, R reloads, F throws. In a headset, squeeze the grip to hold a gun and pull the trigger to fire. Numbers are in `js/weapons.js`.

Weapons can kill, sever limbs and blow people apart (`js/gibs.js`). Whoever dies walks back in after about a minute.

Roxy waits by the alley gate. For $40 she comes along for four minutes: she follows you, drinks with you and joins your fights. In a headset, squeeze the grip near her shoulder to hire her.

## Multiplayer

Up to four players. Open **Play with friends** in the menu, press **Open a room** and send the link, or type the six-character code on the other device.

There is no game server. Players find each other through two public MQTT brokers (messages are encrypted with the room code), then connect directly over WebRTC, which means players' devices can see each other's IP addresses. The host's browser runs the bar's people. Some strict networks block direct connections; a TURN server added to `ICE` in `js/net.js` would fix those. Code: `js/net.js` (rooms and syncing), `js/avatar.js` (other players' bodies).

It needs an https page (or localhost) and does not work inside the claude.ai preview, which blocks outside connections.

## Layout

`js/` game code, `data/` room, people, animation and baked light, `audio/` sound and voices, `lib/` three.js r170.
`tools/` holds the scripts that built the assets. They need Blender's Python (`bpy`) and the source models, so they are for reference.

## Credits

- Characters and animation: Microsoft Rocketbox, MIT, © 2020 Microsoft (converted, re-posed)
- three.js, MIT, © 2010-2024 three.js authors
- Commercial Refrigerator: Eric Chadwick, Darmstadt Graphics Group GmbH, CC BY 4.0, based on "Commercial Fridge" by Sean Thomas (https://sketchfab.com/3d-models/commercial-fridge-2174e1e4f1f24f1a95aa110ee060f473), CC BY 4.0
- Sheen Wood Leather Sofa: Eric Chadwick, Darmstadt Graphics Group GmbH, CC BY 4.0, original by Fran Calvente, CC0
- Anisotropy Barn Lamp: Eric Chadwick, © 2023 Wayfair, LLC, CC BY 4.0
- The three models above were resized, merged and re-lit. License: https://creativecommons.org/licenses/by/4.0/
- Voices generated with Kokoro (Apache-2.0). Music rendered with the FluidR3 soundfont.
