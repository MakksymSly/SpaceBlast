import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Pressable, Image, Modal } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import GameScreen from './screens/GameScreen';
import UpgradesScreen from './screens/UpgradesScreen';

const STORAGE_KEY = '@SpaceBlast/totalCoins';
const STORAGE_KEY_SHIP = '@SpaceBlast/currentShipId';
const STORAGE_KEY_UPGRADES = '@SpaceBlast/shipUpgradeLevels';
const STORAGE_KEY_OWNED_SHIPS = '@SpaceBlast/ownedShipIds';

export default function App() {
  const [screen, setScreen] = useState('start');
  const [totalCoins, setTotalCoins] = useState(0);
  const [currentShipId, setCurrentShipId] = useState('1');
  const [shipUpgradeLevels, setShipUpgradeLevels] = useState({});
  const [ownedShipIds, setOwnedShipIds] = useState(['1']);
  const [devVisible, setDevVisible] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      const n = parseInt(v, 10);
      if (!Number.isNaN(n)) setTotalCoins(n);
    });
    AsyncStorage.getItem(STORAGE_KEY_SHIP).then((v) => {
      if (v != null && v !== '') setCurrentShipId(v);
    });
    AsyncStorage.getItem(STORAGE_KEY_UPGRADES).then((v) => {
      try {
        const obj = JSON.parse(v);
        if (obj != null && typeof obj === 'object') setShipUpgradeLevels(obj);
      } catch (_) {}
    });
    AsyncStorage.getItem(STORAGE_KEY_OWNED_SHIPS).then((v) => {
      try {
        const arr = JSON.parse(v);
        if (Array.isArray(arr) && arr.length > 0) setOwnedShipIds(arr);
      } catch (_) {}
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, String(totalCoins));
  }, [totalCoins]);
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY_SHIP, currentShipId);
  }, [currentShipId]);
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY_UPGRADES, JSON.stringify(shipUpgradeLevels));
  }, [shipUpgradeLevels]);
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY_OWNED_SHIPS, JSON.stringify(ownedShipIds));
  }, [ownedShipIds]);

  const onStart = () => {
    setScreen('game');
  };

  if (screen === 'game') {
    return (
      <SafeAreaProvider>
        <GameScreen
          onBack={() => setScreen('start')}
          onCoinCaught={(amount = 1) => setTotalCoins((c) => c + amount)}
          currentShipId={currentShipId}
          shipUpgradeLevel={shipUpgradeLevels[currentShipId] ?? 0}
        />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  if (screen === 'upgrades') {
    return (
      <SafeAreaProvider>
        <UpgradesScreen
          onBack={() => setScreen('start')}
          totalCoins={totalCoins}
          currentShipId={currentShipId}
          ownedShipIds={ownedShipIds}
          shipUpgradeLevels={shipUpgradeLevels}
          onBuyShip={(item) => {
            if (ownedShipIds.includes(item.id)) return;
            const canAfford = item.price === 0 || (totalCoins ?? 0) >= item.price;
            if (canAfford) {
              if (item.price > 0) setTotalCoins((c) => c - item.price);
              setOwnedShipIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
              setCurrentShipId(item.id);
            }
          }}
          onSelectShip={(id) => {
            if (ownedShipIds.includes(id)) setCurrentShipId(id);
          }}
          onUpgradeShip={() => {
            const level = shipUpgradeLevels[currentShipId] ?? 0;
            const cost = 200 * (level + 1);
            if ((totalCoins ?? 0) >= cost) {
              setTotalCoins((c) => c - cost);
              setShipUpgradeLevels((prev) => ({ ...prev, [currentShipId]: level + 1 }));
            }
          }}
          onBuyMissile={(item) => {}}
        />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.totalCoins}>
          <Image
            source={require('./assets/gameAssets/coin.png')}
            style={styles.totalCoinsIcon}
            resizeMode="contain"
          />
          <Text style={styles.totalCoinsText}>{totalCoins}</Text>
        </View>
        <Text style={styles.title}>SpaceBlast</Text>
        <Pressable style={styles.button} onPress={onStart}>
          <Text style={styles.buttonText}>Начать</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.buttonSecondary]} onPress={() => setScreen('upgrades')}>
          <Text style={styles.buttonText}>Улучшения</Text>
        </Pressable>
        <Pressable style={styles.devButton} onPress={() => setDevVisible(true)}>
          <Text style={styles.devButtonText}>Dev</Text>
        </Pressable>
        <Modal visible={devVisible} transparent animationType="fade">
          <Pressable style={styles.devOverlay} onPress={() => setDevVisible(false)}>
            <Pressable style={styles.devPanel} onPress={() => {}}>
              <Text style={styles.devTitle}>Dev</Text>
              <Pressable style={styles.devAction} onPress={() => { setTotalCoins((c) => c + 1000); setDevVisible(false); }}>
                <Text style={styles.devActionText}>+1000 монет</Text>
              </Pressable>
              <Pressable style={styles.devAction} onPress={() => { setTotalCoins((c) => c + 10000); setDevVisible(false); }}>
                <Text style={styles.devActionText}>+10000 монет</Text>
              </Pressable>
              <Pressable style={[styles.devAction, styles.devActionDanger]} onPress={() => { setTotalCoins(0); setDevVisible(false); }}>
                <Text style={styles.devActionText}>Сбросить монеты</Text>
              </Pressable>
              <Pressable style={styles.devAction} onPress={() => setDevVisible(false)}>
                <Text style={styles.devActionText}>Закрыть</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
        <StatusBar style="light" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalCoins: {
    position: 'absolute',
    top: 56,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalCoinsIcon: {
    width: 32,
    height: 32,
    marginRight: 8,
  },
  totalCoinsText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  title: {
    fontSize: 42,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 48,
    letterSpacing: 2,
  },
  button: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 12,
  },
  buttonSecondary: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginTop: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  devButton: {
    position: 'absolute',
    bottom: 32,
    left: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(100,100,100,0.5)',
    borderRadius: 8,
  },
  devButtonText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
  },
  devOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  devPanel: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 20,
    minWidth: 220,
  },
  devTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  devAction: {
    backgroundColor: '#6366f1',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 10,
  },
  devActionDanger: {
    backgroundColor: '#b91c1c',
  },
  devActionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
