import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const BULLET_WIDTH = 16;
const BULLET_HEIGHT = 32;
const BULLET_IMAGE = require('../../assets/gameAssets/Missiles/spaceMissiles_016.png');

export default function BulletBatchRenderer({ bullets = [] }) {
  return (
    <View style={styles.container} pointerEvents="none">
      {bullets.map((b, i) => (
        <Image
          key={i}
          source={BULLET_IMAGE}
          style={[styles.bullet, { left: b.x, top: b.y }]}
          resizeMode="contain"
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  bullet: {
    position: 'absolute',
    width: BULLET_WIDTH,
    height: BULLET_HEIGHT,
  },
});
