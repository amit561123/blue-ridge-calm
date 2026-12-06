# Adding real recordings

Every sound on the site is synthesized, so it works with no files at all. Real field recordings sound much better, and the site will use them automatically once you add them. Each recording replaces the synthesized version of that sound, and its credit appears in the About panel.

## Steps

1. Download the recordings you want (sources below) and convert them to **MP3** (or OGG/WAV).
2. Put the files in `public/audio/`.
3. Copy `public/audio/sounds.example.json` to `public/audio/sounds.json` and list your files:
   - **loops**: background sounds that repeat: `rain`, `creek`, `wind`, `insects`, `thunder`, `fire`. Trim them so the end flows into the start.
   - **birds**: one or more songs per species, using the ids below. Pick clips with one clear song and little background noise, about 2–8 seconds long.
   - **gain**: volume adjustment (1 = as recorded).
   - **credit**: the recordist, the source and the license. This is required by most licenses and is shown in the About panel.
4. Commit and push. The site redeploys automatically.

## Bird ids

| id | Species |
| --- | --- |
| woodThrush | Wood thrush |
| veery | Veery |
| towhee | Eastern towhee |
| ovenbird | Ovenbird |
| carolinaWren | Carolina wren |
| cardinal | Northern cardinal |
| chickadee | Carolina chickadee |
| titmouse | Tufted titmouse |
| junco | Dark-eyed junco |
| btbWarbler | Black-throated blue warbler |
| indigoBunting | Indigo bunting |
| redEyedVireo | Red-eyed vireo |
| pewee | Eastern wood-pewee |
| whiteThroat | White-throated sparrow |
| winterWren | Winter wren |
| barredOwl | Barred owl |
| whipPoorWill | Eastern whip-poor-will |

## Where to find recordings

- **Birds: [xeno-canto.org](https://xeno-canto.org).** Search each species and filter by location (North Carolina, Virginia, Tennessee) for local birds. Each recording shows its own license.
- **Rain, creek, wind, insects, thunder, fire: [freesound.org](https://freesound.org).** Filter by license; CC0 needs no credit, but crediting is still good practice.

## Licenses: check before you use a file

- **CC0**: free for any use.
- **CC BY**: free for any use with credit.
- **CC BY-NC** (common on xeno-canto): fine while the site is free and non-commercial. If you ever add ads, paid features or sponsorships, replace these files or get permission.
- **CC BY-ND** ("no derivatives"): avoid; trimming or looping may count as a change.
- **SA** ("share alike"): keep the same license on the recording and credit it.

This is general information, not legal advice. When in doubt, contact the recordist; many are happy to give permission.
