import NullRenderer from '../renderers/NullRenderer';

const SHIP_WIDTH = 70;
const SHIP_HEIGHT = 70;
const SHIP_BOTTOM = 80;
const BULLET_WIDTH = 16;
const BULLET_HEIGHT = 32;
const FAST_SHOT_INTERVAL_MS = 80;
const MULTI_SHOT_OFFSET = 12;
const MAX_BULLETS = 120;

function countBullets(entities) {
  let n = 0;
  for (const k in entities) if (entities[k].bullet) n++;
  return n;
}

export function bulletSpawn(entities, { layout, time }) {
  const player = entities.player;
  if (!player || !layout || !layout.width || !layout.height) return entities;

  if (player.controlledByTouchId == null) return entities;

  const now = time.current;
  const last = player.lastShotTime || 0;
  const fastShot = player.fastShotUntil && now < player.fastShotUntil;
  const baseInterval = player.shipFireIntervalMs ?? 500;
  const interval = fastShot ? FAST_SHOT_INTERVAL_MS : baseInterval;
  if (now - last < interval) return entities;

  const multiShot = player.multiShotUntil && now < player.multiShotUntil;
  const offsets = multiShot ? [-MULTI_SHOT_OFFSET, 0, MULTI_SHOT_OFFSET] : (player.shipBulletOffsets ?? [0]);
  const bulletCount = countBullets(entities);
  if (bulletCount + offsets.length > MAX_BULLETS) return entities;

  player.lastShotTime = now;
  const bulletY = layout.height - SHIP_BOTTOM - SHIP_HEIGHT;
  const centerX = player.x + SHIP_WIDTH / 2 - BULLET_WIDTH / 2;
  const damage = player.shipDamage ?? 1;

  for (let i = 0; i < offsets.length; i++) {
    player.bulletCounter = (player.bulletCounter || 0) + 1;
    const id = `bullet_${player.bulletCounter}`;
    entities[id] = {
      x: centerX + offsets[i],
      y: bulletY,
      bullet: true,
      damage,
      renderer: NullRenderer,
    };
  }

  return entities;
}
