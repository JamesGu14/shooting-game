import * as THREE from 'three';
import {
  PLAYER_MAX_SPEED,
  PLAYER_COLLIDER_RADIUS,
  PLAYER_MAX_HEARTS,
  PLAYER_INVULN_MS,
  PLAYER_KILL_HEART_RESTORE,
  PLAYER_SPAWN_POSITION,
  PLAYER_SPAWN_FACING,
  CAMERA_DISTANCE_BEHIND,
  CAMERA_HEIGHT_ABOVE,
  CAMERA_SPRING_LERP,
  CAMERA_MIN_DISTANCE_ON_CLIP,
  MOUSE_SENSITIVITY_DEFAULT,
  CAMERA_PITCH_MIN,
  CAMERA_PITCH_MAX,
} from '../config/constants.js';

export class Player {
  constructor(scene, arena) {
    this.scene = scene;
    this.arena = arena;
    this.hearts = PLAYER_MAX_HEARTS;
    this.invulnTimer = 0;
    this.isAlive = true;
    this.sensitivity = MOUSE_SENSITIVITY_DEFAULT;

    this.mesh = new THREE.Group();
    this.mesh.position.set(PLAYER_SPAWN_POSITION.x, 0, PLAYER_SPAWN_POSITION.z);
    this.scene.add(this.mesh);

    // Visual placeholder (colored capsule-ish)
    this.bodyGeo = new THREE.CapsuleGeometry(0.35, 1.0, 4, 8);
    this.bodyMat = new THREE.MeshStandardMaterial({ color: 0x44aaff });
    const body = new THREE.Mesh(this.bodyGeo, this.bodyMat);
    body.position.y = 0.85;
    this.mesh.add(body);

    // Weapon placeholder
    this.weaponGeo = new THREE.BoxGeometry(0.15, 0.15, 0.6);
    this.weaponMat = new THREE.MeshStandardMaterial({ color: 0x8899aa });
    this.weapon = new THREE.Mesh(this.weaponGeo, this.weaponMat);
    this.weapon.position.set(0.3, 1.0, 0.4);
    this.mesh.add(this.weapon);

    // Muzzle flash anchor
    this.muzzle = new THREE.Object3D();
    this.muzzle.position.set(0, 0, 0.35);
    this.weapon.add(this.muzzle);

    // Camera rig
    this.yaw = Math.atan2(PLAYER_SPAWN_FACING.x, PLAYER_SPAWN_FACING.z);
    this.pitch = 0;
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);

    this.velocity = new THREE.Vector3();
    this._moveTmp = new THREE.Vector3();
    this._offsetTmp = new THREE.Vector3();
    this._idealTmp = new THREE.Vector3();
    this._lookTmp = new THREE.Vector3();
    this._fromTmp = new THREE.Vector3();
    this._dirTmp = new THREE.Vector3();
    this._raycaster = new THREE.Raycaster();
    this._raycaster.near = 0;
    this._raycaster.far = CAMERA_DISTANCE_BEHIND + 2;

    // Set initial camera position immediately so first frame isn't inside the player
    this.updateCameraPosition(true, 0);
  }

  update(dt, input, isPaused, recoilPitch = 0) {
    if (!this.isAlive || isPaused) return;

    if (this.invulnTimer > 0) {
      this.invulnTimer -= dt * 1000;
    }

    // Mouse look
    this.yaw -= input.lookDelta.x * this.sensitivity;
    this.pitch -= input.lookDelta.y * this.sensitivity;
    this.pitch = Math.max(CAMERA_PITCH_MIN, Math.min(CAMERA_PITCH_MAX, this.pitch));
    input.lookDelta.x = 0;
    input.lookDelta.y = 0;

    // Movement relative to camera yaw (no allocations)
    const move = this._moveTmp.set(0, 0, 0);
    if (input.keys.w) move.z -= 1;
    if (input.keys.s) move.z += 1;
    if (input.keys.a) move.x -= 1;
    if (input.keys.d) move.x += 1;

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(PLAYER_MAX_SPEED);
      const sin = Math.sin(this.yaw);
      const cos = Math.cos(this.yaw);
      const rx = move.x * cos + move.z * sin;
      const rz = -move.x * sin + move.z * cos;
      this.velocity.set(rx, 0, rz);
    } else {
      this.velocity.set(0, 0, 0);
    }

    const nextX = this.mesh.position.x + this.velocity.x * dt;
    const nextZ = this.mesh.position.z + this.velocity.z * dt;
    // Cover collision: try full step, then per-axis slide
    if (!this.arena.intersectsCover(nextX, nextZ, PLAYER_COLLIDER_RADIUS)) {
      this.mesh.position.x = nextX;
      this.mesh.position.z = nextZ;
    } else if (!this.arena.intersectsCover(nextX, this.mesh.position.z, PLAYER_COLLIDER_RADIUS)) {
      this.mesh.position.x = nextX;
    } else if (!this.arena.intersectsCover(this.mesh.position.x, nextZ, PLAYER_COLLIDER_RADIUS)) {
      this.mesh.position.z = nextZ;
    }
    this.arena.clampToArena(this.mesh.position, PLAYER_COLLIDER_RADIUS);

    // Always face camera yaw so weapon points where we aim
    this.mesh.rotation.y = this.yaw;

    this.updateCameraPosition(false, recoilPitch);
  }

  updateCameraPosition(instant = false, recoilPitch = 0) {
    // Recoil pushes the camera up (visual kick) — subtracts from the effective pitch.
    const effPitch = this.pitch - recoilPitch;
    const cosP = Math.cos(effPitch);
    const sinP = Math.sin(effPitch);

    // Camera position: behind player; pitch raises camera height when looking down
    // (sinP < 0 when looking down) and lowers it when looking up. The previous formula
    // used the wrong sign — fixed here by adding sinP * distance * 0.5 instead.
    const offset = this._offsetTmp.set(
      Math.sin(this.yaw) * cosP * CAMERA_DISTANCE_BEHIND,
      CAMERA_HEIGHT_ABOVE + sinP * CAMERA_DISTANCE_BEHIND * 0.5,
      Math.cos(this.yaw) * cosP * CAMERA_DISTANCE_BEHIND,
    );
    const ideal = this._idealTmp.copy(this.mesh.position).add(offset);
    ideal.y = Math.max(ideal.y, 0.5);

    // Camera clip-shorten: if cover blocks the line player→ideal, pull camera in.
    const from = this._fromTmp.copy(this.mesh.position);
    from.y += 1.4;
    const dir = this._dirTmp.copy(ideal).sub(from);
    const fullDist = dir.length();
    if (fullDist > 0.001) {
      dir.divideScalar(fullDist);
      this._raycaster.set(from, dir);
      this._raycaster.far = fullDist;
      const meshes = this.arena.getColliderMeshes ? this.arena.getColliderMeshes() : [];
      const hits = meshes.length ? this._raycaster.intersectObjects(meshes, false) : null;
      if (hits && hits.length) {
        const allowed = Math.max(CAMERA_MIN_DISTANCE_ON_CLIP, hits[0].distance - 0.2);
        ideal.copy(from).addScaledVector(dir, allowed);
      }
    }

    if (instant) {
      this.camera.position.copy(ideal);
    } else {
      this.camera.position.lerp(ideal, CAMERA_SPRING_LERP);
    }

    // Look target: ahead of player, adjusted by pitch
    const lookDist = 10;
    const lookTarget = this._lookTmp.set(
      this.mesh.position.x - Math.sin(this.yaw) * cosP * lookDist,
      this.mesh.position.y + 1.4 - sinP * lookDist,
      this.mesh.position.z - Math.cos(this.yaw) * cosP * lookDist,
    );
    this.camera.lookAt(lookTarget);
  }

  getMuzzlePosition(out) {
    const pos = out || new THREE.Vector3();
    this.muzzle.getWorldPosition(pos);
    return pos;
  }

  getAimDirection(out) {
    const dir = out || new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    return dir;
  }

  takeDamage(sourceDir) {
    if (this.invulnTimer > 0 || !this.isAlive) return false;
    this.hearts -= 1;
    this.invulnTimer = PLAYER_INVULN_MS;
    this.lastDamageDir = sourceDir
      ? new THREE.Vector3(sourceDir.x, 0, sourceDir.z).normalize()
      : new THREE.Vector3(0, 0, 1);
    if (this.hearts <= 0) {
      this.hearts = 0;
      this.isAlive = false;
    }
    this.onDamaged?.();
    return true;
  }

  restoreHeart() {
    this.hearts = Math.min(PLAYER_MAX_HEARTS, this.hearts + PLAYER_KILL_HEART_RESTORE);
  }

  reset() {
    this.hearts = PLAYER_MAX_HEARTS;
    this.invulnTimer = 0;
    this.isAlive = true;
    this.lastDamageDir = null;
    this.mesh.position.set(PLAYER_SPAWN_POSITION.x, 0, PLAYER_SPAWN_POSITION.z);
    this.yaw = Math.atan2(PLAYER_SPAWN_FACING.x, PLAYER_SPAWN_FACING.z);
    this.pitch = 0;
    this.velocity.set(0, 0, 0);
  }

  dispose() {
    this.scene.remove(this.mesh);
    this.bodyGeo.dispose();
    this.bodyMat.dispose();
    this.weaponGeo.dispose();
    this.weaponMat.dispose();
  }
}
