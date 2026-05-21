// All tunable gameplay constants — single source of truth.
// Units: distance ≈ meters, time = seconds, angles = degrees (converted to radians where needed).

// ─── Camera & Input ───
export const CAMERA_DISTANCE_BEHIND = 4.5;
export const CAMERA_HEIGHT_ABOVE = 2.5;
export const CAMERA_SPRING_LERP = 0.15;
export const CAMERA_MIN_DISTANCE_ON_CLIP = 1.2;
export const MOUSE_SENSITIVITY_DEFAULT = 0.0022; // radians per pixel
export const CAMERA_PITCH_MIN = -50 * (Math.PI / 180);
export const CAMERA_PITCH_MAX = 60 * (Math.PI / 180);
export const RECOIL_PITCH_PER_SHOT = 0.8 * (Math.PI / 180);
export const RECOIL_DECAY_MS = 120;

// ─── Player ───
export const PLAYER_MAX_SPEED = 5.0;
export const PLAYER_ACCEL = Infinity; // instant snap in MVP
export const PLAYER_COLLIDER_RADIUS = 0.4;
export const PLAYER_COLLIDER_HEIGHT = 1.8;
export const PLAYER_MAX_HEARTS = 3;
export const PLAYER_INVULN_MS = 800;
export const PLAYER_KILL_HEART_RESTORE = 1;

// ─── Weapon & Aim ───
export const WEAPON_FIRE_RATE_HZ = 4; // 250 ms cooldown
export const WEAPON_MAX_RANGE = 80;
export const DAMAGE_BODY = 1;
export const DAMAGE_HEAD = 3;
export const ENEMY_HEAD_HITBOX_INFLATION = 1.3;
export const AIM_ASSIST_CONE_HALF_ANGLE = 8 * (Math.PI / 180);
export const AIM_ASSIST_RANGE = 25;
export const AIM_ASSIST_MAX_ADJUST = 4 * (Math.PI / 180);
export const AIM_ASSIST_STRENGTH = 0.6;
export const AIM_ASSIST_ENABLED = true;

// ─── Enemy ───
export const ENEMY_HP = 3;
export const ENEMY_BASE_SPEED = 2.2;
export const ENEMY_COLLIDER_RADIUS = 0.5;
export const ENEMY_ATTACK_RANGE = 3.5;
export const ENEMY_ATTACK_INTERVAL = 1.8;
export const ENEMY_ATTACK_TELEGRAPH_MS = 500;
export const ENEMY_FIRST_SIGHT_REACTION_MS = 600;
export const ENEMY_MAX_CONCURRENT_ATTACKERS = 3;
export const ENEMY_SEPARATION_RADIUS = 1.2;
export const ENEMY_AVOID_RAYCAST_AHEAD = 1.5;
export const ENEMY_DAMAGED_FLASH_MS = 120;
export const ENEMY_DEATH_DESPAWN_MS = 1500;

// ─── Wave System ───
export const WAVE_COUNT = 10;
export const WAVE_REST_SECONDS = 4;
export const WAVE_START_CUE_LEAD_MS = 1000;

// ─── Scoring ───
export const SCORE_BASE_PER_KILL = 50;
export const COMBO_WINDOW_SEC = 3.0;
export const COMBO_MULT_CONNECT = 2;
export const COMBO_MULT_TRIPLE = 2;
export const COMBO_MULT_RAMPAGE = 3;

// ─── VFX & Audio ───
export const MUZZLE_FLASH_MS = 60;
export const HIT_PARTICLE_COUNT = 12;
export const HIT_PARTICLE_LIFETIME_MS = 400;
export const DAMAGE_NUMBER_RISE_UNITS = 1.2;
export const DAMAGE_NUMBER_LIFETIME_MS = 800;
export const DISASSEMBLY_PIECE_COUNT = 5;
export const DISASSEMBLY_GRAVITY = -12.0;
export const RAMPAGE_FLASH_MS = 200;
export const DAMAGE_VIGNETTE_MS = 350;

// ─── Arena ───
export const ARENA_RADIUS = 20;
export const ARENA_CEILING_HEIGHT = 8;
export const ARENA_COVER_COUNT = 4;
export const ENEMY_SPAWN_POINT_COUNT = 8;
export const ENEMY_SPAWN_RADIUS = 18;
export const PLAYER_SPAWN_POSITION = Object.freeze({ x: 0, y: 0, z: 0 });
export const PLAYER_SPAWN_FACING = Object.freeze({ x: 0, y: 0, z: 1 });

// Cover positions (deterministic, non-symmetric, non-central)
export const COVER_POSITIONS = Object.freeze([
  { x: -8, z: 6 },
  { x: 10, z: -4 },
  { x: -3, z: -10 },
  { x: 7, z: 8 },
]);

// ─── HUD Scaling ───
export const HUD_TARGET_WIDTH = 1920;
export const HUD_MIN_WIDTH = 1280;
export const HUD_SCALE_UNIT = 'vh';

// ─── Dev ───
export const IS_DEV = import.meta.env?.DEV ?? true;
