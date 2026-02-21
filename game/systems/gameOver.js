import { SHIP_BOTTOM, SHIP_HEIGHT } from '../constants';

function getRedLineY(layout) {
  return layout.height - SHIP_BOTTOM - 0.75 * SHIP_HEIGHT;
}

export function gameOver(entities, { layout, dispatch }) {
  const gameState = entities.gameState;
  if (!gameState || !layout || gameState.gameOverTriggered) return entities;

  const lineY = getRedLineY(layout);

  Object.keys(entities).forEach((key) => {
    const e = entities[key];
    if (!e.meteor) return;
    const meteorBottom = e.y + (e.height ?? 48);
    if (meteorBottom >= lineY) {
      gameState.gameOverTriggered = true;
      dispatch({ type: 'game-over' });
    }
  });

  return entities;
}
