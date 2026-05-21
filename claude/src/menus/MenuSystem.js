import { get, set, has } from '../storage/storage.js';

const SCREEN = { NAME_ENTRY: 0, MAIN: 1, PAUSE: 2, RESULT: 3, NONE: 4 };

export class MenuSystem {
  constructor(uiLayer) {
    this.uiLayer = uiLayer;
    this.screen = SCREEN.MAIN;
    this.onAction = null;
    this.playerName = get('playerName', '');
    this.highScore = get('highScore', 0);
    this.build();
    this.showScreen(this.playerName ? SCREEN.MAIN : SCREEN.NAME_ENTRY);
  }

  build() {
    this.uiLayer.innerHTML = '';
    const style = document.createElement('style');
    style.textContent = `
      .menu-overlay { position: absolute; inset: 0; background: rgba(0,10,20,0.85); display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff; }
      .menu-title { font-size: clamp(32px, 6vh, 64px); font-weight: 900; margin-bottom: 2vh; text-shadow: 0 0 12px #000; }
      .menu-subtitle { font-size: clamp(18px, 3vh, 28px); margin-bottom: 3vh; }
      .menu-btn { padding: 12px 36px; font-size: clamp(18px, 3vh, 24px); border: 2px solid #44aaff; background: rgba(0,40,80,0.6); color: #fff; cursor: pointer; border-radius: 8px; margin: 8px; transition: background 0.15s; }
      .menu-btn:hover { background: rgba(0,80,160,0.8); }
      .menu-input { padding: 10px 16px; font-size: 20px; border-radius: 6px; border: 2px solid #44aaff; background: rgba(0,0,0,0.5); color: #fff; text-align: center; margin-bottom: 16px; }
      .menu-highscore { font-size: 20px; color: #ffdd44; margin: 8px; }
      .menu-name { font-size: 18px; color: #aaddff; margin-bottom: 12px; }
      .menu-result { font-size: clamp(28px, 5vh, 48px); font-weight: 900; color: #ffdd44; margin-bottom: 12px; }
      .menu-record { color: #ff4444; font-size: 22px; font-weight: bold; }
      .hidden { display: none !important; }
    `;
    this.uiLayer.appendChild(style);

    // Name Entry
    const nameScreen = document.createElement('div');
    nameScreen.className = 'menu-overlay';
    nameScreen.id = 'screen-name';
    nameScreen.innerHTML = `
      <div class="menu-title">机器人大战</div>
      <div class="menu-subtitle">输入你的名字</div>
      <input type="text" class="menu-input" id="name-input" maxlength="12" placeholder="你的名字">
      <button class="menu-btn" id="name-confirm">开始</button>
    `;
    this.uiLayer.appendChild(nameScreen);

    // Main Menu
    const mainScreen = document.createElement('div');
    mainScreen.className = 'menu-overlay';
    mainScreen.id = 'screen-main';
    mainScreen.innerHTML = `
      <div class="menu-title">机器人大战</div>
      <div class="menu-name" id="main-name"></div>
      <div class="menu-highscore" id="main-highscore"></div>
      <button class="menu-btn" id="btn-start">开始战斗</button>
      <button class="menu-btn" id="btn-fullscreen" style="font-size:16px;padding:8px 24px;">全屏</button>
      <button class="menu-btn" id="btn-settings" style="font-size:16px;padding:8px 24px;">修改名字</button>
    `;
    this.uiLayer.appendChild(mainScreen);

    // Pause
    const pauseScreen = document.createElement('div');
    pauseScreen.className = 'menu-overlay';
    pauseScreen.id = 'screen-pause';
    pauseScreen.innerHTML = `
      <div class="menu-title">暂停</div>
      <button class="menu-btn" id="btn-resume">继续</button>
      <button class="menu-btn" id="btn-quit">退出到菜单</button>
    `;
    this.uiLayer.appendChild(pauseScreen);

    // Result
    const resultScreen = document.createElement('div');
    resultScreen.className = 'menu-overlay';
    resultScreen.id = 'screen-result';
    resultScreen.innerHTML = `
      <div class="menu-result" id="result-text"></div>
      <div class="menu-record" id="result-record"></div>
      <div class="menu-highscore" id="result-highscore"></div>
      <button class="menu-btn" id="btn-again">再来一次</button>
      <button class="menu-btn" id="btn-menu">主菜单</button>
    `;
    this.uiLayer.appendChild(resultScreen);

    // Bind events
    document.getElementById('name-confirm').addEventListener('click', () => this.confirmName());
    document.getElementById('btn-start').addEventListener('click', () => this.onAction?.('start'));
    document.getElementById('btn-fullscreen').addEventListener('click', () => {
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen().catch(() => { /* user cancelled or unavailable */ });
      } else if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    });
    document.getElementById('btn-settings').addEventListener('click', () => this.showScreen(SCREEN.NAME_ENTRY));
    document.getElementById('btn-resume').addEventListener('click', () => this.onAction?.('resume'));
    document.getElementById('btn-quit').addEventListener('click', () => this.onAction?.('quit'));
    document.getElementById('btn-again').addEventListener('click', () => this.onAction?.('again'));
    document.getElementById('btn-menu').addEventListener('click', () => this.onAction?.('menu'));

    document.getElementById('name-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.confirmName();
    });
  }

  confirmName() {
    const input = document.getElementById('name-input');
    // Strip HTML-significant characters as defense-in-depth even though
    // HUD uses textContent. Cap to 12 chars in case maxlength was bypassed.
    const name = input.value.replace(/[<>&"']/g, '').trim().slice(0, 12);
    if (!name) return;
    this.playerName = name;
    set('playerName', name);
    this.onAction?.('name-set');
    this.showScreen(SCREEN.MAIN);
  }

  showScreen(screen) {
    this.screen = screen;
    for (const el of this.uiLayer.querySelectorAll('.menu-overlay')) el.classList.add('hidden');
    if (screen === SCREEN.NAME_ENTRY) {
      document.getElementById('screen-name').classList.remove('hidden');
      document.getElementById('name-input').value = this.playerName;
      setTimeout(() => document.getElementById('name-input').focus(), 50);
    }
    if (screen === SCREEN.MAIN) {
      document.getElementById('screen-main').classList.remove('hidden');
      document.getElementById('main-name').textContent = this.playerName ? `玩家: ${this.playerName}` : '';
      this.highScore = get('highScore', 0);
      document.getElementById('main-highscore').textContent = `最高分: ${this.highScore}`;
    }
    if (screen === SCREEN.PAUSE) document.getElementById('screen-pause').classList.remove('hidden');
    if (screen === SCREEN.RESULT) document.getElementById('screen-result').classList.remove('hidden');
    if (screen === SCREEN.NONE) {
      // all hidden
    }
  }

  showResult(score, highScore, isVictory) {
    const name = this.playerName || '玩家';
    const text = isVictory
      ? `${name} 打通全部10波! 得 ${score} 分!`
      : `${name} 得 ${score} 分!`;
    document.getElementById('result-text').textContent = text;
    const recordEl = document.getElementById('result-record');
    if (score >= highScore && score > 0) {
      recordEl.textContent = 'New Record!';
      recordEl.style.display = 'block';
    } else {
      recordEl.style.display = 'none';
    }
    document.getElementById('result-highscore').textContent = `历史最高: ${highScore}`;
    this.showScreen(SCREEN.RESULT);
  }

  showPause() {
    this.showScreen(SCREEN.PAUSE);
  }

  hide() {
    this.showScreen(SCREEN.NONE);
  }

  get isInGame() {
    return this.screen === SCREEN.NONE;
  }
}
