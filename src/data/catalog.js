import defaults from './defaults.json';

export const ARTIST_INFO = {
  name: 'Shawntel Black',
  monogram: 'IMS',
  tagline: '2026 NAM Oklahoma Jr. Teen',
  location: 'Oklahoma',
  email: 'booking@shawntel.me',
  management: 'contact@shawntel.me',
  socials: defaults.socials,
};

export const RELEASES = defaults.releases;

export const LOOKBOOK_FRAMES = [
  {
    id: 'frame-01',
    code: 'REEL 01 / STAGE',
    caption: 'Shawntel Black — Editorial Portrait',
    image: '/assets/placeholder4-widescreen.jpg',
  },
  {
    id: 'frame-02',
    code: 'REEL 02 / CROWN',
    caption: '2026 NAM Oklahoma Jr. Teen',
    image: '/assets/placeholder5-widescreen.jpg',
  },
  {
    id: 'frame-03',
    code: 'REEL 03 / STUDIO',
    caption: 'Vocal Session · Behind the Scenes',
    image: '/assets/placeholder6-widescreen.jpg',
  },
  {
    id: 'frame-04',
    code: 'REEL 04 / SPOTLIGHT',
    caption: 'Performance & Theatre Archive',
    image: '/assets/placeholder7-widescreen.jpg',
  },
  {
    id: 'frame-05',
    code: 'REEL 05 / PORTRAIT',
    caption: 'Make a Little Space · Feature',
    image: '/assets/placeholder8-widescreen.jpg',
  },
];

export const LIVE_DATES = [
  { date: 'TBD 2026', city: 'Oklahoma City, OK', venue: 'Upcoming Appearance (Placeholder)', status: 'Details' },
  { date: 'TBD 2026', city: 'Anaheim, CA', venue: 'NAM Nationals Showcase (Placeholder)', status: 'RSVP' },
];
