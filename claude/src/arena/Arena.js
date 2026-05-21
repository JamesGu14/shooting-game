import * as THREE from 'three';
import {
  ARENA_RADIUS,
  ARENA_CEILING_HEIGHT,
  ARENA_COVER_COUNT,
  ENEMY_SPAWN_RADIUS,
  ENEMY_SPAWN_POINT_COUNT,
  COVER_POSITIONS,
} from '../config/constants.js';

const SPAWN_NAMES = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export class Arena {
  constructor(scene) {
    this.scene = scene;
    this.spawnPoints = new Map();
    this.colliders = [];
    this.build();
  }

  build() {
    // Floor
    const floorGeo = new THREE.CircleGeometry(ARENA_RADIUS, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x2a3b4c,
      roughness: 0.9,
      metalness: 0.1,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    // Glass walls
    const wallGeo = new THREE.CylinderGeometry(ARENA_RADIUS, ARENA_RADIUS, ARENA_CEILING_HEIGHT, 64, 1, true);
    const wallMat = new THREE.MeshBasicMaterial({
      color: 0x88ccff,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.y = ARENA_CEILING_HEIGHT / 2;
    this.scene.add(wall);

    // Starfield skybox + stars
    const skyGeo = new THREE.SphereGeometry(80, 32, 32);
    const skyMat = new THREE.MeshBasicMaterial({ color: 0x050510, side: THREE.BackSide });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    const starCount = 800;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 78;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3, sizeAttenuation: false });
    this.scene.add(new THREE.Points(starGeo, starMat));

    // Cover props
    for (let i = 0; i < ARENA_COVER_COUNT; i++) {
      const pos = COVER_POSITIONS[i];
      const w = 1.0 + (i % 2) * 0.6;
      const h = 1.2 + (i % 3) * 0.4;
      const d = 1.0 + ((i + 1) % 2) * 0.6;
      const cover = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: 0x556677, roughness: 0.7 })
      );
      cover.position.set(pos.x, h / 2, pos.z);
      this.scene.add(cover);
      this.colliders.push({ type: 'box', mesh: cover, halfSize: new THREE.Vector3(w / 2, h / 2, d / 2) });
    }

    // Enemy spawn points
    for (let i = 0; i < ENEMY_SPAWN_POINT_COUNT; i++) {
      const angle = (i / ENEMY_SPAWN_POINT_COUNT) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * ENEMY_SPAWN_RADIUS;
      const z = Math.sin(angle) * ENEMY_SPAWN_RADIUS;
      const name = SPAWN_NAMES[i];
      this.spawnPoints.set(name, { x, y: 0, z, angle: angle + Math.PI });
    }

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(10, 20, 10);
    this.scene.add(dir);
    const fill = new THREE.DirectionalLight(0xaaccff, 0.4);
    fill.position.set(-10, 10, -10);
    this.scene.add(fill);
  }

  getSpawn(name) {
    return this.spawnPoints.get(name);
  }

  getSpawnNames() {
    return Array.from(this.spawnPoints.keys());
  }

  clampToArena(position, radius = 0) {
    const dist = Math.sqrt(position.x * position.x + position.z * position.z);
    const maxDist = ARENA_RADIUS - radius;
    if (dist > maxDist && dist > 0) {
      const scale = maxDist / dist;
      position.x *= scale;
      position.z *= scale;
    }
  }

  isInsideArena(x, z) {
    return Math.sqrt(x * x + z * z) <= ARENA_RADIUS;
  }

  // AABB check (XZ plane, treating covers as full-height) — used by enemies and camera.
  intersectsCover(x, z, radius = 0) {
    for (const c of this.colliders) {
      const cx = c.mesh.position.x;
      const cz = c.mesh.position.z;
      const hx = c.halfSize.x + radius;
      const hz = c.halfSize.z + radius;
      if (x > cx - hx && x < cx + hx && z > cz - hz && z < cz + hz) {
        return true;
      }
    }
    return false;
  }

  // 2D segment-vs-AABB sweep on the XZ plane. Used for melee LOS and (cheaply) camera clip.
  hasLineOfSight(from, to) {
    const x0 = from.x, z0 = from.z, x1 = to.x, z1 = to.z;
    for (const c of this.colliders) {
      const cx = c.mesh.position.x;
      const cz = c.mesh.position.z;
      const hx = c.halfSize.x;
      const hz = c.halfSize.z;
      if (segmentIntersectsAABB(x0, z0, x1, z1, cx - hx, cz - hz, cx + hx, cz + hz)) {
        return false;
      }
    }
    return true;
  }

  getColliderMeshes() {
    return this.colliders.map((c) => c.mesh);
  }
}

// Slab method for 2D segment vs AABB.
function segmentIntersectsAABB(x0, z0, x1, z1, minX, minZ, maxX, maxZ) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  let tMin = 0;
  let tMax = 1;
  for (let axis = 0; axis < 2; axis++) {
    const p = axis === 0 ? x0 : z0;
    const d = axis === 0 ? dx : dz;
    const lo = axis === 0 ? minX : minZ;
    const hi = axis === 0 ? maxX : maxZ;
    if (Math.abs(d) < 1e-8) {
      if (p < lo || p > hi) return false;
    } else {
      const t1 = (lo - p) / d;
      const t2 = (hi - p) / d;
      const tLo = Math.min(t1, t2);
      const tHi = Math.max(t1, t2);
      if (tLo > tMin) tMin = tLo;
      if (tHi < tMax) tMax = tHi;
      if (tMin > tMax) return false;
    }
  }
  return true;
}
