import * as THREE from 'three';
import {
  ENEMY_HP,
  ENEMY_BASE_SPEED,
  ENEMY_COLLIDER_RADIUS,
  ENEMY_ATTACK_RANGE,
  ENEMY_ATTACK_INTERVAL,
  ENEMY_ATTACK_TELEGRAPH_MS,
  ENEMY_FIRST_SIGHT_REACTION_MS,
  ENEMY_MAX_CONCURRENT_ATTACKERS,
  ENEMY_SEPARATION_RADIUS,
  ENEMY_AVOID_RAYCAST_AHEAD,
  ENEMY_DAMAGED_FLASH_MS,
  ENEMY_DEATH_DESPAWN_MS,
} from '../config/constants.js';

const STATE = { SPAWN: 0, APPROACH: 1, ATTACK: 2, DAMAGED: 3, DEATH: 4 };

export class Enemy {
  constructor(scene, spawnPos, waveConfig) {
    this.scene = scene;
    this.hp = ENEMY_HP;
    this.maxHp = ENEMY_HP;
    this.isAlive = true;
    this.state = STATE.APPROACH;
    this.speed = ENEMY_BASE_SPEED * (waveConfig?.speedMultiplier || 1);
    this.attackTimer = 0;
    this.telegraphTimer = 0;
    this.reactionTimer = ENEMY_FIRST_SIGHT_REACTION_MS;
    this.damagedTimer = 0;
    this.despawnTimer = 0;
    this.disposed = false;
    this._tmpVec = new THREE.Vector3();
    this._tmpDiff = new THREE.Vector3();
    this._tmpAhead = new THREE.Vector3();
    this._tmpCenter = new THREE.Vector3();

    this.mesh = new THREE.Group();
    this.mesh.position.set(spawnPos.x, 0, spawnPos.z);
    this.mesh.rotation.y = spawnPos.angle || 0;
    this.scene.add(this.mesh);

    this.flashMat = new THREE.MeshStandardMaterial({ color: 0xcc3333, roughness: 0.6, metalness: 0.4 });
    this.baseColor = 0xcc3333;

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.35), this.flashMat);
    torso.position.y = 1.05;
    torso.name = 'body';
    this.mesh.add(torso);

    // Chest plate
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.1), this.flashMat);
    chest.position.set(0, 1.15, 0.18);
    this.mesh.add(chest);

    // Head
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.3), this.flashMat);
    headMesh.position.y = 1.6;
    headMesh.name = 'head';
    this.mesh.add(headMesh);

    // Eyes (glowing visor)
    this.visorMat = new THREE.MeshBasicMaterial({ color: 0x00ffcc });
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.06, 0.05),
      this.visorMat
    );
    visor.position.set(0, 1.6, 0.16);
    this.mesh.add(visor);

    // Head marker for aim assist
    this.head = new THREE.Object3D();
    this.head.position.set(0, 1.6, 0);
    this.mesh.add(this.head);

    // Shoulders
    const shoulderL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), this.flashMat);
    shoulderL.position.set(-0.34, 1.35, 0);
    this.mesh.add(shoulderL);
    const shoulderR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), this.flashMat);
    shoulderR.position.set(0.34, 1.35, 0);
    this.mesh.add(shoulderR);

    // Arms
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), this.flashMat);
    armL.position.set(-0.34, 1.0, 0);
    this.mesh.add(armL);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), this.flashMat);
    armR.position.set(0.34, 1.0, 0);
    this.mesh.add(armR);

    // Weapon (right arm)
    this.weaponMat = new THREE.MeshStandardMaterial({ color: 0x556677 });
    const weapon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.4), this.weaponMat);
    weapon.position.set(0.34, 0.85, 0.25);
    this.mesh.add(weapon);

    // Hips
    const hips = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.25), this.flashMat);
    hips.position.y = 0.65;
    this.mesh.add(hips);

    // Legs
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), this.flashMat);
    legL.position.set(-0.13, 0.35, 0);
    this.mesh.add(legL);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), this.flashMat);
    legR.position.set(0.13, 0.35, 0);
    this.mesh.add(legR);

    // Antenna
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2), this.flashMat);
    antenna.position.set(0.1, 1.85, -0.05);
    this.mesh.add(antenna);
  }

  update(dt, player, allEnemies, arena) {
    if (this.state === STATE.DEATH) {
      this.despawnTimer -= dt * 1000;
      if (this.despawnTimer <= 0) {
        this.removeFromScene();
      }
      return;
    }

    if (!player.isAlive) return;

    const pos = this.mesh.position;
    const playerPos = player.mesh.position;
    const dist = pos.distanceTo(playerPos);

    // Damaged flash recovery
    if (this.damagedTimer > 0) {
      this.damagedTimer -= dt * 1000;
      if (this.damagedTimer <= 0) {
        this.flashMat.color.setHex(this.baseColor);
      }
    }

    // Reaction delay on first sight
    if (this.reactionTimer > 0) {
      this.reactionTimer -= dt * 1000;
    }

    // State machine
    if (this.state === STATE.APPROACH) {
      if (dist <= ENEMY_ATTACK_RANGE && this.reactionTimer <= 0) {
        this.state = STATE.ATTACK;
        this.attackTimer = ENEMY_ATTACK_INTERVAL;
        this.telegraphTimer = ENEMY_ATTACK_TELEGRAPH_MS;
      } else {
        this.moveTowardPlayer(dt, playerPos, allEnemies, arena);
      }
    } else if (this.state === STATE.ATTACK) {
      if (dist > ENEMY_ATTACK_RANGE + 0.5) {
        this.state = STATE.APPROACH;
        this.telegraphTimer = 0;
        this.flashMat.emissive.setRGB(0, 0, 0);
        return;
      }
      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.attackTimer = ENEMY_ATTACK_INTERVAL;
        this.telegraphTimer = ENEMY_ATTACK_TELEGRAPH_MS;
      }
      // Telegraph → damage
      if (this.telegraphTimer > 0) {
        this.telegraphTimer -= dt * 1000;
        const t = 1 - Math.max(0, this.telegraphTimer) / ENEMY_ATTACK_TELEGRAPH_MS;
        this.flashMat.emissive.setRGB(t * 0.5, 0, 0);
        if (this.telegraphTimer <= 0) {
          this.flashMat.emissive.setRGB(0, 0, 0);
          if (dist <= ENEMY_ATTACK_RANGE && arena.hasLineOfSight(this.mesh.position, playerPos)) {
            this._tmpVec.subVectors(playerPos, this.mesh.position).normalize();
            player.takeDamage(this._tmpVec);
          }
        }
      }
      // Face player
      this.mesh.lookAt(playerPos.x, this.mesh.position.y, playerPos.z);
    }

    // Bobbing while moving
    if (this.state === STATE.APPROACH) {
      this.bobTime = (this.bobTime || 0) + dt * 8;
      this.mesh.position.y = Math.sin(this.bobTime) * 0.05;
    } else {
      this.mesh.position.y = 0;
    }
  }

  moveTowardPlayer(dt, targetPos, allEnemies, arena) {
    const pos = this.mesh.position;
    const desired = this._tmpVec.set(targetPos.x - pos.x, 0, targetPos.z - pos.z);
    if (desired.lengthSq() > 0) desired.normalize();

    // Steer toward center if heading out of bounds
    const aheadX = pos.x + desired.x * ENEMY_AVOID_RAYCAST_AHEAD;
    const aheadZ = pos.z + desired.z * ENEMY_AVOID_RAYCAST_AHEAD;
    if (!arena.isInsideArena(aheadX, aheadZ)) {
      const toCenter = this._tmpCenter.set(-pos.x, 0, -pos.z);
      if (toCenter.lengthSq() > 0) toCenter.normalize();
      desired.lerp(toCenter, 0.5);
      if (desired.lengthSq() > 0) desired.normalize();
    }

    // Separation from other enemies
    for (const other of allEnemies) {
      if (other === this || !other.isAlive) continue;
      const dx = pos.x - other.mesh.position.x;
      const dz = pos.z - other.mesh.position.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < ENEMY_SEPARATION_RADIUS * ENEMY_SEPARATION_RADIUS && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = (ENEMY_SEPARATION_RADIUS - d) / ENEMY_SEPARATION_RADIUS;
        desired.x += (dx / d) * push;
        desired.z += (dz / d) * push;
      }
    }
    if (desired.lengthSq() > 0) desired.normalize();

    const vx = desired.x * this.speed;
    const vz = desired.z * this.speed;
    const nextX = pos.x + vx * dt;
    const nextZ = pos.z + vz * dt;

    // Cover collision: don't walk into solid props
    if (!arena.intersectsCover(nextX, nextZ, ENEMY_COLLIDER_RADIUS)) {
      pos.x = nextX;
      pos.z = nextZ;
    } else if (!arena.intersectsCover(nextX, pos.z, ENEMY_COLLIDER_RADIUS)) {
      pos.x = nextX;
    } else if (!arena.intersectsCover(pos.x, nextZ, ENEMY_COLLIDER_RADIUS)) {
      pos.z = nextZ;
    }
    arena.clampToArena(pos, ENEMY_COLLIDER_RADIUS);

    if (vx * vx + vz * vz > 0.01) {
      this.mesh.lookAt(pos.x + vx, this.mesh.position.y, pos.z + vz);
    }
  }

  takeDamage(amount, hitDir) {
    if (!this.isAlive) return;
    this.hp -= amount;
    this.damagedTimer = ENEMY_DAMAGED_FLASH_MS;
    this.flashMat.color.setHex(0xffffff);
    if (this.hp <= 0) {
      this.hp = 0;
      this.die(hitDir);
    }
  }

  die(hitDir) {
    this.isAlive = false;
    this.state = STATE.DEATH;
    this.despawnTimer = ENEMY_DEATH_DESPAWN_MS;
    this.flashMat.emissive.setRGB(0, 0, 0);
    this.onDisassemble?.(this.mesh.position.clone(), hitDir || new THREE.Vector3(0, 1, 0));
    // Hide original mesh immediately; disassembly handles visuals
    this.mesh.visible = false;
  }

  removeFromScene() {
    if (this.disposed) return;
    this.disposed = true;
    this.scene.remove(this.mesh);
    this.mesh.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      const m = obj.material;
      if (Array.isArray(m)) {
        for (const mm of m) mm.dispose?.();
      } else if (m && typeof m.dispose === 'function') {
        m.dispose();
      }
    });
  }

  getHeadPosition(out) {
    const p = out || new THREE.Vector3();
    this.head.getWorldPosition(p);
    return p;
  }
}
