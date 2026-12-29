# Last Round

A first-person bar game for WebXR headsets, desktop and phones. No build step.

## Run

    python3 -m http.server 8000

Open http://localhost:8000. The front page is `index.html` and the game is in `play/`, so the `js/` paths below are inside `play/`. A headset needs an `https://` address (any static host works), then press **Enter VR**.
**Graphics** in the menu goes from Low to High. High adds the street mirrored in wet ground and is the default on a computer; it switches the mirror off by itself if the game runs too slowly. `?low` in the address forces Low.

## Controls

| | Desktop | Headset |
|---|---|---|
| Move | WASD, Shift to hurry | left stick, right stick turns |
| Pick up, buy, talk, toast, offer a truce | E | grip or trigger; tap glasses to toast |
| Drink, or take what Nico sold you | hold left click | bring the rim to your mouth and tip |
| Punch | left click | swing |
| Block | right click, empty hands | fists by your face |
| Throw | F or right click | let go mid-swing |
| Run | Shift | click the left stick |
| Casino buttons | E | press with a fingertip, or point and pull the trigger |
| Reload | R | B |
| Steal, rob | Q | X on the left controller |
| Duck | C | duck |
| Get in or out of a car | E | A |
| Drive | WASD, Space for the handbrake | right trigger goes, left trigger brakes, left stick steers, right grip is the handbrake |
| In a car | V view, H horn, T radio | X horn |

## The alley

Walk into the front door to go outside. Nico sells three made-up things off a crate, $20 each, and you start with $60:

- Velvet: colours swim for a minute
- Static: faster, harder hits, less damage taken, then a crash
- Moss: everyone but you slows down

Taking two at once, or one while very drunk, knocks you out. Prices and durations are in `js/props.js`, effects in `js/main.js` and `js/post.js`, blood in `js/gore.js`.

Nico also sells weapons off the table under the window: nailed bat $30, machete $60, pistol $120, sawn-off $200. Anyone you knock out has $15 to $40 on them. Left click swings or fires, R reloads, F throws. In a headset, squeeze the grip to hold a gun and pull the trigger to fire. Numbers are in `js/weapons.js`.

Weapons can kill, sever limbs and blow people apart (`js/gibs.js`). Whoever dies walks back in after about a minute.

Roxy waits by the alley gate. For $40 she comes along for four minutes: she follows you, drinks with you and joins your fights. In a headset, squeeze the grip near her shoulder to hire her.

## The city

The gate at the end of the alley opens once the city has loaded. Nine blocks, a park, traffic and people. `js/city.js` builds the streets and drives the cars.

- **The Golden Ace** (straight across the road): slots at $5 or $25, roulette with $10 chips, blackjack at $20 a hand. Play money only. Payouts are at the top of `js/casino.js`; the slots pay back about 95%.
- **Your flat** (first door on the right out of the alley, next to the bar): a bed that sobers you up and heals you, a few drinks, and Kyle, a roommate who insults you, takes $5 to $15 at a time and starts fights. Knock him out to get your money back. The police ignore whatever happens in there.
- **Night Owl Grocery** (first door on the left out of the alley): apples $2, chips $3 and sandwiches $6 heal you and line your stomach. Water $2 and coffee $4 sober you up. An energy drink, $5, makes you run faster for 45 seconds. Beer is $5. Gus runs the till, and he fights back.
- **Hank's Guns & Ammo** (right out of the alley): knife $25, crowbar $40, grenade $75, fire axe $90, revolver $180, katana $250, submachine gun $350, pump shotgun $400, hunting rifle $500, assault rifle $650, and Nico's pistol and sawn-off.
- **Police** (`js/cops.js`): hurting people in the street, shooting or killing raises a wanted level from one to five stars. They arrest you at one or two stars and shoot at three or more. Stars fade while no officer can see you. An arrest costs your weapons and half your money.

## The shops

Twenty-four more, all with a keeper, stock and a till: pawnshop, diner, bakery, pizza place, liquor store, chemist, hardware store, electronics, jeweller, bank, clothes, costumes, sports, toys, books, music, florist, arcade, laundry, tattoo parlour, gym, garage, fireworks and a bail bondsman. Everything on a shelf can be bought, taken, thrown or used: masks, first aid, spray cans, guitars, rockets. Where they are is in `js/sites.js`, what they sell in `js/loot.js`, and the rooms are drawn by `js/stores.js`.

## Crime

All of it is in `js/crimes.js`.

- **Shoplifting**: keepers watch you, then turn away for a few seconds. The hint says who is looking. Throw something to make them look elsewhere. If they see you, they call the police and won't serve you for a few minutes. Six of them hit back.
- **Hold-ups**: press Q with a weapon in your hand. Shopkeepers empty the till and hit the alarm about seven seconds later. Hank and Gus fight instead.
- **Pockets**: come from behind, slowly.
- **The bank**: a drill opens the vault in ten seconds and sets off the alarm. Lock picks take eighteen and are quiet, as long as nobody is looking.
- **Also**: tills, jewellery cases, cash machines, parking meters, spray paint, and selling on what Nico sold you.
- **Your bag** holds 14 things. Morty at the pawnshop pays half price. An arrest empties it.
- **Losing the police**: change your clothes, wash them, put on a mask, respray the car, pay the bondsman, or offer an officer cash at one or two stars.
- **Honest money**: pizza deliveries, records at the arcade, and the bank keeps savings safe from fines.

## Driving

Every car on the street can be taken: break into a parked one, or stop a moving one and throw the driver out. Cars take damage, smoke, burn and blow up. The police chase in up to four cars. The garage buys stolen cars, resprays them for $60, and sometimes has an order worth $220 extra. Handling and the chase are in `js/drive.js`.

In a headset, money, wins and losses, stars, health, ammo, hints and messages float in front of you (`js/hud.js`).

## Seven nights

Pick **Seven nights** in the menu. You play alone, and there is no free play afterwards. You start in the flat with $20. A night runs from 6 pm to 4 am and takes six minutes. Going to bed ends it. Four things have to be done by the end of the seventh night:

- **Rent**: $300, paid at the notice on the fridge, up to $50 at a time.
- **Sober nights**: go to bed sober four times. Anything from Nico spoils that night.
- **Shifts at the grocery**: three, one per night. Carry five boxes from the corner to the glowing shelves for $60. Gus won't have you drunk.
- **People made up with**: pay Dale back $40, bring Walt a coffee, and see Renee sober on two different nights.

People remember who you hit. They stay angry, and Gus and Hank won't serve you until you say sorry, sober, on a later night. Nobody forgives being killed. A knockout costs an hour and a half, a blackout two and a half hours, and an arrest the rest of the night.

Finish all four and you move on as soon as you next sleep. Otherwise you lose the flat and end up on the street. The week is saved in the browser each night and wiped, along with everyone's memory, when it ends. Code and numbers: `js/week.js`.

## Multiplayer

Up to four players. Open **Play with friends** in the menu, press **Open a room** and send the link, or type the six-character code on the other device.

There is no game server. Players find each other through two public MQTT brokers (messages are encrypted with the room code), then connect directly over WebRTC, which means players' devices can see each other's IP addresses. The host's browser runs the people, police and traffic. You can see each other drive. Money and casino games are each player's own. Some strict networks block direct connections; a TURN server added to `ICE` in `js/net.js` would fix those. Code: `js/net.js` (rooms and syncing), `js/avatar.js` (other players' bodies).

It needs an https page (or localhost) and does not work inside the claude.ai preview, which blocks outside connections.

## Layout

`js/` game code, `data/` room, people, animation and baked light, `audio/` sound and voices, `lib/` three.js r170.
`tools/` holds the scripts that built the assets. They need Blender's Python (`bpy`) and the source models, so they are for reference.

## Credits

- Characters and animation: Microsoft Rocketbox, MIT, © 2020 Microsoft (converted, re-posed)
- three.js, MIT, © 2010-2024 three.js authors
- meshoptimizer decoder, MIT, © 2016-2022 Arseny Kapoulkine
- Commercial Refrigerator: Eric Chadwick, Darmstadt Graphics Group GmbH, CC BY 4.0, based on "Commercial Fridge" by Sean Thomas (https://sketchfab.com/3d-models/commercial-fridge-2174e1e4f1f24f1a95aa110ee060f473), CC BY 4.0
- Sheen Wood Leather Sofa: Eric Chadwick, Darmstadt Graphics Group GmbH, CC BY 4.0, original by Fran Calvente, CC0
- Anisotropy Barn Lamp: Eric Chadwick, © 2023 Wayfair, LLC, CC BY 4.0
- Car Concept: Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, CC BY 4.0. Simplified, repainted, badges removed
- The refrigerator, sofa and lamp were resized, merged and re-lit. License: https://creativecommons.org/licenses/by/4.0/
- Voices generated with Kokoro (Apache-2.0). Music rendered with the FluidR3 soundfont.
