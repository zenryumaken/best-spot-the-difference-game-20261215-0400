// state.js — campaign progress and the rules of a single case.
// Pure logic: input.js feeds it marks, render.js only reads it.
import { CASES, RULES } from './config.js';
import { differencesFor } from './differences.js';
import { mulberry32 } from './random.js';
import { renderPanel } from './scenes.js';

export function comboMultiplier(streak) {
  if (streak >= 6) return 4;
  if (streak >= 4) return 3;
  if (streak >= 2) return 2;
  return 1;
}
export function starsFor(run) {
  if (run.strikes === 0 && run.hintsUsed <= 1 && run.timeLeft > run.caseDef.seconds * 0.22) return 3;
  if (run.strikes <= 1 && run.timeLeft > run.caseDef.seconds * 0.08) return 2;
  return 1;
}

export class Archive {
  constructor(seed = 7) {
    this.seed = seed;
    this.rng = mulberry32(seed * 7919 + 13);
    this.screen = 'archive'; // archive | play | paused | reveal | escaped | campaign
    this.unlocked = 1;       // cases open in order; index < unlocked is playable
    this.stars = CASES.map(() => 0);
    this.best = CASES.map(() => 0);
    this.totalScore = 0;
    this.run = null;
    this.message = '';
    this.messageUntil = 0;
    this.clock = 0;          // seconds since boot, drives animation
    this.frozen = false;     // screenshot staging freezes the museum clock
    this.buttons = [];       // clickable rects rebuilt by render each frame
    this.mouse = { x: -99, y: -99, down: false };
    this.magnifier = false;
    this.cursor = { panel: 1, x: 230, y: 230, active: false }; // keyboard crosshair
    this.loadProgress();
  }
  loadProgress() {
    try {
      const raw = localStorage.getItem('twin-archive-v1');
      if (!raw) return;
      const p = JSON.parse(raw);
      if (Array.isArray(p.stars) && p.stars.length === CASES.length) {
        this.stars = p.stars; this.best = p.best || this.best;
        this.unlocked = Math.min(CASES.length, Math.max(1, p.unlocked || 1));
        this.totalScore = p.totalScore || 0;
      }
    } catch (e) { /* private mode: play without saving */ }
  }
  saveProgress() {
    try { localStorage.setItem('twin-archive-v1', JSON.stringify(
      { stars: this.stars, best: this.best, unlocked: this.unlocked, totalScore: this.totalScore })); }
    catch (e) { /* ignore */ }
  }
  say(text, seconds = 2.6) { this.message = text; this.messageUntil = this.clock + seconds; }

  startCase(index) {
    const caseDef = CASES[index];
    const diffs = differencesFor(caseDef.id).map(d => ({ ...d, found: false, foundAt: 0 }));
    this.run = {
      index, caseDef, diffs,
      originalArt: renderPanel(caseDef.id, []),
      twinArt: renderPanel(caseDef.id, diffs.map(d => d.id)),
      timeLeft: caseDef.seconds, score: 0, streak: 0, bestStreak: 0,
      strikes: 0, hintsLeft: caseDef.hints, hintsUsed: 0,
      blots: [], hintGlow: null, lastFind: null, startedAt: this.clock,
      revealAt: 0, stars: 0, timeBonus: 0, failReason: '',
    };
    this.screen = 'play';
    this.cursor = { panel: 1, x: 230, y: 230, active: false };
    this.say(caseDef.tagline, 3.4);
    return this.run;
  }
  foundCount() { return this.run ? this.run.diffs.filter(d => d.found).length : 0; }
  remainCount() { return this.run ? this.run.diffs.length - this.foundCount() : 0; }

  // The one rule every mark goes through, mouse or keyboard. Panel coords 0..460.
  mark(panel, x, y) {
    const run = this.run;
    if (!run || this.screen !== 'play') return 'ignored';
    let best = null, bestDist = RULES.clickRadius;
    for (const d of run.diffs) {
      if (d.found) continue;
      const dist = Math.hypot(d.x - x, d.y - y);
      if (dist <= bestDist) { best = d; bestDist = dist; }
    }
    if (best) {
      best.found = true; best.foundAt = this.clock;
      run.streak += 1; run.bestStreak = Math.max(run.bestStreak, run.streak);
      const gained = RULES.baseFindScore * comboMultiplier(run.streak);
      run.score += gained;
      run.lastFind = { diff: best, gained, at: this.clock };
      this.say('Found: ' + best.name + '  +' + gained);
      if (this.remainCount() === 0) this.closeCase();
      return 'found';
    }
    run.streak = 0; run.strikes += 1;
    run.timeLeft = Math.max(0, run.timeLeft - RULES.wrongTimePenalty);
    run.blots.push({ panel, x, y, at: this.clock });
    if (run.strikes >= RULES.maxStrikes) { this.escape('Three false marks. The twin slips away.'); return 'escaped'; }
    if (run.timeLeft <= 0) { this.escape('The museum clock struck dawn.'); return 'escaped'; }
    this.say('Red ink! That detail is honest. −' + RULES.wrongTimePenalty + 's');
    return 'wrong';
  }
  useHint() {
    const run = this.run;
    if (!run || this.screen !== 'play' || run.hintsLeft <= 0) return false;
    const hidden = run.diffs.filter(d => !d.found);
    if (!hidden.length) return false;
    const target = hidden[Math.floor(this.rng() * hidden.length)];
    run.hintsLeft -= 1; run.hintsUsed += 1;
    run.score = Math.max(0, run.score - RULES.hintScoreCost);
    run.hintGlow = { qx: target.x < 230 ? 0 : 1, qy: target.y < 230 ? 0 : 1, until: this.clock + RULES.hintGlowSeconds };
    this.say('The lantern glows over one quarter of both paintings. −' + RULES.hintScoreCost);
    return true;
  }
  closeCase() {
    const run = this.run;
    run.timeBonus = Math.floor(run.timeLeft) * RULES.timeBonusPerSecond;
    run.score += run.timeBonus;
    run.stars = starsFor(run);
    run.revealAt = this.clock;
    this.screen = 'reveal';
    const i = run.index;
    this.stars[i] = Math.max(this.stars[i], run.stars);
    if (run.score > this.best[i]) { this.totalScore += run.score - this.best[i]; this.best[i] = run.score; }
    this.unlocked = Math.min(CASES.length, Math.max(this.unlocked, i + 2));
    this.saveProgress();
  }
  escape(reason) {
    if (!this.run) return;
    this.run.failReason = reason;
    this.run.revealAt = this.clock;
    this.screen = 'escaped';
  }
  // Advance the museum clock. dt in seconds.
  tick(dt) {
    this.clock += dt;
    if (this.frozen || this.screen !== 'play' || !this.run) return;
    this.run.timeLeft -= dt;
    if (this.run.timeLeft <= 0) { this.run.timeLeft = 0; this.escape('The museum clock struck dawn.'); }
  }
}
