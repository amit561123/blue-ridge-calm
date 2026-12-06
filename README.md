# Blue Ridge Calm

**Website:** https://amit561123.github.io/blue-ridge-calm/ · **App:** https://amit561123.github.io/blue-ridge-calm/app/

A calm, full-screen React site of the Blue Ridge Mountains, with the birds that sing there and gentle nature sounds, for sleep, focus and rest.

- **12 painted views**, each inspired by a real place (Grandfather Mountain, Linn Cove Viaduct, Mount Mitchell and more), across the seasons and times of day.
- **9 photographs** of the Blue Ridge Parkway: public-domain images from the National Park Service's NPGallery, loaded from npgallery.nps.gov, with a slow pan and the same sounds and weather. Credits are in the About panel.
- **17 Blue Ridge bird species**, each with its own song, chosen by the view's season and time of day. Tap the bird's name for a short card and a link to its real song.
- **7 sound layers**: birds, rain, creek, wind, night insects, distant thunder (with lightning on screen) and a campfire, each with gentle variation so long sessions never sound like a loop.
- **Live Blue Ridge**: the view follows the real time, season and weather near Asheville (weather from Open-Meteo).
- **Moods**: ready-made view and sound combinations, each with its own link.
- **Timers**: a sleep timer that fades out, a 25/5 focus timer, and a dark sleep mode.
- **Share links** for every view and mood; **clean** and **embed** versions (see EMBED.md).
- **Phones**: plays on the lock screen where the browser allows, installs as an app, works offline.

Everything is generated in the browser, so it works with no media files. Real recordings can replace any sound: see AUDIO.md.

## Run it

```bash
npm install
npm run dev       # local dev server
npm run build     # production build in dist/
```

## Structure

```
index.html                   landing page (home); links shared before the move (#fall) forward to the app
app/index.html               the app
src/
  landing/                   landing page: Landing.jsx (live hero using the scenery engine), SceneArt.jsx (view cards), landing.css
  App.jsx                    state, engines wiring, live mode, timers, links, keyboard shortcuts
  components/
    StartOverlay.jsx         "Tap to begin" (audio must start from a user gesture)
    Mixer.jsx                birds / rain in the bar, all seven layers in the Sounds panel
    CornerControls.jsx       sleep timer, views, next, share, and the More menu
    ViewPicker.jsx           Live mode, moods and all views
    Extras.jsx               bird card, focus timer readout, sleep mode screen
    About.jsx, Icons.jsx
  engine/
    scenery.js               canvas scenery: the views (SCENES), fog, leaves, snow, lightning, zoom, 30 fps cap
    soundscape.js            Web Audio synthesis of every layer, optional recordings, lock-screen output
    birds.js                 Blue Ridge species: songs, seasons, times of day, facts, links
  lib/
    routes.js                shareable #links, moods, clean / embed modes
    live.js                  Live Blue Ridge: Eastern Time season and time of day, Asheville weather
    analytics.js             optional Plausible analytics
  hooks/
    useStoredState.js        state remembered in localStorage
    useIdle.js               hides the controls after 3 s without activity
public/
  manifest.webmanifest, sw.js, icons    install as an app, offline support
  audio/                                optional real recordings (AUDIO.md)
```

## Controls

- **Bottom bar:** birds and rain, the Sounds panel for all seven layers, play/pause and master volume.
- **Top corner:** sleep timer, views, next view, share, and **More**: Live Blue Ridge, focus timer, sleep mode, clean mode, zoom, fullscreen, install, About.
- **Keyboard:** `Space` play/pause, `1`–`7` sound layers, `V` views, `N` next view, `S` share, `C` clean mode, `-` / `+` zoom, `F` fullscreen.
- **Links:** `app/#fall`, `app/#mood-snowy-cabin`, `app/#live`; add `-clean` or `-embed` to any of them.

## Analytics (optional)

The site can report anonymous visits and a few events (Start, View, Mood, Share, Live, Focus, Install) to [Plausible](https://plausible.io), which uses no cookies.

1. Create a Plausible site for `amit561123.github.io/blue-ridge-calm`.
2. In this repo: **Settings → Secrets and variables → Actions → Variables → New repository variable**: name `PLAUSIBLE_DOMAIN`, value `amit561123.github.io/blue-ridge-calm`.
3. Push any change (or re-run the deploy). With no variable set, no analytics code loads.

## Deploying

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).
One-time setup: in the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
