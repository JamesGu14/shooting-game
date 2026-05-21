import * as THREE from 'three';
import {
  WEAPON_FIRE_RATE_HZ,
  WEAPON_MAX_RANGE,
  DAMAGE_BODY,
  DAMAGE_HEAD,
  AIM_ASSIST_CONE_HALF_ANGLE,
  AIM_ASSIST_RANGE,
  AIM_ASSIST_MAX_ADJUST,
  AIM_ASSIST_STRENGTH,
  AIM_ASSIST_ENABLED,
  ENEMY_HEAD_HITBOX_INFLATION,
} from '../config/constants.js';

export class CombatSystem {
  constructor(scene, arena) {
    this.scene = scene;
    this.arena = arena;
    this.fireCooldown = 0;
    this.aimAssistEnabled = AIM_ASSIST_ENABLED;
    this.enemies = [];

    // Reused scratch objects to avoid per-shot GC.
    this._raycaster = new THREE.Raycaster();
    this._screenCenter = new THREE.Vector2(0, 0);
    this._aimDir = new THREE.Vector3();
    this._dir = new THREE.Vector3();
    this._origin = new THREE.Vector3();
    this._hitDir = new THREE.Vector3();
    this._normal = new THREE.Vector3();
    this._headPos = new THREE.Vector3();
    this._toHead = new THREE.Vector3();
    this._axis = new THREE.Vector3();
    this._bestHeadPos = new THREE.Vector3();
  }

  setEnemies(enemies) {
    this.enemies = enemies;
  }

  update(dt, player, input) {
    if (this.fireCooldown > 0) {
      this.fireCooldown -= dt;
    }

    const wantsShoot = input.shooting || input.consumeShootPressed();
    if (wantsShoot && this.fireCooldown <= 0) {
      this.fireCooldown = 1 / WEAPON_FIRE_RATE_HZ;
      this.shoot(player);
    }
  }

  shoot(player) {
    // TPS aim model: hit detection runs from the camera through the screen
    // center (the reticle is the source of truth for where the bullet lands).
    // The visual trail/muzzle effects still originate from the gun's muzzle.
    this._raycaster.setFromCamera(this._screenCenter, player.camera);
    const cameraOrigin = this._raycaster.ray.origin;
    this._aimDir.copy(this._raycaster.ray.direction);
    this._dir.copy(this._aimDir);

    // Aim assist nudges the camera direction toward the nearest enemy head.
    if (this.aimAssistEnabled) {
      this.applyAimAssist(cameraOrigin, this._dir);
    }
    if (this._dir.lengthSq() === 0) this._dir.copy(this._aimDir);
    this._dir.normalize();

    // Visual emit point is the muzzle; trail direction is the actual shoot dir.
    player.getMuzzlePosition(this._origin);
    this.onShoot?.(this._origin, this._dir);

    // Build target set: enemies first, then cover/walls so bullets block.
    const targets = [];
    const enemyMeshes = new Set();
    for (const e of this.enemies) {
      if (e.isAlive) {
        targets.push(e.mesh);
        enemyMeshes.add(e.mesh);
      }
    }
    const coverMeshes = this.arena?.getColliderMeshes?.() ?? [];
    for (const cm of coverMeshes) targets.push(cm);

    this._raycaster.set(cameraOrigin, this._dir);
    this._raycaster.near = 0;
    this._raycaster.far = WEAPON_MAX_RANGE;

    const hits = this._raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      const hit = hits[0];
      // Resolve enemy by walking up parent chain.
      let enemy = null;
      let obj = hit.object;
      while (obj && !enemy) {
        if (enemyMeshes.has(obj)) {
          for (const e of this.enemies) {
            if (e.mesh === obj) { enemy = e; break; }
          }
        }
        obj = obj.parent;
      }
      if (enemy) {
        const isHead = this.isHeadHit(enemy, hit.point);
        const damage = isHead ? DAMAGE_HEAD : DAMAGE_BODY;
        this._hitDir.copy(hit.point).sub(this._origin).normalize();
        enemy.takeDamage(damage, this._hitDir);
        const normal = hit.face?.normal ? this._normal.copy(hit.face.normal) : this._normal.set(0, 1, 0);
        this.onHit?.({ type: isHead ? 'head' : 'body', damage, point: hit.point, normal, enemy });
        return;
      }
      // Hit was a cover/wall — register as miss but still notify.
      this.onMiss?.({ origin: this._origin, direction: this._dir, blocked: true, point: hit.point });
      return;
    }

    this.onMiss?.({ origin: this._origin, direction: this._dir, blocked: false });
  }

  // Rotates `outDir` in place toward the nearest enemy head if one is in the assist cone.
  applyAimAssist(origin, outDir) {
    let bestEnemy = null;
    let bestAngle = Infinity;
    let bestDist = Infinity;

    for (const e of this.enemies) {
      if (!e.isAlive) continue;
      e.getHeadPosition(this._headPos);
      this._toHead.copy(this._headPos).sub(origin);
      const dist = this._toHead.length();
      if (dist > AIM_ASSIST_RANGE || dist < 0.001) continue;
      this._toHead.multiplyScalar(1 / dist); // normalize in place
      const cosAngle = Math.max(-1, Math.min(1, outDir.dot(this._toHead)));
      const angle = Math.acos(cosAngle);
      if (angle < AIM_ASSIST_CONE_HALF_ANGLE && angle < bestAngle) {
        bestAngle = angle;
        bestEnemy = e;
        bestDist = dist;
        this._bestHeadPos.copy(this._headPos);
      }
    }

    if (!bestEnemy) return;

    this._toHead.copy(this._bestHeadPos).sub(origin);
    if (this._toHead.lengthSq() < 1e-8) return;
    this._toHead.normalize();

    const cosAngle = Math.max(-1, Math.min(1, outDir.dot(this._toHead)));
    const angleNeeded = Math.acos(cosAngle);
    const adjust = Math.min(angleNeeded, AIM_ASSIST_MAX_ADJUST) * AIM_ASSIST_STRENGTH;
    if (adjust <= 1e-6) return;

    // Rotation axis = outDir × toHead. Cross is zero only when vectors are colinear;
    // in that case no rotation is needed anyway.
    this._axis.crossVectors(outDir, this._toHead);
    const axisLen = this._axis.length();
    if (axisLen < 1e-6) return;
    this._axis.multiplyScalar(1 / axisLen);

    outDir.applyAxisAngle(this._axis, adjust).normalize();
  }

  isHeadHit(enemy, point) {
    enemy.getHeadPosition(this._headPos);
    const dist = point.distanceTo(this._headPos);
    return dist < ENEMY_HEAD_HITBOX_INFLATION * 0.35;
  }
}
