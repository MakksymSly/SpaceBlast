import {
  SHIP_WIDTH,
  SHIP_HEIGHT,
  SHIP_BOTTOM,
  BOOSTER_SIZE,
  MULTI_SHOT_DURATION_MS,
  FREEZE_DURATION_MS,
  FAST_SHOT_DURATION_MS,
  COIN_MULTIPLIER_DURATION_MS,
} from '../constants';

const BOOSTER_SPEED = 180;

function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function boosterMovement(entities, { time, layout, dispatch }) {
  const player = entities.player;
  const gameState = entities.gameState;
  if (!player || !layout || !layout.height) return entities;

  const deltaSec = time.delta / 1000;
  const now = time.current;
  const shipTop = layout.height - SHIP_BOTTOM - SHIP_HEIGHT;
  const toRemove = [];

  Object.keys(entities).forEach((key) => {
    const e = entities[key];
    if (!e.booster) return;
    e.y += BOOSTER_SPEED * deltaSec;
    if (e.y > layout.height + BOOSTER_SIZE) {
      toRemove.push(key);
      return;
    }
    if (
      aabb(e.x, e.y, BOOSTER_SIZE, BOOSTER_SIZE, player.x, shipTop, SHIP_WIDTH, SHIP_HEIGHT)
    ) {
      if (e.boosterType === 'multiShot') {
        player.multiShotUntil = now + MULTI_SHOT_DURATION_MS;
        dispatch({ type: 'booster-collected', boosterType: 'multiShot' });
      } else if (e.boosterType === 'freeze') {
        if (gameState) gameState.freezeUntil = now + FREEZE_DURATION_MS;
        dispatch({ type: 'booster-collected', boosterType: 'freeze' });
      } else if (e.boosterType === 'fastShot') {
        player.fastShotUntil = now + FAST_SHOT_DURATION_MS;
        dispatch({ type: 'booster-collected', boosterType: 'fastShot' });
      } else if (e.boosterType === 'coinMultiplier' && gameState) {
        gameState.coinMultiplier = e.coinMultiplierValue ?? 2;
        gameState.coinMultiplierUntil = now + COIN_MULTIPLIER_DURATION_MS;
        dispatch({ type: 'booster-collected', boosterType: 'coinMultiplier', value: e.coinMultiplierValue });
      }
      toRemove.push(key);
    }
  });

  toRemove.forEach((key) => delete entities[key]);
  return entities;
}
