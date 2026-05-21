import { PLAYER_MAX_HEARTS } from '../config/constants.js';

export class HUD {
  constructor(hudLayer) {
    this.layer = hudLayer;
    this.elements = {};
    this.build();
  }

  build() {
    this.layer.innerHTML = '';
    const css = document.createElement('style');
    css.textContent = `
      .hud-heart { width: 32px; height: 32px; display: inline-block; margin-right: 6px; font-size: 28px; transition: transform 0.2s; }
      .hud-heart.lost { transform: scale(0.8); filter: grayscale(1); opacity: 0.4; }
      .hud-score { position: absolute; top: 2vh; left: 50%; transform: translateX(-50%); font-size: clamp(36px, 6vh, 72px); font-weight: 900; color: #fff; text-shadow: 0 0 10px #000; }
      .hud-score.bump { animation: scoreBump 0.2s ease-out; }
      @keyframes scoreBump { 0% { transform: translateX(-50%) scale(1.3); } 100% { transform: translateX(-50%) scale(1); } }
      .hud-wave { position: absolute; top: 2vh; right: 2vw; font-size: clamp(18px, 2.5vh, 32px); color: #fff; text-shadow: 0 0 6px #000; text-align: right; }
      .hud-rest { position: absolute; top: 25vh; left: 50%; transform: translateX(-50%); font-size: clamp(32px, 5vh, 48px); color: #ffdd44; text-shadow: 0 0 10px #000; }
      .hud-minimap { position: absolute; bottom: 2vh; right: 2vw; width: 140px; height: 140px; border-radius: 50%; background: rgba(0,20,40,0.6); border: 2px solid rgba(100,200,255,0.4); overflow: hidden; }
      .hud-name { position: absolute; top: 2vh; left: 2vw; color: #fff; font-size: 16px; text-shadow: 0 0 4px #000; }
      .hud-combo { position: absolute; top: 33vh; left: 50%; transform: translateX(-50%); font-size: clamp(48px, 8vh, 96px); font-weight: 900; color: #ffdd00; text-shadow: 0 0 12px #000; pointer-events: none; }
      .hud-reticle { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 24px; height: 24px; pointer-events: none; }
      .hud-reticle::before, .hud-reticle::after { content: ''; position: absolute; background: rgba(255,255,255,0.85); }
      .hud-reticle::before { top: 0; left: 50%; transform: translateX(-50%); width: 2px; height: 100%; }
      .hud-reticle::after { top: 50%; left: 0; transform: translateY(-50%); width: 100%; height: 2px; }
      .hud-reticle .dot { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 4px; height: 4px; background: rgba(255,60,60,0.9); border-radius: 50%; }
      .hud-hitmarker { position: absolute; top: 50%; left: 50%; width: 28px; height: 28px; pointer-events: none; opacity: 0; transform: translate(-50%, -50%) rotate(45deg); }
      .hud-hitmarker.flash { animation: hitmarkerFlash 220ms ease-out; }
      .hud-hitmarker.flash.head { animation-name: hitmarkerHead; }
      .hud-hitmarker span { position: absolute; background: rgba(255,255,255,0.95); }
      .hud-hitmarker span:nth-child(1) { top: 0; left: 50%; transform: translateX(-50%); width: 2px; height: 100%; }
      .hud-hitmarker span:nth-child(2) { top: 50%; left: 0; transform: translateY(-50%); width: 100%; height: 2px; }
      .hud-hitmarker.head span { background: rgba(255,221,0,0.95); }
      @keyframes hitmarkerFlash { 0% { opacity: 1; transform: translate(-50%, -50%) rotate(45deg) scale(0.7); } 100% { opacity: 0; transform: translate(-50%, -50%) rotate(45deg) scale(1.2); } }
      @keyframes hitmarkerHead { 0% { opacity: 1; transform: translate(-50%, -50%) rotate(45deg) scale(0.9); } 100% { opacity: 0; transform: translate(-50%, -50%) rotate(45deg) scale(1.6); } }
      .hud-vignette { position: absolute; inset: 0; background: radial-gradient(circle, transparent 60%, rgba(255,0,0,0.4) 100%); opacity: 0; pointer-events: none; transition: opacity 0.15s; }
      .hud-direction { position: absolute; top: 50%; left: 50%; width: 0; height: 0; pointer-events: none; opacity: 0; transition: opacity 0.1s; }
      .hud-direction::before { content: ''; position: absolute; left: -24px; top: -12px; width: 0; height: 0; border-left: 24px solid rgba(255,60,60,0.9); border-top: 12px solid transparent; border-bottom: 12px solid transparent; }
    `;
    this.layer.appendChild(css);

    // Hearts
    const hearts = document.createElement('div');
    hearts.className = 'hud-hearts';
    hearts.style.cssText = 'position:absolute;top:2vh;left:2vw;';
    for (let i = 0; i < PLAYER_MAX_HEARTS; i++) {
      const h = document.createElement('span');
      h.className = 'hud-heart';
      h.textContent = '❤️';
      hearts.appendChild(h);
    }
    this.layer.appendChild(hearts);
    this.elements.hearts = Array.from(hearts.children);

    // Name
    const name = document.createElement('div');
    name.className = 'hud-name';
    this.layer.appendChild(name);
    this.elements.name = name;

    // Score
    const score = document.createElement('div');
    score.className = 'hud-score';
    score.textContent = '0';
    this.layer.appendChild(score);
    this.elements.score = score;

    // Wave
    const wave = document.createElement('div');
    wave.className = 'hud-wave';
    this.layer.appendChild(wave);
    this.elements.wave = wave;

    // Rest countdown
    const rest = document.createElement('div');
    rest.className = 'hud-rest';
    rest.style.display = 'none';
    this.layer.appendChild(rest);
    this.elements.rest = rest;

    // Minimap
    const minimap = document.createElement('div');
    minimap.className = 'hud-minimap';
    this.layer.appendChild(minimap);
    this.elements.minimap = minimap;
    this.elements.minimapCanvas = document.createElement('canvas');
    this.elements.minimapCanvas.width = 140;
    this.elements.minimapCanvas.height = 140;
    minimap.appendChild(this.elements.minimapCanvas);
    this.elements.minimapCtx = this.elements.minimapCanvas.getContext('2d');

    // Combo
    const combo = document.createElement('div');
    combo.className = 'hud-combo';
    combo.style.display = 'none';
    this.layer.appendChild(combo);
    this.elements.combo = combo;

    // Reticle
    const reticle = document.createElement('div');
    reticle.className = 'hud-reticle';
    const dot = document.createElement('div');
    dot.className = 'dot';
    reticle.appendChild(dot);
    this.layer.appendChild(reticle);
    this.elements.reticle = reticle;

    // Hitmarker (X-flash on hit)
    const hitmarker = document.createElement('div');
    hitmarker.className = 'hud-hitmarker';
    hitmarker.appendChild(document.createElement('span'));
    hitmarker.appendChild(document.createElement('span'));
    this.layer.appendChild(hitmarker);
    this.elements.hitmarker = hitmarker;

    // Vignette
    const vignette = document.createElement('div');
    vignette.className = 'hud-vignette';
    this.layer.appendChild(vignette);
    this.elements.vignette = vignette;

    // Direction indicator
    const direction = document.createElement('div');
    direction.className = 'hud-direction';
    this.layer.appendChild(direction);
    this.elements.direction = direction;
    this.damageDirTimer = 0;
  }

  update(state) {
    const { player, waveSystem, scoring, enemies, vignette, dt = 0.016 } = state;

    // Vignette fade
    this.elements.vignette.style.opacity = vignette ? String(Math.min(1, vignette)) : '0';

    // Hearts
    for (let i = 0; i < PLAYER_MAX_HEARTS; i++) {
      this.elements.hearts[i].classList.toggle('lost', i >= player.hearts);
    }

    // Name
    const name = player.name || '';
    this.elements.name.textContent = name;
    this.elements.name.style.display = name ? 'block' : 'none';

    // Score
    const scoreStr = String(scoring.score);
    if (this.elements.score.textContent !== scoreStr) {
      this.elements.score.textContent = scoreStr;
      this.elements.score.classList.remove('bump');
      void this.elements.score.offsetWidth;
      this.elements.score.classList.add('bump');
    }

    // Wave
    const wave = waveSystem.getCurrentWave();
    const remaining = waveSystem.getEnemiesRemaining();
    this.elements.wave.textContent = '';
    const waveTop = document.createElement('div');
    waveTop.textContent = `Wave ${wave}`;
    const waveSub = document.createElement('div');
    waveSub.textContent = `${remaining} left`;
    waveSub.style.fontSize = '0.7em';
    this.elements.wave.appendChild(waveTop);
    this.elements.wave.appendChild(waveSub);

    // Rest
    const restSec = waveSystem.getRestSeconds();
    if (restSec > 0) {
      this.elements.rest.style.display = 'block';
      this.elements.rest.textContent = `Wave ${wave + 1} in ${Math.ceil(restSec)}`;
    } else {
      this.elements.rest.style.display = 'none';
    }

    // Combo
    if (scoring.comboTier) {
      this.elements.combo.style.display = 'block';
      this.elements.combo.textContent = scoring.comboTier + '!';
    } else {
      this.elements.combo.style.display = 'none';
    }

    // Damage direction
    if (player.lastDamageDir) {
      this.damageDirTimer = 0.6;
      const angle = Math.atan2(player.lastDamageDir.x, player.lastDamageDir.z) - player.yaw;
      const deg = -angle * (180 / Math.PI);
      this.elements.direction.style.transform = `translate(-50%, -50%) rotate(${deg}deg) translateX(60px)`;
      this.elements.direction.style.opacity = '1';
      player.lastDamageDir = null; // consume
    }
    if (this.damageDirTimer > 0) {
      this.damageDirTimer -= dt;
      if (this.damageDirTimer <= 0) {
        this.elements.direction.style.opacity = '0';
      }
    }

    // Minimap
    this.drawMinimap(player, enemies);
  }

  drawMinimap(player, enemies) {
    const ctx = this.elements.minimapCtx;
    const w = 140, h = 140, cx = w / 2, cy = h / 2;
    const scale = w / (40 * 2); // arena radius 20 -> fits in circle
    ctx.clearRect(0, 0, w, h);

    // Arena circle
    ctx.strokeStyle = 'rgba(100,200,255,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, w / 2 - 2, 0, Math.PI * 2);
    ctx.stroke();

    // Player (center, arrow up = forward)
    ctx.fillStyle = '#44aaff';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Enemies relative to player, rotated so player forward is up
    const sin = Math.sin(player.yaw);
    const cos = Math.cos(player.yaw);
    for (const e of enemies) {
      if (!e.isAlive) continue;
      const dx = e.mesh.position.x - player.mesh.position.x;
      const dz = e.mesh.position.z - player.mesh.position.z;
      // Rotate by -yaw so forward is up
      const rx = dx * cos - dz * sin;
      const rz = dx * sin + dz * cos;
      const ex = cx + rx * scale;
      const ey = cy - rz * scale;
      if (Math.hypot(ex - cx, ey - cy) < w / 2 - 4) {
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        ctx.arc(ex, ey, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  showVignette(active) {
    this.elements.vignette.style.opacity = active ? '1' : '0';
  }

  flashHitmarker(isHead) {
    const el = this.elements.hitmarker;
    el.classList.remove('flash', 'head');
    // Force reflow so the animation restarts even on rapid hits.
    void el.offsetWidth;
    el.classList.add('flash');
    if (isHead) el.classList.add('head');
  }

  hideAll() {
    this.layer.style.display = 'none';
  }

  showAll() {
    this.layer.style.display = 'block';
  }
}
