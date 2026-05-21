import * as THREE from 'three';
import { DISASSEMBLY_PIECE_COUNT, DISASSEMBLY_GRAVITY, ENEMY_DEATH_DESPAWN_MS } from '../config/constants.js';

const PALETTE = [0xff4444, 0xcc3333, 0xaa2222, 0x882222, 0xdd5555];

export class Disassembly {
  constructor(scene, position, hitDirection) {
    this.scene = scene;
    this.pieces = [];

    for (let i = 0; i < DISASSEMBLY_PIECE_COUNT; i++) {
      const size = 0.2 + Math.random() * 0.25;
      const geo = new THREE.BoxGeometry(size, size, size);
      const mat = new THREE.MeshStandardMaterial({
        color: PALETTE[i % PALETTE.length],
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(position);
      mesh.position.x += (Math.random() - 0.5) * 0.4;
      mesh.position.y += 0.5 + Math.random() * 0.5;
      mesh.position.z += (Math.random() - 0.5) * 0.4;

      const impulse = hitDirection.clone().normalize().multiplyScalar(2 + Math.random() * 4);
      impulse.x += (Math.random() - 0.5) * 3;
      impulse.y += 2 + Math.random() * 3;
      impulse.z += (Math.random() - 0.5) * 3;

      const angular = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );

      this.scene.add(mesh);
      this.pieces.push({ mesh, velocity: impulse, angular, life: ENEMY_DEATH_DESPAWN_MS / 1000 });
    }
  }

  update(dt) {
    for (let i = this.pieces.length - 1; i >= 0; i--) {
      const p = this.pieces[i];
      p.life -= dt;
      p.velocity.y += DISASSEMBLY_GRAVITY * dt;
      p.mesh.position.x += p.velocity.x * dt;
      p.mesh.position.y += p.velocity.y * dt;
      p.mesh.position.z += p.velocity.z * dt;
      p.mesh.rotation.x += p.angular.x * dt;
      p.mesh.rotation.y += p.angular.y * dt;
      p.mesh.rotation.z += p.angular.z * dt;

      const fadeStart = 0.5;
      if (p.life < fadeStart) {
        p.mesh.material.opacity = Math.max(0, p.life / fadeStart);
      }

      if (p.life <= 0 || p.mesh.position.y < -2) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.pieces.splice(i, 1);
      }
    }
    return this.pieces.length === 0;
  }

  dispose() {
    for (const p of this.pieces) {
      this.scene.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
    }
    this.pieces.length = 0;
  }
}
