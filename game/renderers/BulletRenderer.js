import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const BULLET_WIDTH = 16;
const BULLET_HEIGHT = 32;

export default function BulletRenderer({ x = 0, y = 0 }) {
  return (
    <View style={[styles.wrap, { left: x, top: y, width: BULLET_WIDTH, height: BULLET_HEIGHT }]}>
      <Image
        source={require('../../assets/gameAssets/Missiles/spaceMissiles_016.png')}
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
    width: BULLET_WIDTH,
    height: BULLET_HEIGHT,
  },
});
