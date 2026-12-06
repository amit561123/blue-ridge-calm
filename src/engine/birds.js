// Blue Ridge birdsong, synthesized from published song descriptions (NPS, Cornell's All About Birds,
// Audubon, state wildlife agencies). Each species gets its own pattern: the notes, the rhythm and the
// approximate pitch of the real song. These are imitations, not recordings.
//
// seasons: when it sings here (residents sing all year; migrants spring/summer; winter visitors fall/winter)
// times:   dawn / day / dusk / night, with a weight each
// gap:     seconds between songs from the same bird; reps: how many songs before another bird takes over

const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));

export const SPECIES = [
  {
    id: 'woodThrush', name: 'Wood thrush', phrase: 'ee-oh-lay',
    fact: 'It can sing two notes at once, using both sides of its voice box; that is what gives the song its ethereal, layered sound.',
    url: 'https://www.allaboutbirds.org/guide/Wood_Thrush',
    seasons: ['spring', 'summer'], times: { dawn: 5, dusk: 5, day: 1 }, gap: [2.5, 5], reps: [3, 6],
    // soft low intro notes, a rising flute-like ee-oh-lay (middle note lowest) sung with two voices, then a trill of paired notes
    sing(N, t, a, p) {
      let x = t;
      for (let i = 0, n = ri(2, 4); i < n; i++) { N(x, 0.05, [1450, 1350], a * 0.22, p); x += 0.09; }
      x += 0.08;
      const B = r(1900, 2500);
      N(x, 0.17, [B, B * 1.06], a, p, { harm: 1.5, harmAmp: 0.25, vib: [7, 0.01] }); x += 0.19;
      N(x, 0.2, [B * 0.84, B * 0.8], a, p, { harm: 1.5, harmAmp: 0.25 }); x += 0.22;
      N(x, 0.3, [B * 1.22, B * 1.3, B * 1.2], a, p, { harm: 1.5, harmAmp: 0.3, vib: [7, 0.012] }); x += 0.34;
      for (let i = 0; i < 8; i++) {
        N(x + i * 0.036, 0.03, [r(3600, 5600), r(3600, 5600)], a * 0.45, p);
        N(x + i * 0.036, 0.03, [r(2400, 3800)], a * 0.3, p);
      }
      return x + 0.4 - t;
    },
  },
  {
    id: 'veery', name: 'Veery', phrase: 'a breezy downward spiral',
    fact: 'A thrush of cool, damp mountain forests. On the Parkway it is one of the northern birds that nest only at higher elevations.',
    url: 'https://www.allaboutbirds.org/guide/Veery',
    seasons: ['spring', 'summer'], times: { dawn: 4, dusk: 5, day: 0.5 }, gap: [3, 6], reps: [2, 5],
    // overlapping reedy "veer" notes that wobble quickly and step down in pitch
    sing(N, t, a, p) {
      let f = r(4200, 4800), x = t;
      for (let i = 0, n = ri(4, 5); i < n; i++) {
        N(x, 0.42, [f, f * 0.86], a * (1 - i * 0.1), p, { vib: [24, 0.035], harm: 2, harmAmp: 0.14 });
        x += 0.3; f *= r(0.84, 0.9);
      }
      return x + 0.2 - t;
    },
  },
  {
    id: 'towhee', name: 'Eastern towhee', phrase: 'drink-your-teeeea',
    fact: 'It forages by hopping backward with both feet at once to scratch through dead leaves.',
    url: 'https://www.allaboutbirds.org/guide/Eastern_Towhee',
    seasons: ['spring', 'summer', 'fall'], times: { dawn: 3, day: 3, dusk: 1 }, gap: [2.5, 5], reps: [3, 7],
    // two whistled notes, then a fast higher trill
    sing(N, t, a, p) {
      N(t, 0.09, [2950, 2600], a, p);
      N(t + 0.14, 0.07, [2250, 2050], a * 0.8, p);
      const f = r(3700, 4400);
      for (let i = 0; i < 14; i++) N(t + 0.27 + i * 0.054, 0.04, [f, f * 0.86], a * 0.8, p);
      return 1.1;
    },
  },
  {
    id: 'ovenbird', name: 'Ovenbird', phrase: 'tea-CHER, tea-CHER, tea-CHER',
    fact: 'Named for its domed nest on the forest floor, shaped like an old outdoor bread oven.',
    url: 'https://www.allaboutbirds.org/guide/Ovenbird',
    seasons: ['spring', 'summer'], times: { dawn: 3, day: 3 }, gap: [5, 10], reps: [2, 4],
    // repeated two-part phrases that get louder
    sing(N, t, a, p) {
      const n = ri(5, 8);
      for (let i = 0; i < n; i++) {
        const x = t + i * 0.19, g = a * (0.35 + 0.75 * i / (n - 1));
        N(x, 0.06, [6400, 6000], g * 0.8, p);
        N(x + 0.075, 0.08, [4300, 3400], g, p);
      }
      return n * 0.19;
    },
  },
  {
    id: 'carolinaWren', name: 'Carolina wren', phrase: 'tea-kettle, tea-kettle, tea-kettle',
    fact: 'A big voice for a small bird. Pairs stay together all year and often sing back and forth.',
    url: 'https://www.allaboutbirds.org/guide/Carolina_Wren',
    seasons: ['spring', 'summer', 'fall', 'winter'], times: { dawn: 3, day: 3, dusk: 1 }, gap: [4, 9], reps: [3, 6],
    // a loud three-note phrase repeated quickly
    sing(N, t, a, p) {
      const n = ri(3, 5), k = r(0.92, 1.08);
      for (let i = 0; i < n; i++) {
        const x = t + i * 0.33;
        N(x, 0.07, [3200 * k, 4600 * k], a * 1.1, p);
        N(x + 0.09, 0.06, [4900 * k, 3500 * k], a * 1.1, p);
        N(x + 0.17, 0.09, [2900 * k, 2500 * k], a, p);
      }
      return n * 0.33;
    },
  },
  {
    id: 'cardinal', name: 'Northern cardinal', phrase: 'cheer, cheer, birdie-birdie-birdie',
    fact: 'Both males and females sing, and pairs sometimes trade song phrases.',
    url: 'https://www.allaboutbirds.org/guide/Northern_Cardinal',
    seasons: ['spring', 'summer', 'fall', 'winter'], times: { dawn: 4, day: 2, dusk: 2 }, gap: [3, 7], reps: [3, 6],
    // loud clear down-slurred "cheer" whistles, often followed by fast up-slurred "birdie" notes
    sing(N, t, a, p) {
      let x = t;
      const slurs = ri(2, 4), birdies = Math.random() < 0.6 ? ri(4, 8) : 0;
      for (let i = 0; i < slurs; i++) { N(x, 0.25, [4300, 1900], a, p); x += 0.31; }
      for (let i = 0; i < birdies; i++) { N(x, 0.09, [2100, 3900], a * 0.9, p); x += 0.12; }
      return x - t;
    },
  },
  {
    id: 'chickadee', name: 'Carolina chickadee', phrase: 'fee-bee, fee-bay',
    fact: 'High in the Smokies and the Blue Ridge, the similar black-capped chickadee takes its place.',
    url: 'https://www.allaboutbirds.org/guide/Carolina_Chickadee',
    seasons: ['spring', 'summer', 'fall', 'winter'], times: { dawn: 3, day: 2 }, gap: [3, 8], reps: [2, 5],
    // four pure whistles alternating high and low; the first and third are very high, the last is lowest
    sing(N, t, a, p) {
      const k = r(0.95, 1.05);
      N(t, 0.2, [6200 * k, 6100 * k], a * 0.8, p);
      N(t + 0.25, 0.2, [4300 * k, 4200 * k], a * 0.8, p);
      N(t + 0.5, 0.2, [5900 * k, 5800 * k], a * 0.8, p);
      N(t + 0.75, 0.26, [3700 * k, 3550 * k], a * 0.8, p);
      return 1.05;
    },
  },
  {
    id: 'titmouse', name: 'Tufted titmouse', phrase: 'peter-peter-peter',
    fact: 'In winter it travels in mixed flocks with chickadees, nuthatches and woodpeckers.',
    url: 'https://www.allaboutbirds.org/guide/Tufted_Titmouse',
    seasons: ['spring', 'summer', 'fall', 'winter'], times: { dawn: 3, day: 3 }, gap: [3, 7], reps: [3, 6],
    // a two-part whistle in the 2–4 kHz range, repeated three to five times
    sing(N, t, a, p) {
      const n = ri(3, 5), k = r(0.9, 1.1);
      for (let i = 0; i < n; i++) {
        const x = t + i * 0.34;
        N(x, 0.14, [3700 * k, 2750 * k], a, p);
        N(x + 0.16, 0.12, [2750 * k, 2600 * k], a * 0.8, p);
      }
      return n * 0.34;
    },
  },
  {
    id: 'junco', name: 'Dark-eyed junco', phrase: 'a ringing musical trill',
    fact: 'In the southern Appalachians many juncos stay all year, moving downslope in winter and back up to nest.',
    url: 'https://www.allaboutbirds.org/guide/Dark-eyed_Junco',
    seasons: ['spring', 'summer', 'fall', 'winter'], times: { dawn: 2, day: 2 }, gap: [3, 8], reps: [2, 5],
    sing(N, t, a, p) {
      const f = r(3800, 5000), n = ri(14, 24);
      for (let i = 0; i < n; i++) N(t + i * 0.07, 0.05, [f * 1.15, f * 0.9], a * 0.7, p);
      return n * 0.07;
    },
  },
  {
    id: 'btbWarbler', name: 'Black-throated blue warbler', phrase: 'zur, zur, zreee',
    fact: 'Males and females look so different that early naturalists described them as two species.',
    url: 'https://www.allaboutbirds.org/guide/Black-throated_Blue_Warbler',
    seasons: ['spring', 'summer'], times: { dawn: 2, day: 2 }, gap: [4, 9], reps: [3, 6],
    // lazy buzzy notes, the last rising
    sing(N, t, a, p) {
      N(t, 0.3, [3900, 4000], a * 0.6, p, { buzz: 170 });
      N(t + 0.38, 0.3, [3900, 4000], a * 0.6, p, { buzz: 170 });
      N(t + 0.76, 0.45, [4100, 6200], a * 0.75, p, { buzz: 210 });
      return 1.25;
    },
  },
  {
    id: 'indigoBunting', name: 'Indigo bunting', phrase: 'what-what, where-where, see-it-see-it',
    fact: 'It migrates at night and is thought to steer partly by the stars.',
    url: 'https://www.allaboutbirds.org/guide/Indigo_Bunting',
    seasons: ['summer'], times: { day: 3, dawn: 1 }, gap: [4, 8], reps: [3, 6],
    // sharp notes sung in pairs, each pair at a new pitch, drifting downward
    sing(N, t, a, p) {
      let f = r(6400, 7400), x = t;
      for (let i = 0, n = ri(5, 7); i < n; i++) {
        N(x, 0.07, [f, f * 0.9], a * 0.7, p);
        N(x + 0.1, 0.07, [f, f * 0.9], a * 0.7, p);
        x += 0.27; f *= Math.random() < 0.8 ? r(0.82, 0.95) : r(1.05, 1.15);
      }
      return x - t;
    },
  },
  {
    id: 'redEyedVireo', name: 'Red-eyed vireo', phrase: 'here I am… where are you?',
    fact: 'One of the most tireless singers in the forest; a single male can sing thousands of songs in a day.',
    url: 'https://www.allaboutbirds.org/guide/Red-eyed_Vireo',
    seasons: ['spring', 'summer'], times: { day: 4, dawn: 2, dusk: 1 }, gap: [0.6, 1.4], reps: [6, 12],
    // short robin-like phrases, alternating questions (rising) and answers (falling), all day long
    sing(N, t, a, p, state) {
      state.q = !state.q;
      const n = ri(2, 3), base = r(2600, 3600);
      let x = t;
      for (let i = 0; i < n; i++) {
        const up = state.q ? i === n - 1 : false;
        N(x, 0.1, up ? [base, base * 1.35] : [base * 1.25, base * 0.92], a * 0.7, p);
        x += 0.12;
      }
      return x - t;
    },
  },
  {
    id: 'pewee', name: 'Eastern wood-pewee', phrase: 'pee-a-wee',
    fact: 'A flycatcher: it darts out from a branch to snatch insects in midair, then returns to the same perch.',
    url: 'https://www.allaboutbirds.org/guide/Eastern_Wood-Pewee',
    seasons: ['summer'], times: { dawn: 3, day: 2, dusk: 3 }, gap: [3, 6], reps: [3, 6],
    // a slow, plaintive slurred whistle, sometimes answered by a falling "pee-yeer"
    sing(N, t, a, p) {
      if (Math.random() < 0.65) N(t, 0.8, [3700, 3250, 4400], a * 0.7, p, { vib: [5, 0.008] });
      else N(t, 0.6, [4300, 3200], a * 0.7, p);
      return 0.85;
    },
  },
  {
    id: 'whiteThroat', name: 'White-throated sparrow', phrase: 'oh-sweet-canada-canada',
    fact: 'It comes in two color forms, with white or tan head stripes, and it visits the Blue Ridge in fall and winter.',
    url: 'https://www.allaboutbirds.org/guide/White-throated_Sparrow',
    seasons: ['fall', 'winter'], times: { dawn: 3, day: 2 }, gap: [5, 10], reps: [2, 4],
    // clear whistles: a lower note, a higher held note, then quick triplets
    sing(N, t, a, p) {
      const k = r(0.92, 1.06);
      N(t, 0.5, [3200 * k, 3200 * k], a * 0.75, p);
      N(t + 0.55, 0.45, [4300 * k, 4300 * k], a * 0.75, p);
      let x = t + 1.05;
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { N(x, 0.11, [4300 * k * (i === 0 ? 1.03 : 1), 4250 * k], a * 0.6, p); x += 0.13; }
      return x - t;
    },
  },
  {
    id: 'winterWren', name: 'Winter wren', phrase: 'a long, bubbling cascade',
    fact: 'A tiny bird with one of the longest, most complex songs of any North American bird for its size.',
    url: 'https://www.allaboutbirds.org/guide/Winter_Wren',
    seasons: ['spring', 'summer', 'fall', 'winter'], times: { dawn: 1.5, day: 1 }, gap: [8, 15], reps: [1, 3],
    // a remarkably long tumble of rapid notes and trills, high on the mountains
    sing(N, t, a, p) {
      let x = t;
      const end = t + r(4, 6);
      while (x < end) {
        if (Math.random() < 0.2) { const f = r(4500, 7500); for (let i = 0; i < 8; i++) N(x + i * 0.025, 0.02, [f, f * 0.95], a * 0.5, p); x += 0.22; }
        else { N(x, 0.035, [r(3000, 8000), r(3000, 8000)], a * 0.55, p); x += 0.045; }
      }
      return x - t;
    },
  },
  {
    id: 'barredOwl', name: 'Barred owl', phrase: 'who cooks for you, who cooks for you-all',
    fact: 'One of the most talkative owls, it sometimes calls in the daytime, and pairs may hoot together in a lively duet.',
    url: 'https://www.allaboutbirds.org/guide/Barred_Owl',
    seasons: ['spring', 'summer', 'fall', 'winter'], times: { night: 4, dusk: 0.6 }, gap: [10, 22], reps: [1, 2],
    // deep rhythmic hoots; the last note drawn out and falling
    sing(N, t, a, p) {
      const k = r(0.92, 1.08), g = a * 1.3, o = { harm: 2, harmAmp: 0.25, attack: 0.04 };
      const hoots = [[0, 0.22, 420, 400], [0.36, 0.18, 470, 450], [0.62, 0.16, 450, 430], [0.85, 0.42, 440, 370],
        [2.0, 0.22, 420, 400], [2.36, 0.18, 470, 450], [2.62, 0.16, 450, 430], [2.85, 0.3, 450, 440], [3.25, 0.95, 480, 330]];
      for (const [d, dur, f0, f1] of hoots) N(t + d, dur, [f0 * k, f1 * k], g, p, o);
      return 4.3;
    },
  },
  {
    id: 'whipPoorWill', name: 'Eastern whip-poor-will', phrase: 'whip-poor-WILL',
    fact: 'Far more often heard than seen: it rests on the forest floor by day, perfectly camouflaged in dead leaves.',
    url: 'https://www.allaboutbirds.org/guide/Eastern_Whip-poor-will',
    seasons: ['spring', 'summer'], times: { night: 4, dusk: 1 }, gap: [6, 12], reps: [1, 2],
    // the namesake three-part call, repeated over and over
    sing(N, t, a, p) {
      const n = ri(6, 12);
      for (let i = 0; i < n; i++) {
        const x = t + i * 1.05;
        N(x, 0.1, [1400, 2000], a, p);
        N(x + 0.13, 0.07, [1650, 1500], a * 0.7, p);
        N(x + 0.23, 0.3, [1500, 2350, 2200], a, p);
      }
      return n * 1.05;
    },
  },
];

/** Species weights for a scene's season and time of day. */
export function speciesFor(season = 'summer', time = 'day') {
  return SPECIES.map((s) => ({ s, w: s.seasons.includes(season) ? (s.times[time] || 0) : 0 })).filter((x) => x.w > 0);
}
