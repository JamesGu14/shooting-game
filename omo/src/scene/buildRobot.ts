import { type Scene, MeshBuilder, StandardMaterial, TransformNode, Vector3, Color3 } from '@babylonjs/core'

export type RobotType = 'patrol' | 'assault' | 'sniper' | 'shield'

export function buildRobot(scene: Scene, type: RobotType = 'patrol'): TransformNode {
  const root = new TransformNode('robot-root', scene)

  const bodyW = type === 'assault' ? 1.0 : type === 'sniper' ? 0.5 : type === 'shield' ? 0.9 : 0.7
  const bodyH = type === 'sniper' ? 1.05 : 0.85
  const bodyD = type === 'shield' ? 0.55 : 0.45

  // Torso
  const torso = MeshBuilder.CreateBox('robot-body', { width: bodyW, height: bodyH, depth: bodyD }, scene)
  torso.parent = root
  torso.position.y = 0.65

  // Chest plate (front detail)
  const chestPlate = MeshBuilder.CreateBox('robot-chest', {
    width: bodyW * 0.7, height: bodyH * 0.5, depth: 0.04
  }, scene)
  chestPlate.parent = torso
  chestPlate.position.z = bodyD / 2 + 0.01
  chestPlate.position.y = 0.08

  // Core light (center of chest)
  const core = MeshBuilder.CreateSphere('robot-core', { diameter: 0.1, segments: 6 }, scene)
  core.parent = chestPlate
  core.position.z = 0.03

  // Head
  const headW = type === 'sniper' ? 0.32 : 0.38
  const headH = type === 'sniper' ? 0.28 : 0.32
  const head = MeshBuilder.CreateBox('robot-head', { width: headW, height: headH, depth: headW * 0.85 }, scene)
  head.parent = root
  head.position.y = 0.65 + bodyH / 2 + headH / 2 + 0.03

  // Visor (eye strip)
  const visorW = headW * 0.85
  const visor = MeshBuilder.CreateBox('robot-visor', { width: visorW, height: 0.05, depth: 0.04 }, scene)
  visor.parent = head
  visor.position.z = headW * 0.42
  visor.position.y = -0.02

  // Antenna
  const antenna = MeshBuilder.CreateCylinder('robot-antenna', { height: 0.15, diameterTop: 0.02, diameterBottom: 0.03 }, scene)
  antenna.parent = head
  antenna.position.y = headH / 2 + 0.07
  antenna.position.x = headW * 0.15

  // Neck
  const neck = MeshBuilder.CreateCylinder('robot-neck', { height: 0.06, diameter: 0.12 }, scene)
  neck.parent = root
  neck.position.y = 0.65 + bodyH / 2

  // Shoulder pads
  const shoulderW = 0.22
  const shoulderH = 0.12
  const shoulderD = 0.2
  const armOffsetX = bodyW / 2 + 0.06

  const shoulderL = MeshBuilder.CreateBox('robot-shoulder-l', { width: shoulderW, height: shoulderH, depth: shoulderD }, scene)
  shoulderL.parent = root
  shoulderL.position.set(-armOffsetX, 0.65 + bodyH / 2 - 0.04, 0)

  const shoulderR = MeshBuilder.CreateBox('robot-shoulder-r', { width: shoulderW, height: shoulderH, depth: shoulderD }, scene)
  shoulderR.parent = root
  shoulderR.position.set(armOffsetX, 0.65 + bodyH / 2 - 0.04, 0)

  // Upper arms
  const armW = type === 'assault' ? 0.16 : 0.1
  const armH = 0.3
  const armD = 0.12

  const armUL = MeshBuilder.CreateBox('robot-arm-l', { width: armW, height: armH, depth: armD }, scene)
  armUL.parent = root
  armUL.position.set(-armOffsetX, 0.65 + bodyH / 2 - 0.22, 0)

  const armUR = MeshBuilder.CreateBox('robot-arm-r', { width: armW, height: armH, depth: armD }, scene)
  armUR.parent = root
  armUR.position.set(armOffsetX, 0.65 + bodyH / 2 - 0.22, 0)

  // Forearms
  const foreW = armW * 1.1
  const foreH = 0.25
  const foreD = armD * 1.1

  const foreL = MeshBuilder.CreateBox('robot-forearm-l', { width: foreW, height: foreH, depth: foreD }, scene)
  foreL.parent = root
  foreL.position.set(-armOffsetX - 0.02, 0.65 + bodyH / 2 - 0.48, 0.03)

  const foreR = MeshBuilder.CreateBox('robot-forearm-r', { width: foreW, height: foreH, depth: foreD }, scene)
  foreR.parent = root
  foreR.position.set(armOffsetX + 0.02, 0.65 + bodyH / 2 - 0.48, 0.03)

  // Type-specific weapon attachments
  if (type === 'assault') {
    const gunL = MeshBuilder.CreateBox('robot-mount-l', { width: 0.08, height: 0.12, depth: 0.35 }, scene)
    gunL.parent = foreL
    gunL.position.set(0, -0.08, 0.2)

    const gunR = MeshBuilder.CreateBox('robot-mount-r', { width: 0.08, height: 0.12, depth: 0.35 }, scene)
    gunR.parent = foreR
    gunR.position.set(0, -0.08, 0.2)

    // Ammo belt on torso
    const belt = MeshBuilder.CreateBox('robot-belt', { width: bodyW + 0.05, height: 0.08, depth: bodyD + 0.03 }, scene)
    belt.parent = torso
    belt.position.y = -0.25
  }

  if (type === 'sniper') {
    const barrel = MeshBuilder.CreateCylinder('robot-rifle', { height: 0.8, diameter: 0.04 }, scene)
    barrel.parent = foreR
    barrel.rotation.x = Math.PI / 2
    barrel.position.z = 0.5
    barrel.position.y = -0.04

    // Scope on head
    const scope = MeshBuilder.CreateCylinder('robot-scope', { height: 0.12, diameter: 0.06 }, scene)
    scope.parent = head
    scope.rotation.x = Math.PI / 2
    scope.position.z = headW * 0.42
    scope.position.y = headH / 2 - 0.04
  }

  if (type === 'shield') {
    const shield = MeshBuilder.CreateBox('robot-shield', { width: 0.8, height: 0.95, depth: 0.05 }, scene)
    shield.parent = root
    shield.position.set(0, 0.55, bodyD / 2 + 0.04)

    // Shield edge reinforcement
    const edgeTop = MeshBuilder.CreateBox('robot-shield-edge', { width: 0.84, height: 0.04, depth: 0.08 }, scene)
    edgeTop.parent = shield
    edgeTop.position.y = 0.45

    // Left hand holds shield
    foreL.position.z = 0.15
  }

  // Backpack (all types)
  const bpW = bodyW * 0.6
  const bpH = bodyH * 0.5
  const backpack = MeshBuilder.CreateBox('robot-backpack', { width: bpW, height: bpH, depth: 0.12 }, scene)
  backpack.parent = torso
  backpack.position.z = -(bodyD / 2 + 0.06)
  backpack.position.y = 0.1

  // Exhaust vents on backpack
  for (let i = -1; i <= 1; i += 2) {
    const vent = MeshBuilder.CreateCylinder('robot-vent', { height: 0.06, diameter: 0.04 }, scene)
    vent.parent = backpack
    vent.rotation.x = Math.PI / 2
    vent.position.z = -0.06
    vent.position.x = i * bpW * 0.25
    vent.position.y = -bpH * 0.2
  }

  // Hip
  const hipW = bodyW * 0.7
  const hip = MeshBuilder.CreateBox('robot-hip', { width: hipW, height: 0.1, depth: bodyD * 0.8 }, scene)
  hip.parent = root
  hip.position.y = 0.65 - bodyH / 2 - 0.02

  // Upper legs (thighs)
  const legOffsetX = hipW * 0.32
  const thighW = 0.14
  const thighH = 0.25

  const thighL = MeshBuilder.CreateBox('robot-leg-l', { width: thighW, height: thighH, depth: 0.16 }, scene)
  thighL.parent = root
  thighL.position.set(-legOffsetX, 0.65 - bodyH / 2 - 0.18, 0)

  const thighR = MeshBuilder.CreateBox('robot-leg-r', { width: thighW, height: thighH, depth: 0.16 }, scene)
  thighR.parent = root
  thighR.position.set(legOffsetX, 0.65 - bodyH / 2 - 0.18, 0)

  // Knee joints
  const kneeDiam = 0.08
  const kneeL = MeshBuilder.CreateSphere('robot-knee-l', { diameter: kneeDiam, segments: 6 }, scene)
  kneeL.parent = root
  kneeL.position.set(-legOffsetX, 0.65 - bodyH / 2 - 0.32, 0)

  const kneeR = MeshBuilder.CreateSphere('robot-knee-r', { diameter: kneeDiam, segments: 6 }, scene)
  kneeR.parent = root
  kneeR.position.set(legOffsetX, 0.65 - bodyH / 2 - 0.32, 0)

  // Lower legs (shins)
  const shinH = 0.25

  const shinL = MeshBuilder.CreateBox('robot-shin-l', { width: thighW * 0.9, height: shinH, depth: 0.14 }, scene)
  shinL.parent = root
  shinL.position.set(-legOffsetX, 0.65 - bodyH / 2 - 0.52, 0.01)

  const shinR = MeshBuilder.CreateBox('robot-shin-r', { width: thighW * 0.9, height: shinH, depth: 0.14 }, scene)
  shinR.parent = root
  shinR.position.set(legOffsetX, 0.65 - bodyH / 2 - 0.52, 0.01)

  // Feet
  const footW = 0.18
  const footD = 0.25

  const footL = MeshBuilder.CreateBox('robot-foot-l', { width: footW, height: 0.06, depth: footD }, scene)
  footL.parent = root
  footL.position.set(-legOffsetX, 0.03, 0.04)

  const footR = MeshBuilder.CreateBox('robot-foot-r', { width: footW, height: 0.06, depth: footD }, scene)
  footR.parent = root
  footR.position.set(legOffsetX, 0.03, 0.04)

  return root
}
