# Embedding Blue Ridge Calm

Cabin rentals, tourism sites and blogs can show the site inside their own pages. The embed version is compact: birds and rain controls, play/pause, and a small link back to the full site.

## Code to paste

```html
<iframe
  src="https://amit561123.github.io/blue-ridge-calm/app/#fall-embed"
  title="Blue Ridge Calm: Blue Ridge Mountain views and birdsong"
  width="100%" height="420" style="border:0;border-radius:12px"
  allow="autoplay; fullscreen" loading="lazy"></iframe>
```

Change `#fall-embed` to any view or mood, keeping `-embed` at the end:

- Views: `#dawn-embed`, `#spring-embed`, `#summer-embed`, `#fall-embed`, `#winter-snow-embed`, `#moonlit-night-embed`, `#sea-of-clouds-embed` and the rest. The view names match the picker, in lowercase with hyphens.
- Moods: `#mood-rainy-fall-afternoon-embed`, `#mood-snowy-cabin-embed`, `#mood-summer-night-porch-embed`.
- Live: `#live-embed` follows the real time and weather in the Blue Ridge.

Visitors tap once to start the sound; browsers do not allow sound to start on its own.

## Clean mode (TVs, streams, screensavers)

Add `-clean` instead of `-embed` for a version with no controls at all, for example
`https://amit561123.github.io/blue-ridge-calm/app/#golden-hour-clean`. Press Esc or C to bring the controls back.
