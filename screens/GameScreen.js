import { useMemo, useState, useEffect } from 'react';
import { StyleSheet, Text, View, Pressable, Modal, Image } from 'react-native';
import { GameEngine } from 'react-native-game-engine';
import ShipRenderer from '../game/renderers/ShipRenderer';
import BulletBatchRenderer from '../game/renderers/BulletBatchRenderer';
import { getShipStats } from '../game/shipStats';
import { shipMovement } from '../game/systems/shipMovement';
import { bulletSpawn } from '../game/systems/bulletSpawn';
import { bulletMovement } from '../game/systems/bulletMovement';
import { syncBulletBatch } from '../game/systems/syncBulletBatch';
import { meteorSpawn } from '../game/systems/meteorSpawn';
import { meteorMovement } from '../game/systems/meteorMovement';
import { collision } from '../game/systems/collision';
import { gameOver } from '../game/systems/gameOver';
import { coinMovement } from '../game/systems/coinMovement';
import { boosterMovement } from '../game/systems/boosterMovement';

function getInitialEntities(currentShipId = '1', shipUpgradeLevel = 0) {
  const stats = getShipStats(currentShipId);
  return {
    player: {
      x: 0,
      initialXSet: false,
      controlledByTouchId: null,
      renderer: ShipRenderer,
      shipId: currentShipId,
      upgradeLevel: shipUpgradeLevel,
      shipDamage: stats.damage,
      shipFireIntervalMs: stats.fireIntervalMs,
      shipBulletOffsets: stats.bulletOffsets,
    },
    gameState: {
      startTime: null,
      lastMeteorSpawn: 0,
      meteorCounter: 0,
      gameOverTriggered: false,
      meteorKillCount: 0,
      coinCounter: 0,
      boosterCounter: 0,
    },
    bulletBatch: {
      bullets: [],
      renderer: BulletBatchRenderer,
    },
  };
}

const MULTI_SHOT_DURATION_MS = 30000;
const FREEZE_DURATION_MS = 15000;
const FAST_SHOT_DURATION_MS = 20000;
const COIN_MULTIPLIER_DURATION_MS = 30000;

function useBoosterTimer(endTime, durationMs) {
  const [remaining, setRemaining] = useState(0);
  useEffect(() => {
    if (endTime == null) return;
    const interval = setInterval(() => {
      const r = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setRemaining(r);
      if (r <= 0) return;
    }, 200);
    return () => clearInterval(interval);
  }, [endTime]);
  return remaining;
}

export default function GameScreen({ onBack, onCoinCaught, currentShipId = '1', shipUpgradeLevel = 0 }) {
  const [gameOverVisible, setGameOverVisible] = useState(false);
  const [restartKey, setRestartKey] = useState(0);
  const [coins, setCoins] = useState(0);
  const [multiShotEndTime, setMultiShotEndTime] = useState(null);
  const [freezeEndTime, setFreezeEndTime] = useState(null);
  const [fastShotEndTime, setFastShotEndTime] = useState(null);
  const [coinMultEndTime, setCoinMultEndTime] = useState(null);
  const [coinMultValue, setCoinMultValue] = useState(2);
  const entities = useMemo(() => getInitialEntities(currentShipId, shipUpgradeLevel), [restartKey, currentShipId, shipUpgradeLevel]);

  const multiShotRemaining = useBoosterTimer(multiShotEndTime, MULTI_SHOT_DURATION_MS);
  const freezeRemaining = useBoosterTimer(freezeEndTime, FREEZE_DURATION_MS);
  const fastShotRemaining = useBoosterTimer(fastShotEndTime, FAST_SHOT_DURATION_MS);
  const coinMultRemaining = useBoosterTimer(coinMultEndTime, COIN_MULTIPLIER_DURATION_MS);

  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now();
      if (multiShotEndTime != null && now >= multiShotEndTime) setMultiShotEndTime(null);
      if (freezeEndTime != null && now >= freezeEndTime) setFreezeEndTime(null);
      if (fastShotEndTime != null && now >= fastShotEndTime) setFastShotEndTime(null);
      if (coinMultEndTime != null && now >= coinMultEndTime) setCoinMultEndTime(null);
    }, 500);
    return () => clearInterval(t);
  }, [multiShotEndTime, freezeEndTime, fastShotEndTime, coinMultEndTime]);

  const handleEvent = (e) => {
    if (e.type === 'game-over') setGameOverVisible(true);
    if (e.type === 'coin-caught') {
      const count = e.count ?? 1;
      setCoins((c) => c + count);
      onCoinCaught?.(count);
    }
    if (e.type === 'booster-collected') {
      if (e.boosterType === 'multiShot') {
        setMultiShotEndTime(Date.now() + MULTI_SHOT_DURATION_MS);
      } else if (e.boosterType === 'freeze') {
        setFreezeEndTime(Date.now() + FREEZE_DURATION_MS);
      } else if (e.boosterType === 'fastShot') {
        setFastShotEndTime(Date.now() + FAST_SHOT_DURATION_MS);
      } else if (e.boosterType === 'coinMultiplier') {
        setCoinMultValue(e.value ?? 2);
        setCoinMultEndTime(Date.now() + COIN_MULTIPLIER_DURATION_MS);
      }
    }
  };

  const handleRestart = () => {
    setGameOverVisible(false);
    setCoins(0);
    setMultiShotEndTime(null);
    setFreezeEndTime(null);
    setFastShotEndTime(null);
    setCoinMultEndTime(null);
    setRestartKey((k) => k + 1);
  };

  return (
    <View style={styles.container}>
      <GameEngine
        key={restartKey}
        style={styles.engine}
        systems={[shipMovement, bulletMovement, bulletSpawn, meteorSpawn, meteorMovement, collision, syncBulletBatch, coinMovement, boosterMovement, gameOver]}
        entities={entities}
        running={!gameOverVisible}
        onEvent={handleEvent}
      >
        <Pressable style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>
        <View style={styles.coinScore}>
          <Image source={require('../assets/gameAssets/coin.png')} style={styles.coinIcon} resizeMode="contain" />
          <Text style={styles.coinScoreText}>{coins}</Text>
        </View>
        <View style={styles.boosterTimers}>
          {multiShotEndTime != null && multiShotRemaining > 0 && (
            <Text style={styles.boosterTimerText}>Multi 3x: {multiShotRemaining}s</Text>
          )}
          {freezeEndTime != null && freezeRemaining > 0 && (
            <Text style={[styles.boosterTimerText, styles.boosterTimerFreeze]}>Freeze: {freezeRemaining}s</Text>
          )}
          {fastShotEndTime != null && fastShotRemaining > 0 && (
            <Text style={[styles.boosterTimerText, styles.boosterTimerFast]}>Fast: {fastShotRemaining}s</Text>
          )}
          {coinMultEndTime != null && coinMultRemaining > 0 && (
            <Text style={[styles.boosterTimerText, styles.boosterTimerCoin]}>{coinMultValue}x coins: {coinMultRemaining}s</Text>
          )}
        </View>
      </GameEngine>

      <Modal visible={gameOverVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Игра окончена</Text>
            <Pressable style={styles.modalButton} onPress={onBack}>
              <Text style={styles.modalButtonText}>Меню</Text>
            </Pressable>
            <Pressable style={[styles.modalButton, styles.modalButtonPrimary]} onPress={handleRestart}>
              <Text style={styles.modalButtonText}>Заново</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  engine: {
    flex: 1,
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
  coinScore: {
    position: 'absolute',
    top: 56,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  coinIcon: {
    width: 32,
    height: 32,
    marginRight: 8,
  },
  coinScoreText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  boosterTimers: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  boosterTimerText: {
    color: '#a5f3fc',
    fontSize: 14,
    fontWeight: '700',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 2,
  },
  boosterTimerFreeze: { color: '#93c5fd' },
  boosterTimerFast: { color: '#fde047' },
  boosterTimerCoin: { color: '#fcd34d' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    backgroundColor: '#1a1f38',
    borderRadius: 16,
    padding: 32,
    minWidth: 280,
    alignItems: 'center',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 24,
  },
  modalButton: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginTop: 12,
  },
  modalButtonPrimary: {
    backgroundColor: '#6366f1',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
