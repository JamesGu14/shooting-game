export function createHUD(root: HTMLElement) {
  root.insertAdjacentHTML(
    'beforeend',
    `
      <div id="hud" style="position:fixed;inset:0;pointer-events:none;color:#eaf3ff;font-family:system-ui,sans-serif;">
        <div style="position:absolute;top:18px;right:20px;font-size:14px;">
          第 <span id="hud-chapter">1</span> 章 · 关卡 <span id="hud-level">1</span> · 剩余敌人 <span id="hud-enemy-count">3</span>
        </div>
        <div style="position:absolute;bottom:20px;left:20px;font-size:16px;">HP <span id="hud-hp">100</span></div>
        <div style="position:absolute;bottom:20px;right:20px;font-size:16px;display:flex;align-items:center;gap:8px;">
          <span id="hud-weapon">激光步枪</span>
          <span id="hud-ammo" style="font-size:13px;color:#8cb4e0;"></span>
          <div id="hud-heat-bar" style="width:60px;height:6px;background:#1a2a3a;border-radius:3px;overflow:hidden;">
            <div id="hud-heat-fill" style="width:0%;height:100%;background:#2b8cff;transition:width 0.1s;"></div>
          </div>
        </div>
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:28px;">+</div>
      </div>
    `
  )

  const levelEl = document.getElementById('hud-level')
  const chapterEl = document.getElementById('hud-chapter')
  const enemyCountEl = document.getElementById('hud-enemy-count')
  const hpEl = document.getElementById('hud-hp')
  const weaponEl = document.getElementById('hud-weapon')
  const ammoEl = document.getElementById('hud-ammo')
  const heatFill = document.getElementById('hud-heat-fill')

  return {
    setLevel(level: number) {
      if (levelEl) levelEl.textContent = String(level)
    },
    setChapter(chapter: number) {
      if (chapterEl) chapterEl.textContent = String(chapter)
    },
    setEnemyCount(count: number) {
      if (enemyCountEl) enemyCountEl.textContent = String(count)
    },
    setHealth(health: number) {
      if (hpEl) hpEl.textContent = String(health)
    },
    setWeapon(label: string) {
      if (weaponEl) weaponEl.textContent = label
    },
    setAmmoText(text: string) {
      if (ammoEl) ammoEl.textContent = text
    },
    setHeatPercent(percent: number) {
      if (heatFill) heatFill.style.width = `${Math.min(100, Math.max(0, percent))}%`
      if (heatFill) {
        if (percent >= 90) {
          heatFill.style.background = '#e04040'
        } else if (percent >= 60) {
          heatFill.style.background = '#e0a030'
        } else {
          heatFill.style.background = '#2b8cff'
        }
      }
    }
  }
}
