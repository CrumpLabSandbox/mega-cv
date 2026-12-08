# MEGA·CV

A modular **audio and video** synthesizer that runs in the browser, patched with a pin-matrix patch bay.
No build step, no dependencies — plain ES modules, Web Audio (AudioWorklet) and WebGL2.

## Run

Online: <https://crumplabsandbox.github.io/mega-cv/> (deployed by GitHub Actions on every push to `main`).

Locally, with the bundled server (Node 18+, no dependencies):

```bash
node server.mjs 8931
```

Open <http://localhost:8931>, press **Start**. A recent Chrome, Edge, Firefox or Safari is needed.

`server.mjs` serves the files and adds a same-origin `/proxy` endpoint. Browsers refuse to read other sites'
HTML and images directly (CORS), so the **Web Page** module needs that proxy to load arbitrary URLs. Any static
server (or the GitHub Pages copy) runs everything else, but there Web Page only works for URLs that send CORS headers.

## How it works

- **Rack** (left): one panel per module. Drag knobs up/down (shift = fine, double-click = reset).
  Video panels show a live thumbnail; click it to preview that module on the monitor.
- **Matrix** (right): rows are outputs, columns are inputs. Click a pin to connect.
  - *Audio / CV matrix* — audio and control voltage are the same signal, so anything can modulate anything.
    Right-click a pin (or shift+scroll) to set its level from −2 to 2; negative levels invert.
    Feedback loops are allowed (a one-block delay is inserted automatically).
  - *Video matrix* — each video input takes one source. Video feedback loops are allowed (one frame of delay).
- **Audio drives video**: every video parameter marked for CV appears as a column in the audio/CV matrix.
  A CV of ±1 sweeps the parameter across its full range.
- **Video drives audio**: the *Video Probe* module turns the brightness / colour of a region into CV.
- **Full screen** (top bar, the corner button on the monitor, or double-click the monitor): toggles the video to fill the screen; Esc also exits.
- **Immersive** (top bar): fly inside the patch. See *World 3D* below.
- **Presets**: about 110 factory patches, grouped by Beats / Techno LFO lab / Melodic / Ambient / 3D worlds / Playable / Pencil drawings / Video only / Live input / Invisible Hands.
  The *Techno LFO lab* patches run five LFOs that modulate the sound, the picture and each other (a ring-modulated "complex LFO", or a pair of LFOs driving each other's rate).
- Patches autosave to `localStorage`; **Save / Load** use JSON files; **Rec** captures the monitor + audio to `.webm`.

Signal conventions: pitch CV is 1.0 per octave, gates and triggers are high above 0.5, LFOs are ±1.

## Modules

**Audio & CV (44)**
Oscillators: VCO, FM Op, Harmonic, Pluck, Noise, Pencil Tracer ·
Drums: Kick, Snare, Hi-Hat ·
Filters: SVF, Ladder, EQ ·
Effects: Wavefolder, Drive, Bitcrusher, Phaser, Reverb, Delay, Chorus, Compressor ·
Modulation: LFO, ADSR, AD/Function, Chaos, Env Follower, Slew, Sample & Hold ·
Sequencing: Clock, Clock Divider, Sequencer, Euclid, Turing, Quantizer ·
Utilities: VCA, Mixer, Ring Mod, Offset/Atten, Panner, Logic, Scope ·
I/O: Keyboard (computer keys `A W S E D F T G Y H U J K O L P`, optional MIDI), Audio In, Audio Out ·
Network: Invisible Hands

**Video (48)**
Sources: V-Osc, Ramp, V-Noise, Shape, Plasma, Pattern, Colour, Voronoi, Julia, Life, Blobs, Camera, Screen Capture, Web Page, Media File, Audio Scope, Spectrum, XY Scope, Pencil ·
Mix: V-Mixer, Blend, Luma Key, Compare, RGB Combine, V-VCA ·
Colour: Colorize, HSV Adjust, Levels ·
Geometry: Transform, Kaleidoscope, Mirror, Scroll, Displace, Warp, Tunnel/Polar ·
FX: Feedback, Trails, Blur, Glow, Edges, Pixelate, RGB Split, CRT, Glitch, Halftone ·
I/O: Video Probe, World 3D, Video Out

## Patch assistant (bring your own API key)

**Assistant** in the top bar opens a chat with Claude. Describe what you want — how many voices and LFOs, what should
modulate what, the visuals, the mood — and it proposes a plan, then builds or edits the patch in place. **Undo** in the
panel reverts its last change.

- You enter your own Anthropic API key. Requests go directly from the page to `api.anthropic.com`; this site has no
  server, and the key is sent nowhere else. By default it is kept only until the tab closes; tick *Remember* to store it
  in this browser's `localStorage`.
- Usage is billed to that key. Use a key made for this purpose with a spend limit, and remove it with *Forget key* on a
  shared computer: anything that can run script on the page or read the browser profile can read a remembered key.
- The model is told the full module catalog and has three tools: read the patch, replace it, and edit it. Invalid modules,
  ports or parameters are reported back to it so it can correct them.
- Code: `js/assistant.js` (plain `fetch`, no SDK, to keep the site dependency-free).

## Phones and tablets

The layout adapts below 760px wide: the monitor stays on top and the toolbar's **Rack / Matrix** switch chooses what is
under it. Knobs and matrix pins are finger-sized on touch screens.

- Drag a knob up or down; double-tap to reset. Tap a pin to patch; **press and hold** a patched pin to set its level.
- Immersive mode shows a left stick to fly, up / down buttons, drag to look, and tap a wall pin to patch.
- *Add to Home Screen* installs it as a full-screen app with its own icon.
- iOS notes: audio starts on the **Start** tap and keeps playing with the ring switch on silent (iOS 16.4+);
  Screen Capture is not available on iOS, and Camera / Audio In ask for permission the first time.

## Live video sources

- **Web Page** — type a URL and press Enter. The page's HTML is fetched, its stylesheets and images are inlined, and it is
  drawn into a tall texture that the module scrolls through (scroll speed, position and zoom all take CV). Scripts never run,
  so script-built pages come out sparse; if a page cannot be drawn with styles it falls back to its text.
  *Image slideshow* mode cycles through the images found on the page instead. A direct image or video URL is shown as-is,
  and *Refresh* re-fetches on a timer, which turns a webcam JPEG URL into a live feed.
  *Live page (runs scripts)* is for pages that build themselves with JavaScript: the page runs in a hidden, sandboxed
  frame (scripts only, with no access to this site's storage or to the patch) and is redrawn whenever it changes, about
  twice a second at most. Canvases, video and web fonts inside the page are not drawn, and nobody scrolls or clicks it.
- **Screen Capture** — share any browser tab, window or screen. This is the way to get a fully live, scripted site
  (maps, video players, another app) into the patch.
- **Camera**, **Media File** (local image / video), **Audio In**.

## Pencil drawings

Two modules play the notebooks from the [Pencil](https://crumplabsandbox.github.io/pencil/) site, where each page is a
drawing stored as pen strokes. Pages are fetched from that site when a module is added, so they need a network connection;
new notebooks published there show up in the *Notebook* selector by themselves.

- **Pencil** (video source) replays a page stroke by stroke. *Speed* is how fast the pen travels, in millimetres of line
  per second, and takes CV. *Fade* lets old strokes die away like phosphor, *Follow pen* with *Zoom* keeps the camera on
  the pen, and *Look* switches between white ink on black and pencil on paper. It ends each page with a trigger and can
  turn to the next page by itself.
  Its CV outputs are the pen: X, Y, pen down, pressure, a trigger on every new stroke, page end and progress through the
  page. They update once per video frame, so they are for modulation and for playing notes, not for making tone.
- **Pencil Tracer** (oscillator) is the audio-rate version. It takes a stretch of the page's line (*Span*, in millimetres)
  and runs along it *Freq* times a second, so the shape of the doodle is the waveform. *X* and *Y* are the raw pen
  position (patch them into **XY Scope** to see the stretch being traced); *Audio X* and *Audio Y* are the same signals
  centred and boosted for listening. *Position* and *Drift* move the stretch along the drawing, and patching Pencil's
  *Progress* into *Position* makes the sound follow the pen you are watching.

## Invisible Hands (playing other apps over the internet)

The **Invisible Hands** module sends CV to other web apps and brings their outputs back as CV, using Sam Ling's
[Invisible Hands](https://github.com/samuelling/InvisibleHands) protocol. Apps meet in a *room* on a relay; only numbers
from 0 to 1 and short labels travel. It was made to play the Chamber sites, which expose controls such as `bleed`, `rot`
and `pulse` and publish outputs such as `depth` and `dwell`.

- Press **New room** and send the other app the code (or **Copy invite** for a link that opens MEGA·CV in the room), or
  type a code you were given and press Enter. Opening MEGA·CV with `?room=<code>` joins once the patch has the module.
- **Send 1–4** are CV inputs. Aim each at a control from whoever is in the room: *Everyone · bleed* moves that control on
  every app that has it. Modes: *Mod ±1* swings around wherever the control was left (for LFOs), *Set 0..1* and
  *Set ±1→0..1* place it, and *Gate* sends on / off for switches and triggers (chosen for you when the control is one).
  Unpatching or re-aiming a send lets go of the control it was moving.
- **Recv 1–4** are CV outputs carrying another app's published outputs, 0 to 1.
- Values go out about 20 times a second, so this is for modulation, not audio. All Invisible Hands modules in a patch
  share one connection and one budget of about 90 messages a second.
- The relay has a monthly allowance shared by everyone, counted in frames received, so the module is sparing: sends
  made in the same moment travel as one frame, nothing is sent while nobody else is in the room, and a value that is
  not moving is repeated only every 15 seconds.
- A room code saved in a patch is not rejoined by itself: press **Join / Leave**. Clearing the code also leaves.
- Privacy: while linked, the page holds a WebSocket to `wss://invisible-hands.samuelling.workers.dev`, a relay run by
  Sam on Cloudflare, which sees your IP address like any site you visit. Anyone who knows a room code can join that room.
  MEGA·CV exposes no controls of its own, so nobody in a room can change your patch.
- To see a site you are playing inside the patch, add a **Web Page** source with the site's URL and set *Show* to
  *Live page (runs scripts)*. While an Invisible Hands module is in a room, the live page is opened in the same room
  (unless its URL names one), so it appears in the pickers and the patch can play the page it is showing. It counts
  as one of the room's 16 connections. **Screen Capture** of a real tab also works and shows everything, canvases included.
- The *Invisible Hands* presets are starting points. They come with no room: press **New room** or type a code. Their
  sends are aimed at *Everyone*; their receives point at the Vessel site, so re-pick them if you are using another one.
  The first two put the Vessel site on screen as a live Web Page, so they work with no other tab open.

`js/net/invisible-hands.js` is Sam's library, copied unchanged from commit `80b2928` of that repository.

## Visit stats

`stats.html` shows how many visits the site gets and how often a few things happen in the synth (started, preset
loaded, assistant opened, immersive, recording, Invisible Hands room joined, live web page shown).

- Counting goes through [GoatCounter](https://www.goatcounter.com), a cookie-free counter. It is off until a site
  code is put in `GOAT` at the top of `js/visits.js`. The stats page reads GoatCounter's public per-path counters,
  so "Allow adding visitor counts on your website" must be switched on in the GoatCounter site settings. No key is used.
- No GoatCounter script is loaded. Each count is one small request carrying a fixed page or event name, the page
  title, the referring site's host name and the screen width. The query string (which can hold a room code) is never
  sent. GoatCounter sees the visitor's IP address, as any site does. Each action is counted at most once a visit.
- Nothing is counted on localhost, inside a frame, or for browsers that send Do Not Track or Global Privacy Control.
- `stats.html?demo` shows the page with sample numbers.

## World 3D and immersive mode

**World 3D** is a video module that renders a 3D scene from its two video inputs: input *Splats* is sampled by a cloud of
up to 147k additive gaussian splats, displaced by brightness and morphed between plane, sphere, torus and tunnel;
input *Sky* is wrapped around the horizon. Shape, displacement, splat size, twist, spin, sky and glow all take CV, and the
module's output is ordinary video, so it can be patched onward (or back into itself).

Press **Immersive** to go inside (a World 3D module is added and wired in front of Video Out if the patch has none):

- `W A S D` fly, `Space` / `C` up and down, `Shift` fast, mouse (or arrow keys) to look, `F` fullscreen, `Esc` to leave.
- The two matrices stand as walls of pins: audio / CV on the left, video on the right. Aim at a pin and click to plug or unplug it.
- Crystals drift through the scene, each carrying a random new connection. Fly into one to make it; `Z` undoes the last one.
- The module has CV outputs for the player's position, speed and a trigger on each crystal hit, so flying around plays the synth.

## Code map

| File | What it does |
| --- | --- |
| `js/defs.js` | Module registry and parameter helpers |
| `js/patch.js` | Patch model: module instances, connections, audio-graph wiring, save/load |
| `js/audio/worklet.js` | All custom DSP (one `AudioWorkletProcessor` per module type) |
| `js/audio/modules.js` | Audio module definitions (worklet-backed and native Web Audio) |
| `js/video/engine.js` | WebGL2 renderer: one shader pass + ping-pong framebuffer per module |
| `js/video/modules.js` | Video module definitions (GLSL) |
| `js/video/web.js` | Web Page source: fetch, inline, render to texture; live pages in a sandboxed frame |
| `js/video/world.js` | World 3D renderer and immersive mode |
| `js/pencil.js` | Pencil notebook loader, the Pencil video source and the Pencil Tracer oscillator |
| `js/visits.js`, `js/stats.js`, `stats.html` | Visit counting through GoatCounter, and the stats page that reads it back |
| `js/net/hands.js` | Invisible Hands module: room link, CV sends and receives |
| `js/net/invisible-hands.js` | Invisible Hands protocol library (Sam Ling's, vendored unchanged) |
| `server.mjs` | Local static server + page proxy |
| `js/matrix.js` | Matrix patch bay |
| `js/ui.js` | Rack panels, knobs, add-module menu |
| `js/assistant.js` | Patch assistant: Claude API calls and patch-editing tools |
| `js/presets.js` | Factory patches: audio beds × video chains |

### Adding a module

Audio (DSP in `worklet.js`, definition in `audio/modules.js` — names and port order must match):

```js
reg('gain2', 'amount', s => {}, (s, I, O, P, n) => { for (let i = 0; i < n; i++) O[0][i] = I[0][i] * P.amount; });
wk('gain2', 'Gain', 'Utilities', { ins: ['in'], outs: ['out'], params: [P('amount', 'Amount', 0, 4, 1)] });
```

Video (`video/modules.js`) — write `vec4 fx(vec2 uv)`; inputs are samplers, params are float uniforms:

```js
V('invert', 'Invert', 'Video Color', {
  ins: ['a:In'], params: [P('amt', 'Amount', 0, 1, 1, { cv: 1 })],
  glsl: `vec4 fx(vec2 uv){vec3 k=texture(a,uv).rgb;return vec4(mix(k,1.-k,amt),1.);}`,
});
```

Module type ids must not end in a digit, and video param ids must not collide with GLSL keywords or the helpers in `engine.js`.
