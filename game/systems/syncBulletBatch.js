export function syncBulletBatch(entities) {
  const batch = entities.bulletBatch;
  if (!batch) return entities;

  const list = batch.bullets;
  list.length = 0;
  for (const key in entities) {
    const e = entities[key];
    if (e.bullet) list.push({ x: e.x, y: e.y });
  }
  return entities;
}
