const SHIP_WIDTH = 70;

export function shipMovement(entities, { touches, layout }) {
  const player = entities.player;
  if (!player) return entities;

  if (layout && layout.width && !player.initialXSet) {
    player.x = Math.max(0, (layout.width - SHIP_WIDTH) / 2);
    player.initialXSet = true;
  }

  if (!layout || !layout.width) return entities;

  const minX = 0;
  const maxX = layout.width - SHIP_WIDTH;

  touches.forEach((t) => {
    if (t.type === 'start' && player.controlledByTouchId == null) {
      player.controlledByTouchId = t.id;
    }
    if (t.type === 'end' && t.id === player.controlledByTouchId) {
      player.controlledByTouchId = null;
    }
    if (t.type === 'move' && t.delta && t.id === player.controlledByTouchId) {
      const mult = 1 + 0.01 * (player.upgradeLevel || 0);
      player.x = Math.min(maxX, Math.max(minX, player.x + t.delta.pageX * mult));
    }
  });

  return entities;
}
