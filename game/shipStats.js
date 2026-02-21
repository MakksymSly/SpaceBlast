export const SHIP_STATS = {
  '1': {
    name: 'Star Dust',
    description: 'Начальный корабль.',
    damage: 1,
    fireIntervalMs: 500,
    bulletOffsets: [0],
    firstMeteorsDoubleDamage: false,
  },
  '2': {
    name: 'Scout v2',
    description: 'В 2 раза быстрее убивает первые метеоры.',
    damage: 2,
    fireIntervalMs: 450,
    bulletOffsets: [0],
    firstMeteorsDoubleDamage: true,
    firstMeteorsMaxHealth: 10,
  },
  '3': {
    name: 'Rapid Fire',
    description: 'Высокая скорость для зачистки мелочи.',
    damage: 2,
    fireIntervalMs: 300,
    bulletOffsets: [0],
    firstMeteorsDoubleDamage: false,
  },
  '4': {
    name: 'Twin Viper',
    description: 'Широкая зона поражения.',
    damage: 3,
    fireIntervalMs: 400,
    bulletOffsets: [-14, 14],
    firstMeteorsDoubleDamage: false,
  },
  '5': {
    name: 'Plasma Guard',
    description: 'Первый серьёзный урон против метеоров 50+.',
    damage: 5,
    fireIntervalMs: 350,
    bulletOffsets: [-14, 14],
    firstMeteorsDoubleDamage: false,
  },
  '6': {
    name: 'Triple Threat',
    description: 'Охватывает почти весь экран.',
    damage: 5,
    fireIntervalMs: 300,
    bulletOffsets: [-20, 0, 20],
    firstMeteorsDoubleDamage: false,
  },
  '7': {
    name: 'Heavy Falcon',
    description: 'Идеален для метеоров 200-300 HP.',
    damage: 10,
    fireIntervalMs: 400,
    bulletOffsets: [-20, 0, 20],
    firstMeteorsDoubleDamage: false,
  },
  '8': {
    name: 'Supernova',
    description: 'Огромная плотность огня.',
    damage: 15,
    fireIntervalMs: 250,
    bulletOffsets: [-22, -10, 10, 22],
    firstMeteorsDoubleDamage: false,
  },
  '9': {
    name: 'Void Reaper',
    description: 'Топовый корабль. Стирает метеор "500" за 4 сек.',
    damage: 25,
    fireIntervalMs: 200,
    bulletOffsets: [-24, -12, 0, 12, 24],
    firstMeteorsDoubleDamage: false,
  },
};

export function getShipStats(shipId) {
  return SHIP_STATS[shipId] || SHIP_STATS['1'];
}
