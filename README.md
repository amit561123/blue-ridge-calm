# Blue Ridge Calm

**Live:** https://amit561123.github.io/blue-ridge-calm/

A calm, full-screen React site that shows moving scenes of the Blue Ridge Mountains, with birdsong and rain sounds.

Everything is generated in the browser, so there are no video or audio files to download or license.
- **Scenery:** a canvas engine draws layered ridges, drifting fog, rain and passing birds.
- **Sound:** a Web Audio engine synthesizes the rain and birdsong.
- **Birds:** 17 species that live in the Blue Ridge each have their own synthesized song, based on published descriptions of the real songs (`src/engine/birds.js`). Which birds sing depends on the view's season and time of day: thrushes at dawn and dusk, warblers and vireos on summer days, chickadees, titmice, juncos and white-throated sparrows in winter, and barred owls and whip-poor-wills at night. A caption shows the bird that is singing.

## Run it

```bash
npm install
npm run dev       # local dev server
npm run build     # production build in dist/
```

## Structure

```
src/
  App.jsx                    state, engines wiring, sleep timer, keyboard shortcuts
  components/
    StartOverlay.jsx         "Tap to begin" (audio must start from a user gesture)
    Mixer.jsx                bird / rain toggles + volumes, play/pause + master volume
    CornerControls.jsx       sleep timer, zoom out / in, views, next view, fullscreen
    ViewPicker.jsx           list of all Blue Ridge views to jump to
    Icons.jsx
  engine/
    scenery.js               canvas scenery: the views (SCENES), fog, camera drift, crossfades, zoom
    soundscape.js            Web Audio synthesis of the rain and bird layers
    birds.js                 Blue Ridge species, their songs, seasons and times of day
  hooks/
    useStoredState.js        state remembered in localStorage
    useIdle.js               hides the controls after 3 s without activity
```

## Controls

- **Sound:** turn birds and rain on or off and set each volume. Use the master control for play/pause and overall volume.
- **Corner buttons:** sleep timer (15, 30 or 60 minutes, then a 30-second fade), zoom out and in, view picker, next view, fullscreen.
- **Views (12):** Dawn, Spring, Sea of clouds, Summer, Golden hour, Fall, Overlook at sunset, Blue hour, Moonlit night, Winter snow, Misty morning, Storm clearing. They rotate every 2½ minutes. To add your own, add an entry to `SCENES` in `scenery.js`.
- **Keyboard:** `Space` play/pause, `1` `2` turn birds and rain on and off, `-` / `+` zoom, `V` view picker, `N` next view, `F` fullscreen.
- **Remembered:** your sound mix and zoom level are saved in localStorage.

## Using real footage instead

To use real video, replace the `<canvas>` in `App.jsx` with a `<video autoPlay muted loop playsInline>` per scene. The sound engine stays the same.

## Deploying

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).
One-time setup: in the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
