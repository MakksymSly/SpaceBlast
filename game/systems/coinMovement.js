import { SHIP_WIDTH, SHIP_HEIGHT, SHIP_BOTTOM, COIN_SIZE } from '../constants';

const COIN_SPEED = 200;

function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function coinMovement(entities, { time, layout, dispatch }) {
  const player = entities.player;
  const gameState = entities.gameState;
  if (!player || !layout || !layout.height) return entities;

  const deltaSec = time.delta / 1000;
  const shipTop = layout.height - SHIP_BOTTOM - SHIP_HEIGHT;
  const toRemove = [];

  Object.keys(entities).forEach((key) => {
    const e = entities[key];
    if (!e.coin) return;
    e.y += COIN_SPEED * deltaSec;
    if (e.y > layout.height + COIN_SIZE) {
      toRemove.push(key);
      return;
    }
    if (
      aabb(e.x, e.y, COIN_SIZE, COIN_SIZE, player.x, shipTop, SHIP_WIDTH, SHIP_HEIGHT)
    ) {
      const now = time.current;
      const mult = (gameState?.coinMultiplierUntil != null && now < gameState.coinMultiplierUntil)
        ? (gameState.coinMultiplier ?? 1)
        : 1;
      dispatch({ type: 'coin-caught', count: mult });
      toRemove.push(key);
    }
  });

  toRemove.forEach((key) => delete entities[key]);
  return entities;
}
