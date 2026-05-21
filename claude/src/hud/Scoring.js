import { get, set } from '../storage/storage.js';
import { SCORE_BASE_PER_KILL, COMBO_WINDOW_SEC, COMBO_MULT_CONNECT, COMBO_MULT_TRIPLE, COMBO_MULT_RAMPAGE } from '../config/constants.js';

export class Scoring {
  constructor() {
    this.reset();
    this.highScore = get('highScore', 0);
  }

  reset() {
    this.score = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.comboTier = null;
  }

  update(dt) {
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
        this.comboTier = null;
      }
    }
  }

  onKill() {
    this.comboCount++;
    this.comboTimer = COMBO_WINDOW_SEC;

    let multiplier = 1;
    let tier = null;

    if (this.comboCount === 2) {
      multiplier = COMBO_MULT_CONNECT;
      tier = 'CONNECT';
    } else if (this.comboCount >= 3 && this.comboCount <= 4) {
      multiplier = COMBO_MULT_TRIPLE;
      tier = 'TRIPLE';
    } else if (this.comboCount >= 5) {
      multiplier = COMBO_MULT_RAMPAGE;
      tier = 'RAMPAGE';
    }

    const gained = SCORE_BASE_PER_KILL * multiplier;
    this.score += gained;
    this.comboTier = tier;

    return { gained, tier, total: this.score };
  }

  endRound() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      set('highScore', this.highScore);
      return { newRecord: true, highScore: this.highScore };
    }
    return { newRecord: false, highScore: this.highScore };
  }

  getState() {
    return {
      score: this.score,
      highScore: this.highScore,
      comboCount: this.comboCount,
      comboTimer: this.comboTimer,
      comboTier: this.comboTier,
    };
  }
}
