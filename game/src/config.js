// config.js — the six archive cases, layout geometry, and tuning constants.
export const VIEW = { w: 1280, h: 720 };
// The two framed paintings. Panel-local coordinates run 0..460 on both axes.
export const PANEL = { size: 460, y: 116, leftX: 20, rightX: 496 };
export const FILE_BOX = { x: 972, y: 116, w: 288, h: 460 };
export const RULES = {
  wrongTimePenalty: 8,      // seconds lost per wrong mark
  maxStrikes: 3,            // third strike and the twin escapes
  hintScoreCost: 150,
  baseFindScore: 100,
  timeBonusPerSecond: 10,
  clickRadius: 36,          // generous, fair clicking in panel coordinates
  hintGlowSeconds: 2.6,
};
export const CASES = [
  { id: 'harbor', no: 'I', title: 'Harbor at Dusk', diffs: 7, seconds: 150, hints: 3,
    tagline: 'A quiet harbor. One of these sunsets is lying.' },
  { id: 'clockmaker', no: 'II', title: "The Clockmaker's Shop", diffs: 8, seconds: 168, hints: 3,
    tagline: 'Every clock agrees, except the ones that do not.' },
  { id: 'market', no: 'III', title: 'Night Market of Lanterns', diffs: 9, seconds: 180, hints: 3,
    tagline: 'A hundred lanterns, and a forger among them.' },
  { id: 'observatory', no: 'IV', title: 'The Observatory', diffs: 10, seconds: 190, hints: 2,
    tagline: 'The stars are patient. The museum clock is not.' },
  { id: 'glasshouse', no: 'V', title: 'Botanical Glasshouse', diffs: 11, seconds: 198, hints: 2,
    tagline: 'Everything here grows, including the lies.' },
  { id: 'portrait', no: 'VI', title: 'The Twin Portrait', diffs: 12, seconds: 204, hints: 2,
    tagline: 'She sat for one portrait. Two came back.' },
];
export const PALETTE = {
  hall: '#0d2226', hallDeep: '#081619', brass: '#c9a24b', brassBright: '#e8c877',
  cream: '#f3e7c8', paper: '#efe0ba', ink: '#22303a', wax: '#a31f24', waxBright: '#c93a3a',
  teal: '#17505a', gold: '#ffd75e', muted: '#9db8b4',
};
