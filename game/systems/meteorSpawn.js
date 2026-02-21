import MeteorRenderer from '../renderers/MeteorRenderer';
import { METEOR_WIDTH, METEOR_HEIGHT } from '../constants';

const SPAWN_INTERVAL_MS = 950;
const METEOR_BASE_SIZE = 56;
const SIZE_SCALE_MIN = 1.0;
const SIZE_SCALE_MAX = 2.2;
const HEALTH_MAX = 500;

function healthForElapsed(elapsedMs) {
  const sec = elapsedMs / 1000;
  if (sec < 20) {
    return 1 + Math.floor(Math.random() * 4);
  }
  if (sec < 60) {
    return 5 + Math.floor(Math.random() * 6);
  }
  const t = (sec - 60) / 30;
  const base = 11 + Math.floor(t * 5);
  const range = Math.min(20, 500 - base);
  return base + (range > 0 ? Math.floor(Math.random() * range) : 0);
}

export function sizeFromHealth(health) {
  const scale = SIZE_SCALE_MIN + (health / HEALTH_MAX) * (SIZE_SCALE_MAX - SIZE_SCALE_MIN);
  return Math.round(METEOR_BASE_SIZE * scale);
}

export function meteorSpawn(entities, { layout, time }) {
  const gameState = entities.gameState;
  if (!gameState || !layout || !layout.width) return entities;

  const now = time.current;
  if (gameState.startTime == null) gameState.startTime = now;
  const elapsed = now - gameState.startTime;
  gameState.lastMeteorSpawn = gameState.lastMeteorSpawn || 0;
  gameState.meteorCounter = gameState.meteorCounter || 0;

  if (now - gameState.lastMeteorSpawn < SPAWN_INTERVAL_MS) return entities;

  gameState.lastMeteorSpawn = now;
  gameState.meteorCounter += 1;
  const id = `meteor_${gameState.meteorCounter}`;

  const health = Math.min(HEALTH_MAX, healthForElapsed(elapsed));
  const size = sizeFromHealth(health);
  const maxX = Math.max(0, layout.width - size);
  const x = Math.random() * maxX;
  const y = -size;
  const imageIndex = Math.floor(Math.random() * 4);

  entities[id] = {
    x,
    y,
    width: size,
    height: size,
    health,
    imageIndex,
    meteor: true,
    renderer: MeteorRenderer,
  };

  return entities;
}
