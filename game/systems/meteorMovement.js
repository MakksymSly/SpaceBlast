import { sizeFromHealth } from './meteorSpawn';

const METEOR_SPEED = 120;

export function meteorMovement(entities, { time, layout }) {
  if (!layout || !layout.height) return entities;

  const deltaSec = time.delta / 1000;
  const toRemove = [];
  const now = time.current;
  const gameState = entities.gameState;
  const frozen = gameState?.freezeUntil != null && now < gameState.freezeUntil;

  Object.keys(entities).forEach((key) => {
    const e = entities[key];
    if (!e.meteor) return;
    const prevW = e.width ?? 48;
    const prevH = e.height ?? 48;
    const newSize = sizeFromHealth(e.health);
    e.width = newSize;
    e.height = newSize;
    e.x += (prevW - newSize) / 2;
    e.y += (prevH - newSize) / 2;
    const freezeThis = frozen && e.y >= 0;
    if (!freezeThis) e.y += METEOR_SPEED * deltaSec;
    if (e.y > layout.height + newSize) toRemove.push(key);
  });

  toRemove.forEach((key) => delete entities[key]);
  return entities;
}
