export function createOverlay(root: HTMLElement) {
  root.insertAdjacentHTML(
    'beforeend',
    `
      <div id="overlay" style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);">
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px;max-width:420px;text-align:center;">
          <div id="overlay-title" style="font-size:22px;font-weight:700;color:#eaf3ff;font-family:system-ui,sans-serif;">机甲小英雄</div>
          <div id="overlay-story" style="display:none;font-size:16px;color:#b0c4de;font-family:system-ui,sans-serif;line-height:1.5;"></div>
          <button id="start-button" style="pointer-events:auto;border:none;border-radius:999px;padding:14px 24px;background:#2b8cff;color:white;font-size:18px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35);">
            开始游戏
          </button>
        </div>
      </div>
    `
  )

  const overlay = document.getElementById('overlay')
  const title = document.getElementById('overlay-title')
  const storyEl = document.getElementById('overlay-story')
  const primaryButton = document.getElementById('start-button') as HTMLButtonElement | null

  function showBaseOverlay(nextTitle: string, buttonLabel: string) {
    if (storyEl) storyEl.style.display = 'none'
    if (overlay) overlay.style.display = 'flex'
    if (title) title.textContent = nextTitle
    if (primaryButton) primaryButton.textContent = buttonLabel
  }

  return {
    onPrimaryAction(handler: () => void) {
      if (!primaryButton) return
      primaryButton.onclick = handler
    },
    showStart() {
      showBaseOverlay('机甲小英雄', '开始游戏')
    },
    showResume() {
      showBaseOverlay('已暂停', '点击继续游戏')
    },
    showLevelComplete(message: string) {
      showBaseOverlay(message, '进入下一关')
    },
    showGameOver() {
      showBaseOverlay('机体损毁，本关重来', '重新部署')
    },
    showEnding() {
      showBaseOverlay('全部敌机已清除，任务完成！', '返回开场')
    },
    showChapterTransition(chapter: number, weapon?: string) {
      showBaseOverlay(
        weapon ? `第 ${chapter} 章开始！已解锁 ${weapon}` : `第 ${chapter} 章开始！`,
        '进入战斗'
      )
    },
    showStory(storyTitle: string, description: string, onStart?: () => void) {
      if (storyEl) {
        storyEl.textContent = description
        storyEl.style.display = 'block'
      }
      if (overlay) overlay.style.display = 'flex'
      if (title) title.textContent = storyTitle
      if (primaryButton) {
        primaryButton.textContent = '开始战斗'

        if (onStart) {
          primaryButton.onclick = onStart
        }
      }
    },
    hide() {
      if (overlay) overlay.style.display = 'none'
      if (storyEl) storyEl.style.display = 'none'
    }
  }
}
