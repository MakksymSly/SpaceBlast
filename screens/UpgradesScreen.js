import { useRef, useState, useCallback } from 'react';
import { StyleSheet, Text, View, Pressable, Image, FlatList, Dimensions } from 'react-native';
import { getShipStats } from '../game/shipStats';

function shipStatsToScores(shipId) {
  const s = getShipStats(shipId);
  const damage = Math.round(((s.damage - 1) / 24) * 10);
  const fireRate = Math.round(((500 - s.fireIntervalMs) / 300) * 10);
  const bullets = Math.round(((s.bulletOffsets.length - 1) / 4) * 10);
  return {
    damage: Math.max(0, Math.min(10, damage)),
    fireRate: Math.max(0, Math.min(10, fireRate)),
    bullets: Math.max(0, Math.min(10, bullets)),
  };
}

function StatBar({ label, value }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.statBarBg}>
        <View style={[styles.statBarFill, { width: `${(value / 10) * 100}%` }]} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.75;
const CARD_MARGIN = 16;

const SHIPS = [
  { id: '1', name: 'Star Dust', image: require('../assets/gameAssets/Ships/spaceShips_001.png'), description: 'Начальный корабль. Доступен по умолчанию.', price: 0 },
  { id: '2', name: 'Scout v2', image: require('../assets/gameAssets/Ships/spaceShips_002.png'), description: 'В 2 раза быстрее убивает первые метеоры.', price: 2000 },
  { id: '3', name: 'Rapid Fire', image: require('../assets/gameAssets/Ships/spaceShips_003.png'), description: 'Высокая скорость для зачистки мелочи.', price: 5000 },
  { id: '4', name: 'Twin Viper', image: require('../assets/gameAssets/Ships/spaceShips_004.png'), description: 'Широкая зона поражения.', price: 8000 },
  { id: '5', name: 'Plasma Guard', image: require('../assets/gameAssets/Ships/spaceShips_005.png'), description: 'Первый серьёзный урон против метеоров 50+.', price: 11000 },
  { id: '6', name: 'Triple Threat', image: require('../assets/gameAssets/Ships/spaceShips_006.png'), description: 'Охватывает почти весь экран.', price: 14000 },
  { id: '7', name: 'Heavy Falcon', image: require('../assets/gameAssets/Ships/spaceShips_007.png'), description: 'Идеален для метеоров 200-300 HP.', price: 17000 },
  { id: '8', name: 'Supernova', image: require('../assets/gameAssets/Ships/spaceShips_008.png'), description: 'Огромная плотность огня.', price: 20000 },
  { id: '9', name: 'Void Reaper', image: require('../assets/gameAssets/Ships/spaceShips_009.png'), description: 'Топовый корабль. Стирает метеор "500" за 4 сек.', price: 23000 },
];

const SHIPS_BY_ID = {};
SHIPS.forEach((s) => { SHIPS_BY_ID[s.id] = s; });

function getCurrentShipInfo(shipId) {
  return SHIPS_BY_ID[shipId] || SHIPS[0];
}

const MISSILE_IMAGES = [
  require('../assets/gameAssets/Missiles/spaceMissiles_001.png'), require('../assets/gameAssets/Missiles/spaceMissiles_002.png'), require('../assets/gameAssets/Missiles/spaceMissiles_003.png'), require('../assets/gameAssets/Missiles/spaceMissiles_004.png'), require('../assets/gameAssets/Missiles/spaceMissiles_005.png'), require('../assets/gameAssets/Missiles/spaceMissiles_006.png'), require('../assets/gameAssets/Missiles/spaceMissiles_007.png'), require('../assets/gameAssets/Missiles/spaceMissiles_008.png'), require('../assets/gameAssets/Missiles/spaceMissiles_009.png'), require('../assets/gameAssets/Missiles/spaceMissiles_010.png'),
  require('../assets/gameAssets/Missiles/spaceMissiles_011.png'), require('../assets/gameAssets/Missiles/spaceMissiles_012.png'), require('../assets/gameAssets/Missiles/spaceMissiles_013.png'), require('../assets/gameAssets/Missiles/spaceMissiles_014.png'), require('../assets/gameAssets/Missiles/spaceMissiles_015.png'), require('../assets/gameAssets/Missiles/spaceMissiles_016.png'), require('../assets/gameAssets/Missiles/spaceMissiles_017.png'), require('../assets/gameAssets/Missiles/spaceMissiles_018.png'), require('../assets/gameAssets/Missiles/spaceMissiles_019.png'), require('../assets/gameAssets/Missiles/spaceMissiles_020.png'),
  require('../assets/gameAssets/Missiles/spaceMissiles_021.png'), require('../assets/gameAssets/Missiles/spaceMissiles_022.png'), require('../assets/gameAssets/Missiles/spaceMissiles_023.png'), require('../assets/gameAssets/Missiles/spaceMissiles_024.png'), require('../assets/gameAssets/Missiles/spaceMissiles_025.png'), require('../assets/gameAssets/Missiles/spaceMissiles_026.png'), require('../assets/gameAssets/Missiles/spaceMissiles_027.png'), require('../assets/gameAssets/Missiles/spaceMissiles_028.png'), require('../assets/gameAssets/Missiles/spaceMissiles_029.png'), require('../assets/gameAssets/Missiles/spaceMissiles_030.png'),
  require('../assets/gameAssets/Missiles/spaceMissiles_031.png'), require('../assets/gameAssets/Missiles/spaceMissiles_032.png'), require('../assets/gameAssets/Missiles/spaceMissiles_033.png'), require('../assets/gameAssets/Missiles/spaceMissiles_034.png'), require('../assets/gameAssets/Missiles/spaceMissiles_035.png'), require('../assets/gameAssets/Missiles/spaceMissiles_036.png'), require('../assets/gameAssets/Missiles/spaceMissiles_037.png'), require('../assets/gameAssets/Missiles/spaceMissiles_038.png'), require('../assets/gameAssets/Missiles/spaceMissiles_039.png'), require('../assets/gameAssets/Missiles/spaceMissiles_040.png'),
];

const MISSILES = MISSILE_IMAGES.map((image, i) => ({
  id: String(i + 1),
  image,
  description: `Снаряд типа ${i + 1}. Улучшенная траектория и урон.`,
  price: 500 + i * 2500,
}));

function ItemCard({ item, isShip }) {
  const showPrice = isShip && item.price === 0;
  const scores = isShip && item.id ? shipStatsToScores(item.id) : null;
  return (
    <View style={styles.card}>
      {isShip && item.name ? <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text> : null}
      <View style={styles.shipImageWrap}>
        <Image source={item.image} style={styles.shipImage} resizeMode="contain" />
      </View>
      {scores != null && (
        <View style={styles.statsWrap}>
          <StatBar label="Урон" value={scores.damage} />
          <StatBar label="Скоростр." value={scores.fireRate} />
          <StatBar label="Пули" value={scores.bullets} />
        </View>
      )}
      <View style={styles.descriptionWrap}>
        <Text style={styles.cardDescription} numberOfLines={2}>{item.description}</Text>
      </View>
      <View style={styles.priceRow}>
        {!showPrice && <Image source={require('../assets/gameAssets/coin.png')} style={styles.priceCoin} resizeMode="contain" />}
        <Text style={styles.priceText}>{showPrice ? 'Бесплатно' : item.price}</Text>
      </View>
    </View>
  );
}

const TAB_SHIP = 'ship';
const TAB_MISSILE = 'missile';

const UPGRADE_COST_BASE = 200;

export default function UpgradesScreen({ onBack, totalCoins, currentShipId = '1', ownedShipIds = ['1'], shipUpgradeLevels = {}, onBuyShip, onSelectShip, onUpgradeShip, onBuyMissile }) {
  const listRef = useRef(null);
  const [tab, setTab] = useState(TAB_SHIP);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedMissileIndex, setSelectedMissileIndex] = useState(0);
  const itemWidth = CARD_WIDTH + CARD_MARGIN * 2;

  const data = tab === TAB_SHIP ? SHIPS : MISSILES;
  const currentIndex = tab === TAB_SHIP ? selectedIndex : selectedMissileIndex;
  const setCurrentIndex = tab === TAB_SHIP ? setSelectedIndex : setSelectedMissileIndex;

  const onScroll = useCallback((e) => {
    const x = e.nativeEvent.contentOffset.x;
    const index = Math.round(x / itemWidth);
    const clamped = Math.max(0, Math.min(index, data.length - 1));
    if (tab === TAB_SHIP) setSelectedIndex(clamped);
    else setSelectedMissileIndex(clamped);
  }, [itemWidth, data.length, tab]);

  const selectedItem = data[currentIndex];
  const isShipOwned = tab === TAB_SHIP && selectedItem && ownedShipIds.includes(selectedItem.id);
  const canBuy = selectedItem && (tab !== TAB_SHIP
    ? (totalCoins ?? 0) >= selectedItem.price
    : isShipOwned ? (currentShipId !== selectedItem.id) : (totalCoins ?? 0) >= selectedItem.price);
  const canSelectShip = tab === TAB_SHIP && selectedItem && isShipOwned && currentShipId !== selectedItem.id;
  const currentShipInfo = getCurrentShipInfo(currentShipId);
  const currentShipLevel = shipUpgradeLevels[currentShipId] ?? 0;
  const upgradeCost = UPGRADE_COST_BASE * (currentShipLevel + 1);
  const canUpgrade = (totalCoins ?? 0) >= upgradeCost;

  const onTabShip = () => {
    if (tab !== TAB_SHIP) {
      setTab(TAB_SHIP);
      setSelectedIndex(0);
      listRef.current?.scrollToOffset({ offset: 0 });
    }
  };
  const onTabMissile = () => {
    if (tab !== TAB_MISSILE) {
      setTab(TAB_MISSILE);
      setSelectedMissileIndex(0);
      listRef.current?.scrollToOffset({ offset: 0 });
    }
  };

  const onBuy = () => {
    if (!selectedItem) return;
    if (tab === TAB_SHIP) {
      if (isShipOwned) {
        if (canSelectShip) onSelectShip?.(selectedItem.id);
      } else {
        if (canBuy) onBuyShip?.(selectedItem);
      }
    } else {
      if (canBuy) onBuyMissile?.(selectedItem);
    }
  };

  const buyButtonText = tab === TAB_SHIP && selectedItem
    ? (isShipOwned
        ? (currentShipId === selectedItem.id ? 'Выбран' : 'Выбрать')
        : (canBuy ? `Купить за ${selectedItem.price}` : 'Недостаточно монет'))
    : (canBuy ? `Купить за ${selectedItem?.price}` : 'Недостаточно монет');
  const buyButtonDisabled = tab === TAB_SHIP && selectedItem && isShipOwned && currentShipId === selectedItem.id;

  return (
    <View style={styles.container}>
      <Pressable style={styles.backButton} onPress={onBack}>
        <Text style={styles.backButtonText}>←</Text>
      </Pressable>
      <Text style={styles.title}>Улучшения</Text>
      <View style={styles.coinRow}>
        <Image source={require('../assets/gameAssets/coin.png')} style={styles.coinIcon} resizeMode="contain" />
        <Text style={styles.coinCount}>{totalCoins ?? 0}</Text>
      </View>
      <View style={styles.tabRow}>
        <Pressable style={[styles.tab, tab === TAB_SHIP && styles.tabActive]} onPress={onTabShip}>
          <Text style={[styles.tabText, tab === TAB_SHIP && styles.tabTextActive]}>Корабль</Text>
        </Pressable>
        <Pressable style={[styles.tab, tab === TAB_MISSILE && styles.tabActive]} onPress={onTabMissile}>
          <Text style={[styles.tabText, tab === TAB_MISSILE && styles.tabTextActive]}>Снаряды</Text>
        </Pressable>
      </View>
      {tab === TAB_SHIP && (
        <View style={styles.currentShipWrap}>
          <Text style={styles.currentShipTitle}>Текущий корабль</Text>
          <View style={styles.currentShipRow}>
            <View style={styles.currentShipImageWrap}>
              <Image source={currentShipInfo.image} style={styles.currentShipImage} resizeMode="contain" />
            </View>
            <View style={styles.currentShipStats}>
              {currentShipInfo.name ? <Text style={styles.currentShipName}>{currentShipInfo.name}</Text> : null}
              <Text style={styles.currentShipDesc} numberOfLines={2}>{currentShipInfo.description}</Text>
              {currentShipId && (() => {
                const s = shipStatsToScores(currentShipId);
                return (
                  <View style={styles.currentShipStatsBars}>
                    <StatBar label="Урон" value={s.damage} />
                    <StatBar label="Скоростр." value={s.fireRate} />
                    <StatBar label="Пули" value={s.bullets} />
                  </View>
                );
              })()}
              <Text style={styles.currentShipUpgrade}>Улучшение: +{currentShipLevel}%</Text>
              <Pressable
                style={[styles.upgradeButton, !canUpgrade && styles.upgradeButtonDisabled]}
                onPress={() => canUpgrade && onUpgradeShip?.()}
                disabled={!canUpgrade}
              >
                <Text style={styles.upgradeButtonText}>
                  {canUpgrade ? `Улучшить +1% за ${upgradeCost}` : `Недостаточно монет (${upgradeCost})`}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
      <View style={styles.carouselWrap}>
        <FlatList
          ref={listRef}
          data={data}
          keyExtractor={(item) => (tab === TAB_SHIP ? 's-' : 'm-') + item.id}
          horizontal
          pagingEnabled={false}
          snapToInterval={itemWidth}
          snapToAlignment="start"
          decelerationRate="fast"
          onScroll={onScroll}
          scrollEventThrottle={32}
          contentContainerStyle={styles.carouselContent}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => <ItemCard item={item} isShip={tab === TAB_SHIP} />}
        />
      </View>
      {selectedItem && (
        <View style={styles.buySection}>
          <Pressable
            style={[styles.buyButton, (!canBuy || buyButtonDisabled) && styles.buyButtonDisabled]}
            onPress={onBuy}
            disabled={buyButtonDisabled || !canBuy}
          >
            <Text style={styles.buyButtonText}>{buyButtonText}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
    paddingTop: 60,
  },
  backButton: {
    position: 'absolute',
    top: 56,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  coinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  coinIcon: {
    width: 32,
    height: 32,
    marginRight: 8,
  },
  coinCount: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  tabRow: {
    flexDirection: 'row',
    alignSelf: 'center',
    marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: '#6366f1',
  },
  tabText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
  currentShipWrap: {
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    marginHorizontal: 20,
  },
  currentShipTitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  currentShipRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currentShipImageWrap: {
    width: 56,
    height: 56,
    marginRight: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentShipImage: {
    width: 52,
    height: 52,
  },
  currentShipStats: {
    flex: 1,
  },
  currentShipName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  currentShipDesc: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    marginBottom: 4,
  },
  currentShipStatsBars: {
    width: '100%',
    marginBottom: 6,
  },
  currentShipUpgrade: {
    color: '#a5b4fc',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  upgradeButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  upgradeButtonDisabled: {
    backgroundColor: 'rgba(99,102,241,0.4)',
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  carouselContent: {
    paddingHorizontal: (SCREEN_WIDTH - CARD_WIDTH) / 2 - CARD_MARGIN,
    paddingBottom: 16,
    alignItems: 'center',
  },
  carouselWrap: {
    flex: 1,
    justifyContent: 'center',
    maxHeight: 280,
  },
  buySection: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  card: {
    width: CARD_WIDTH,
    height: 280,
    marginHorizontal: CARD_MARGIN,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  statsWrap: {
    width: '100%',
    marginBottom: 8,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    width: 56,
  },
  statBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  statBarFill: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 2,
  },
  statValue: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    width: 18,
    textAlign: 'right',
  },
  cardTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  shipImageWrap: {
    width: 88,
    height: 88,
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shipImage: {
    width: 76,
    height: 76,
  },
  descriptionWrap: {
    height: 40,
    marginBottom: 8,
    justifyContent: 'center',
    width: '100%',
  },
  cardDescription: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
  },
  priceCoin: {
    width: 20,
    height: 20,
    marginRight: 6,
  },
  priceText: {
    color: '#fcd34d',
    fontSize: 18,
    fontWeight: '700',
  },
  buyButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 140,
    alignItems: 'center',
  },
  buyButtonDisabled: {
    backgroundColor: 'rgba(99,102,241,0.4)',
  },
  buyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
