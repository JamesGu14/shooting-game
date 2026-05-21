import type { Mesh, Scene } from '@babylonjs/core'
import { Color3, MeshBuilder, StandardMaterial, Vector3 } from '@babylonjs/core'

type ThemeColors = {
  ground: Color3
  wall: Color3
  pillar: Color3
  cover: Color3
  crate: Color3
}

const chapterThemes: Record<number, ThemeColors> = {
  1: {
    ground: new Color3(0.12, 0.14, 0.2),
    wall: new Color3(0.2, 0.22, 0.3),
    pillar: new Color3(0.35, 0.35, 0.38),
    cover: new Color3(0.22, 0.25, 0.35),
    crate: new Color3(0.3, 0.32, 0.22)
  },
  2: {
    ground: new Color3(0.18, 0.12, 0.1),
    wall: new Color3(0.25, 0.2, 0.18),
    pillar: new Color3(0.5, 0.3, 0.15),
    cover: new Color3(0.28, 0.2, 0.15),
    crate: new Color3(0.4, 0.35, 0.15)
  },
  3: {
    ground: new Color3(0.15, 0.1, 0.2),
    wall: new Color3(0.22, 0.15, 0.3),
    pillar: new Color3(0.45, 0.15, 0.2),
    cover: new Color3(0.3, 0.15, 0.25),
    crate: new Color3(0.35, 0.15, 0.3)
  }
}

export type ObstacleData = { x: number; z: number; width: number; depth: number }

type ArenaResult = { ground: Mesh; walls: Mesh[]; obstacles: Mesh[]; obstacleData: ObstacleData[]; arenaSize: number }

export function buildArena(scene: Scene, chapter = 1): ArenaResult {
  const arenaSize = 28
  const half = arenaSize / 2
  const theme = chapterThemes[chapter] ?? chapterThemes[1]

  const groundMat = new StandardMaterial('ground-mat', scene)
  groundMat.diffuseColor = theme.ground

  const ground = MeshBuilder.CreateGround('ground', { width: arenaSize, height: arenaSize }, scene)
  ground.material = groundMat
  ground.checkCollisions = true

  const wallMat = new StandardMaterial('wall-mat', scene)
  wallMat.diffuseColor = theme.wall

  const wallDefs = [
    { name: 'north-wall', pos: new Vector3(0, 2, half), w: arenaSize, d: 0.6 },
    { name: 'south-wall', pos: new Vector3(0, 2, -half), w: arenaSize, d: 0.6 },
    { name: 'west-wall', pos: new Vector3(-half, 2, 0), w: 0.6, d: arenaSize },
    { name: 'east-wall', pos: new Vector3(half, 2, 0), w: 0.6, d: arenaSize }
  ]

  const walls = wallDefs.map(({ name, pos, w, d }) => {
    const wall = MeshBuilder.CreateBox(name, { width: w, height: 4, depth: d }, scene)
    wall.position = pos
    wall.material = wallMat
    wall.checkCollisions = true
    return wall
  })

  const obstacles: Mesh[] = []

  const pillarMat = new StandardMaterial('pillar-mat', scene)
  pillarMat.diffuseColor = theme.pillar

  const pillarPositions = [
    new Vector3(-5, 1.5, -5),
    new Vector3(5, 1.5, -5),
    new Vector3(-5, 1.5, 5),
    new Vector3(5, 1.5, 5)
  ]

  pillarPositions.forEach((pos, i) => {
    const pillar = MeshBuilder.CreateCylinder(`pillar-${i}`, { height: 3, diameter: 0.8 }, scene)
    pillar.position = pos
    pillar.material = pillarMat
    pillar.checkCollisions = true
    obstacles.push(pillar)
  })

  const coverMat = new StandardMaterial('cover-mat', scene)
  coverMat.diffuseColor = theme.cover

  const coverDefs = [
    { pos: new Vector3(-2, 0.5, 2), w: 2, d: 0.3 },
    { pos: new Vector3(3, 0.5, -1), w: 0.3, d: 2 },
    { pos: new Vector3(-6, 0.5, 0), w: 1.8, d: 0.3 }
  ]

  coverDefs.forEach(({ pos, w, d }, i) => {
    const cover = MeshBuilder.CreateBox(`cover-${i}`, { width: w, height: 1, depth: d }, scene)
    cover.position = pos
    cover.material = coverMat
    cover.checkCollisions = true
    obstacles.push(cover)
  })

  const crateMat = new StandardMaterial('crate-mat', scene)
  crateMat.diffuseColor = theme.crate

  const cratePositions = [
    new Vector3(-9, 0.5, -9),
    new Vector3(9, 0.5, 9),
    new Vector3(8, 0.5, -8)
  ]

  cratePositions.forEach((pos, i) => {
    const crate = MeshBuilder.CreateBox(`crate-${i}`, { width: 1, height: 1, depth: 1 }, scene)
    crate.position = pos
    crate.material = crateMat
    crate.checkCollisions = true
    obstacles.push(crate)
  })

  const obstacleData: ObstacleData[] = []

  pillarPositions.forEach(pos => {
    obstacleData.push({ x: pos.x, z: pos.z, width: 0.8, depth: 0.8 })
  })

  coverDefs.forEach(({ pos, w, d }) => {
    obstacleData.push({ x: pos.x, z: pos.z, width: w, depth: d })
  })

  cratePositions.forEach(pos => {
    obstacleData.push({ x: pos.x, z: pos.z, width: 1, depth: 1 })
  })

  return { ground, walls, obstacles, obstacleData, arenaSize }
}
