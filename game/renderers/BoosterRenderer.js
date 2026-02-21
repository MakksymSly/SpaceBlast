import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { BOOSTER_SIZE } from '../constants';

const BOOSTER_IMAGES = {
  multiShot: require('../../assets/gameAssets/Missiles/spaceMissiles_001.png'),
  freeze: require('../../assets/gameAssets/Missiles/spaceMissiles_002.png'),
  fastShot: require('../../assets/gameAssets/Missiles/spaceMissiles_003.png'),
};

export default function BoosterRenderer({ x = 0, y = 0, boosterType = 'multiShot', coinMultiplierValue = 2 }) {
  if (boosterType === 'coinMultiplier') {
    return (
      <View style={[styles.wrap, styles.coinMultWrap, { left: x, top: y, width: BOOSTER_SIZE, height: BOOSTER_SIZE }]}>
        <Text style={styles.coinMultText}>{coinMultiplierValue}x</Text>
      </View>
    );
  }
  const source = BOOSTER_IMAGES[boosterType] ?? BOOSTER_IMAGES.multiShot;
  return (
    <View style={[styles.wrap, { left: x, top: y, width: BOOSTER_SIZE, height: BOOSTER_SIZE }]}>
      <Image source={source} style={styles.image} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0,
  },
  image: {
    width: BOOSTER_SIZE,
    height: BOOSTER_SIZE,
  },
  coinMultWrap: {
    backgroundColor: 'rgba(234,179,8,0.9)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coinMultText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '800',
  },
});
