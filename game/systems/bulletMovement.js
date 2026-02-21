const BULLET_SPEED = 500;
const BULLET_HEIGHT = 32;

export function bulletMovement(entities, { time, layout }) {
  if (!layout || !layout.height) return entities;

  const deltaSec = time.delta / 1000;
  const dy = BULLET_SPEED * deltaSec;
  const toRemove = [];

  for (const key in entities) {
    const e = entities[key];
    if (!e.bullet) continue;
    e.y -= dy;
    if (e.y < -BULLET_HEIGHT) toRemove.push(key);
  }

  for (let i = 0; i < toRemove.length; i++) delete entities[toRemove[i]];
  return entities;
}
