export type MiniMapHandle = {
  update(
    playerX: number,
    playerZ: number,
    playerRotationY: number,
    enemies: Array<{ x: number; z: number; alive: boolean }>,
    obstacles: Array<{ x: number; z: number; width: number; depth: number }>
  ): void
  dispose(): void
}

export function createMiniMap(root: HTMLElement, arenaSize: number): MiniMapHandle {
  const size = 140
  const margin = 8
  const mapSize = size - margin * 2
  const half = arenaSize / 2
  const scale = mapSize / arenaSize
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  canvas.style.cssText = `position:fixed;top:60px;left:16px;width:${size}px;height:${size}px;background:rgba(0,10,20,.7);border:1px solid rgba(100,160,220,0.4);border-radius:4px;pointer-events:none;z-index:10;`
  root.appendChild(canvas)

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('MiniMap canvas 2D context is not available')
  }

  const ctx = context

  function toCanvas(world: number) {
    return margin + (world + half) * scale
  }

  function drawPlayerTriangle(x: number, z: number, rotationY: number) {
    ctx.save()
    ctx.translate(toCanvas(x), toCanvas(z))
    ctx.rotate(-rotationY)
    ctx.fillStyle = '#44aaff'
    ctx.beginPath()
    ctx.moveTo(0, -6)
    ctx.lineTo(-4, 4)
    ctx.lineTo(4, 4)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  return {
    update(playerX, playerZ, playerRotationY, enemies, obstacles) {
      ctx.clearRect(0, 0, size, size)

      ctx.fillStyle = 'rgba(0, 10, 20, 0.7)'
      ctx.fillRect(0, 0, size, size)

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'
      ctx.lineWidth = 1
      ctx.strokeRect(margin, margin, mapSize, mapSize)

      ctx.fillStyle = 'rgba(120, 130, 145, 0.9)'
      for (const obs of obstacles) {
        const ox = toCanvas(obs.x - obs.width / 2)
        const oz = toCanvas(obs.z - obs.depth / 2)
        ctx.fillRect(ox, oz, obs.width * scale, obs.depth * scale)
      }

      ctx.fillStyle = '#ff4444'
      for (const e of enemies) {
        if (!e.alive) continue
        ctx.beginPath()
        ctx.arc(toCanvas(e.x), toCanvas(e.z), 3, 0, Math.PI * 2)
        ctx.fill()
      }

      drawPlayerTriangle(playerX, playerZ, playerRotationY)
    },

    dispose() {
      canvas.remove()
    }
  }
}
