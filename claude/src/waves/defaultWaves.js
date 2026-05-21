export const defaultWaves = [
  { wave: 1, enemyCount: 3, enemyType: 'standard', spawnInterval: 2.5, speedMultiplier: 1.00, spawnPoints: ['N', 'S'] },
  { wave: 2, enemyCount: 4, enemyType: 'standard', spawnInterval: 2.2, speedMultiplier: 1.00, spawnPoints: ['N', 'S'] },
  { wave: 3, enemyCount: 5, enemyType: 'standard', spawnInterval: 2.0, speedMultiplier: 1.05, spawnPoints: ['N', 'S', 'E'] },
  { wave: 4, enemyCount: 6, enemyType: 'standard', spawnInterval: 1.8, speedMultiplier: 1.10, spawnPoints: ['N', 'S', 'E', 'W'] },
  { wave: 5, enemyCount: 7, enemyType: 'standard', spawnInterval: 1.6, speedMultiplier: 1.15, spawnPoints: ['N', 'S', 'E', 'W'] },
  { wave: 6, enemyCount: 8, enemyType: 'standard', spawnInterval: 1.5, speedMultiplier: 1.20, spawnPoints: ['N', 'S', 'E', 'W'] },
  { wave: 7, enemyCount: 9, enemyType: 'standard', spawnInterval: 1.3, speedMultiplier: 1.25, spawnPoints: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] },
  { wave: 8, enemyCount: 10, enemyType: 'standard', spawnInterval: 1.2, speedMultiplier: 1.30, spawnPoints: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] },
  { wave: 9, enemyCount: 12, enemyType: 'standard', spawnInterval: 1.0, speedMultiplier: 1.40, spawnPoints: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] },
  { wave: 10, enemyCount: 15, enemyType: 'standard', spawnInterval: 0.9, speedMultiplier: 1.50, spawnPoints: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] },
];

export function validateWaves(waves) {
  if (!Array.isArray(waves) || waves.length !== 10) {
    throw new Error('Waves must be an array of length 10');
  }
  for (let i = 0; i < waves.length - 1; i++) {
    const a = waves[i];
    const b = waves[i + 1];
    if (b.enemyCount < a.enemyCount) {
      throw new Error(`Wave ${b.wave} enemyCount ${b.enemyCount} < wave ${a.wave} ${a.enemyCount}`);
    }
    if (b.speedMultiplier < a.speedMultiplier) {
      throw new Error(`Wave ${b.wave} speedMultiplier ${b.speedMultiplier} < wave ${a.wave} ${a.speedMultiplier}`);
    }
    if (b.spawnInterval > a.spawnInterval) {
      throw new Error(`Wave ${b.wave} spawnInterval ${b.spawnInterval} > wave ${a.wave} ${a.spawnInterval}`);
    }
  }
  if (waves[0].enemyCount >= waves[9].enemyCount) {
    throw new Error('Wave 10 must have strictly more enemies than wave 1');
  }
}

if (import.meta.env?.DEV) {
  try {
    validateWaves(defaultWaves);
  } catch (e) {
    console.warn('[defaultWaves] validation failed:', e.message);
  }
}
