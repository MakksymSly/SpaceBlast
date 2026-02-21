import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { COIN_SIZE } from '../constants';

export default function CoinRenderer({ x = 0, y = 0 }) {
  return (
    <View style={[styles.wrap, { left: x, top: y, width: COIN_SIZE, height: COIN_SIZE }]}>
      <Image
        source={require('../../assets/gameAssets/coin.png')}
        style={styles.image}
        resizeMode="contain"
      />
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
    width: COIN_SIZE,
    height: COIN_SIZE,
  },
});
