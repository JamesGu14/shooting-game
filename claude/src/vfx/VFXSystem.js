import * as THREE from 'three';
import {
  MUZZLE_FLASH_MS,
  HIT_PARTICLE_COUNT,
  HIT_PARTICLE_LIFETIME_MS,
  DAMAGE_NUMBER_LIFETIME_MS,
  DAMAGE_NUMBER_RISE_UNITS,
  RAMPAGE_FLASH_MS,
  DAMAGE_VIGNETTE_MS,
  RECOIL_PITCH_PER_SHOT,
  RECOIL_DECAY_MS,
} from '../config/constants.js';
import { Disassembly } from './Disassembly.js';

const PARTICLE_POOL_SIZE = 256;
const TRAIL_POOL_SIZE = 16;
const REDUCED_MOTION = typeof window !== 'undefined'
  && window.matchMedia
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export class VFXSystem {
  constructor(scene, camera, hudLayer) {
    this.scene = scene;
    this.camera = camera;
    this.hudLayer = hudLayer;
    this.damageNumbers = [];
    this.muzzleTimer = 0;
    this.recoilPitch = 0;
    this.screenFlashTimer = 0;
    this.vignetteTimer = 0;
    this.disassemblies = [];
    this.hitStopTimer = 0;
    this.reducedMotion = REDUCED_MOTION;

    // Muzzle flash (single sprite, billboarded)
    this.muzzleGeo = new THREE.PlaneGeometry(0.4, 0.4);
    this.muzzleMat = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.muzzleFlash = new THREE.Mesh(this.muzzleGeo, this.muzzleMat);
    this.muzzleFlash.visible = false;
    this.scene.add(this.muzzleFlash);

    // Pooled hit particles via InstancedMesh
    this.particleGeo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
    this.particleMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1 });
    this.particles = new THREE.InstancedMesh(this.particleGeo, this.particleMat, PARTICLE_POOL_SIZE);
    this.particles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particles.count = PARTICLE_POOL_SIZE;
    const colorAttr = new THREE.InstancedBufferAttribute(new Float32Array(PARTICLE_POOL_SIZE * 3), 3);
    this.particles.instanceColor = colorAttr;
    this.particles.geometry.setAttribute('instanceColor', colorAttr); // unused but keeps three happy on older versions
    this._particleSlots = new Array(PARTICLE_POOL_SIZE);
    this._hiddenMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
    this._particleMatrix = new THREE.Matrix4();
    this._particleQuat = new THREE.Quaternion();
    this._particleScale = new THREE.Vector3(1, 1, 1);
    this._particlePos = new THREE.Vector3();
    this._particleColor = new THREE.Color();
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this._particleSlots[i] = { active: false, life: 0, lifeMax: 1, pos: new THREE.Vector3(), vel: new THREE.Vector3(), color: new THREE.Color() };
      this.particles.setMatrixAt(i, this._hiddenMatrix);
    }
    this.particles.instanceMatrix.needsUpdate = true;
    this.scene.add(this.particles);

    // Pooled bullet trails (single shared LineSegments, one segment per pool slot)
    this._trailPositions = new Float32Array(TRAIL_POOL_SIZE * 2 * 3);
    this._trailGeo = new THREE.BufferGeometry();
    this._trailGeo.setAttribute('position', new THREE.BufferAttribute(this._trailPositions, 3));
    this._trailMat = new THREE.LineBasicMaterial({ color: 0xffdd44, transparent: true, opacity: 0.8 });
    this._trails = new THREE.LineSegments(this._trailGeo, this._trailMat);
    this._trails.frustumCulled = false;
    this._trailSlots = new Array(TRAIL_POOL_SIZE);
    for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
      this._trailSlots[i] = { active: false, life: 0 };
    }
    this.scene.add(this._trails);
  }

  spawnMuzzleFlash(position, _direction) {
    this.muzzleFlash.position.copy(position);
    // Billboard toward camera so the flash is always visible head-on.
    this.muzzleFlash.quaternion.copy(this.camera.quaternion);
    this.muzzleFlash.visible = true;
    this.muzzleTimer = MUZZLE_FLASH_MS / 1000;
    this.muzzleMat.opacity = 0.9;
  }

  spawnHitParticles(point, normal, color = 0xffaa00) {
    const targetColor = this._particleColor.setHex(color);
    let placed = 0;
    for (let i = 0; i < this._particleSlots.length && placed < HIT_PARTICLE_COUNT; i++) {
      const slot = this._particleSlots[i];
      if (slot.active) continue;
      slot.active = true;
      slot.life = slot.lifeMax = HIT_PARTICLE_LIFETIME_MS / 1000;
      slot.pos.copy(point);
      slot.vel.set(
        normal.x + (Math.random() - 0.5) * 2,
        normal.y + (Math.random() - 0.5) * 2,
        normal.z + (Math.random() - 0.5) * 2,
      );
      const len = Math.hypot(slot.vel.x, slot.vel.y, slot.vel.z) || 1;
      const speed = 2 + Math.random() * 3;
      slot.vel.multiplyScalar(speed / len);
      slot.color.copy(targetColor);
      placed++;
    }
  }

  spawnDamageNumber(point, damage, isHead) {
    const el = document.createElement('div');
    el.textContent = damage;
    el.style.position = 'absolute';
    el.style.color = isHead ? '#ffdd00' : '#ffffff';
    el.style.fontWeight = 'bold';
    el.style.fontSize = isHead ? '24px' : '18px';
    el.style.textShadow = '0 0 4px #000';
    el.style.pointerEvents = 'none';
    el.style.transition = 'none';
    this.hudLayer.appendChild(el);

    const start = performance.now();
    this.damageNumbers.push({ el, start, point: point.clone(), life: DAMAGE_NUMBER_LIFETIME_MS / 1000 });
  }

  triggerRecoil() {
    this.recoilPitch += RECOIL_PITCH_PER_SHOT;
  }

  triggerHitStop(seconds = 0.04) {
    if (this.reducedMotion) return;
    this.hitStopTimer = Math.max(this.hitStopTimer, seconds);
  }

  triggerRampageFlash() {
    if (this.reducedMotion) return;
    this.screenFlashTimer = RAMPAGE_FLASH_MS / 1000;
  }

  triggerDamageVignette() {
    this.vignetteTimer = DAMAGE_VIGNETTE_MS / 1000;
  }

  spawnDisassembly(position, hitDirection) {
    this.disassemblies.push(new Disassembly(this.scene, position, hitDirection));
  }

  spawnBulletTrail(origin, direction, length = 60) {
    let idx = -1;
    for (let i = 0; i < this._trailSlots.length; i++) {
      if (!this._trailSlots[i].active) { idx = i; break; }
    }
    if (idx < 0) return;
    const slot = this._trailSlots[idx];
    slot.active = true;
    slot.life = 0.04;
    const base = idx * 6;
    this._trailPositions[base + 0] = origin.x;
    this._trailPositions[base + 1] = origin.y;
    this._trailPositions[base + 2] = origin.z;
    this._trailPositions[base + 3] = origin.x + direction.x * length;
    this._trailPositions[base + 4] = origin.y + direction.y * length;
    this._trailPositions[base + 5] = origin.z + direction.z * length;
    this._trailGeo.attributes.position.needsUpdate = true;
  }

  update(dt) {
    // Hit-stop slows everything else by zeroing dt for this frame; rendering still happens.
    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dt;
      dt = 0;
    }

    // Muzzle flash
    if (this.muzzleTimer > 0) {
      this.muzzleTimer -= dt;
      this.muzzleMat.opacity = Math.max(0, this.muzzleTimer / (MUZZLE_FLASH_MS / 1000)) * 0.9;
      if (this.muzzleTimer <= 0) this.muzzleFlash.visible = false;
    }

    // Recoil recovery
    if (this.recoilPitch > 0) {
      this.recoilPitch -= (RECOIL_PITCH_PER_SHOT / (RECOIL_DECAY_MS / 1000)) * dt;
      if (this.recoilPitch < 0) this.recoilPitch = 0;
    }

    // Particles (InstancedMesh)
    let particlesDirty = false;
    let colorDirty = false;
    for (let i = 0; i < this._particleSlots.length; i++) {
      const slot = this._particleSlots[i];
      if (!slot.active) continue;
      slot.life -= dt;
      if (slot.life <= 0) {
        slot.active = false;
        this.particles.setMatrixAt(i, this._hiddenMatrix);
        particlesDirty = true;
        continue;
      }
      slot.pos.x += slot.vel.x * dt;
      slot.pos.y += slot.vel.y * dt;
      slot.pos.z += slot.vel.z * dt;
      const fade = slot.life / slot.lifeMax;
      this._particleScale.set(fade, fade, fade);
      this._particleMatrix.compose(slot.pos, this._particleQuat, this._particleScale);
      this.particles.setMatrixAt(i, this._particleMatrix);
      particlesDirty = true;
      if (this.particles.instanceColor) {
        this.particles.setColorAt(i, slot.color);
        colorDirty = true;
      }
    }
    if (particlesDirty) this.particles.instanceMatrix.needsUpdate = true;
    if (colorDirty && this.particles.instanceColor) this.particles.instanceColor.needsUpdate = true;

    // Damage numbers (project to screen)
    for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
      const dn = this.damageNumbers[i];
      const elapsed = (performance.now() - dn.start) / 1000;
      if (elapsed >= dn.life) {
        dn.el.remove();
        this.damageNumbers.splice(i, 1);
        continue;
      }
      const ndc = this._particlePos.copy(dn.point).project(this.camera);
      if (ndc.z > 1) {
        dn.el.style.opacity = 0;
        continue;
      }
      const x = (ndc.x * 0.5 + 0.5) * this.hudLayer.clientWidth;
      const y = (-ndc.y * 0.5 + 0.5) * this.hudLayer.clientHeight;
      const rise = (elapsed / dn.life) * DAMAGE_NUMBER_RISE_UNITS * 40;
      dn.el.style.left = `${x}px`;
      dn.el.style.top = `${y - rise}px`;
      dn.el.style.opacity = 1 - (elapsed / dn.life);
    }

    if (this.screenFlashTimer > 0) this.screenFlashTimer -= dt;
    if (this.vignetteTimer > 0) this.vignetteTimer -= dt;

    // Bullet trails (pooled segments — fade by collapsing to origin when inactive)
    let trailsDirty = false;
    for (let i = 0; i < this._trailSlots.length; i++) {
      const slot = this._trailSlots[i];
      if (!slot.active) continue;
      slot.life -= dt;
      if (slot.life <= 0) {
        slot.active = false;
        const base = i * 6;
        // Collapse segment to a zero-length point so it's not visible.
        this._trailPositions[base + 3] = this._trailPositions[base + 0];
        this._trailPositions[base + 4] = this._trailPositions[base + 1];
        this._trailPositions[base + 5] = this._trailPositions[base + 2];
        trailsDirty = true;
      }
    }
    if (trailsDirty) this._trailGeo.attributes.position.needsUpdate = true;
    this._trailMat.opacity = 0.8;

    // Disassemblies
    for (let i = this.disassemblies.length - 1; i >= 0; i--) {
      if (this.disassemblies[i].update(dt)) {
        this.disassemblies.splice(i, 1);
      }
    }
  }

  clear() {
    for (const dn of this.damageNumbers) dn.el.remove();
    this.damageNumbers.length = 0;
    this.muzzleFlash.visible = false;
    this.muzzleTimer = 0;
    for (let i = 0; i < this._particleSlots.length; i++) {
      this._particleSlots[i].active = false;
      this.particles.setMatrixAt(i, this._hiddenMatrix);
    }
    this.particles.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this._trailSlots.length; i++) {
      this._trailSlots[i].active = false;
      const base = i * 6;
      for (let k = 0; k < 6; k++) this._trailPositions[base + k] = 0;
    }
    this._trailGeo.attributes.position.needsUpdate = true;
    for (const d of this.disassemblies) d.dispose();
    this.disassemblies.length = 0;
    this.screenFlashTimer = 0;
    this.vignetteTimer = 0;
    this.hitStopTimer = 0;
    this.recoilPitch = 0;
  }

  dispose() {
    this.clear();
    this.scene.remove(this.muzzleFlash);
    this.scene.remove(this.particles);
    this.scene.remove(this._trails);
    this.muzzleGeo.dispose();
    this.muzzleMat.dispose();
    this.particleGeo.dispose();
    this.particleMat.dispose();
    this._trailGeo.dispose();
    this._trailMat.dispose();
  }
}
