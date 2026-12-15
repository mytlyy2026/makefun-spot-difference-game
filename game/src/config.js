// config.js — every tuning table for Twin Lanterns: canvas geometry, the five
// levels with their difficulty and time limits, scoring values and the palette.
// Nothing here draws or mutates; other modules read these constants.

export const VIEW = { width: 1280, height: 720 };

// The two picture panels. Scene art is drawn in panel-local coordinates
// (600 x 532) and placed at these origins on the 1280 x 720 stage.
export const PANEL = { width: 600, height: 532, top: 88 };

// Every scene can be replayed in Hard mode: a tighter clock, fewer hints,
// a stricter click radius and richer scoring — the depth ladder the level
// select screen shows as ten cards (five scenes x two modes).
export const HARD_MODE = {
  timeScale: 0.62,
  hints: 2,
  radiusScale: 0.8,
  scoreScale: 1.5,
};
export const PANEL_X = [24, 656];

export const LEVELS = [
  { id: 'night-market', name: 'Night Market', sub: 'Lantern stalls & steam', difficulty: 'Easy', timeLimit: 240, accent: '#ffb347' },
  { id: 'harbor-dawn', name: 'Harbor Dawn', sub: 'Boats, gulls & first light', difficulty: 'Easy+', timeLimit: 215, accent: '#ff8c69' },
  { id: 'greenhouse', name: 'Greenhouse', sub: 'Glass, ferns & blossom', difficulty: 'Medium', timeLimit: 190, accent: '#7ed491' },
  { id: 'station', name: 'Station Platform', sub: 'Trains, clocks & pigeons', difficulty: 'Hard', timeLimit: 165, accent: '#7ec8e3' },
  { id: 'festival', name: 'Festival Square', sub: 'Bunting, drums & the wheel', difficulty: 'Expert', timeLimit: 140, accent: '#ff7eb6' },
];

export const RULES = {
  hintsPerLevel: 3,
  mistakesPerHeart: 3,
  hearts: 3,
  wrongTimePenalty: 5, // seconds shaved off the clock for a wrong click
  comboWindow: 4, // seconds between finds that still count as a combo
  magnifierZoom: 2.2,
  magnifierRadius: 88,
};

// Timer bar colour zones by share of time remaining: calm green, a long
// yellow middle that keeps the pressure visible, then red for the endgame.
export const TIMER_ZONES = [
  { above: 0.65, colour: '#3ddc84' },
  { above: 0.3, colour: '#ffd93c' },
  { above: 0, colour: '#ff4757' },
];

export const SCORE = {
  find: 100,
  comboStep: 25, // extra points per combo level beyond the first find
  wrong: -25,
  hint: -50,
  timeBonusPerSecond: 2,
};

export const PALETTE = {
  ink: '#241a33',
  paper: '#fff6e8',
  gold: '#ffc93c',
  found: '#2ec4b6',
  foundRing: '#ffd93c',
  wrong: '#ff4757',
  hint: '#54d8ff',
  heart: '#ff5d73',
  heartLost: '#5a4a6a',
  hudBg: '#1d1430',
  hudPanel: '#2b1d47',
  button: '#3a2860',
  buttonHover: '#4a3578',
};
