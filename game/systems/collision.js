import { BULLET_WIDTH, BULLET_HEIGHT, COIN_SIZE, BOOSTER_SIZE } from '../constants';
import CoinRenderer from '../renderers/CoinRenderer';
import BoosterRenderer from '../renderers/BoosterRenderer';
import { getShipStats } from '../shipStats';

const BOOSTER_DROP_CHANCE = 0.2;

function aabb(bx, by, bw, bh, mx, my, mw, mh) {
  return bx < mx + mw && bx + bw > mx && by < my + mh && by + bh > my;
}

const METEOR_DEF_W = 48;
const METEOR_DEF_H = 48;

export function collision(entities, { time }) {
  const bullets = [];
  const meteors = [];
  for (const key in entities) {
    const e = entities[key];
    if (e.bullet) bullets.push({ key, x: e.x, y: e.y, damage: e.damage ?? 1 });
    else if (e.meteor) meteors.push({ key, x: e.x, y: e.y, w: e.width ?? METEOR_DEF_W, h: e.height ?? METEOR_DEF_H, health: e.health });
  }

  const player = entities.player;
  const shipStats = player ? getShipStats(player.shipId) : null;
  const bulletsToRemove = new Set();
  const meteorsToRemove = new Set();
  const firstDouble = shipStats?.firstMeteorsDoubleDamage && shipStats.firstMeteorsMaxHealth != null;
  const maxH = shipStats?.firstMeteorsMaxHealth ?? 0;

  for (let bi = 0; bi < bullets.length; bi++) {
    const b = bullets[bi];
    if (bulletsToRemove.has(b.key)) continue;
    for (let mi = 0; mi < meteors.length; mi++) {
      const m = meteors[mi];
      if (meteorsToRemove.has(m.key)) continue;
      if (!aabb(b.x, b.y, BULLET_WIDTH, BULLET_HEIGHT, m.x, m.y, m.w, m.h)) continue;
      const ent = entities[m.key];
      const damage = firstDouble && m.health <= maxH ? b.damage * 2 : b.damage;
      ent.health -= damage;
      bulletsToRemove.add(b.key);
      if (ent.health <= 0) meteorsToRemove.add(m.key);
      break;
    }
  }

  const gameState = entities.gameState;
  if (gameState) {
    gameState.coinCounter = gameState.coinCounter ?? 0;
    gameState.boosterCounter = gameState.boosterCounter ?? 0;
    meteorsToRemove.forEach((key) => {
      const m = entities[key];
      if (!m) return;
      const mw = m.width ?? 48;
      const mh = m.height ?? 48;
      const cx = m.x + mw / 2;
      const cy = m.y + mh / 2;
      gameState.meteorKillCount = (gameState.meteorKillCount ?? 0) + 1;
      if (gameState.meteorKillCount % 5 === 0) {
        const coinX = cx - COIN_SIZE / 2;
        const coinY = cy - COIN_SIZE / 2;
        const coinId = `coin_${gameState.coinCounter++}`;
        entities[coinId] = {
          x: coinX,
          y: coinY,
          coin: true,
          renderer: CoinRenderer,
        };
      }
      if (Math.random() < BOOSTER_DROP_CHANCE) {
        const boosterId = `booster_${gameState.boosterCounter++}`;
        const types = ['multiShot', 'freeze', 'fastShot', 'coinMultiplier'];
        const boosterType = types[Math.floor(Math.random() * types.length)];
        const payload = {
          x: cx - BOOSTER_SIZE / 2,
          y: cy - BOOSTER_SIZE / 2,
          booster: true,
          boosterType,
          renderer: BoosterRenderer,
        };
        if (boosterType === 'coinMultiplier') {
          payload.coinMultiplierValue = 2 + Math.floor(Math.random() * 4);
        }
        entities[boosterId] = payload;
      }
    });
  }

  bulletsToRemove.forEach((key) => delete entities[key]);
  meteorsToRemove.forEach((key) => delete entities[key]);
  return entities;
}
