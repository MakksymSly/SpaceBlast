import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { METEOR_WIDTH, METEOR_HEIGHT } from '../constants';

const METEOR_IMAGES = [
  require('../../assets/gameAssets/Meteors/spaceMeteors_001.png'),
  require('../../assets/gameAssets/Meteors/spaceMeteors_002.png'),
  require('../../assets/gameAssets/Meteors/spaceMeteors_003.png'),
  require('../../assets/gameAssets/Meteors/spaceMeteors_004.png'),
];

export default function MeteorRenderer({ x = 0, y = 0, health = 1, imageIndex = 0, width, height }) {
  const w = width ?? METEOR_WIDTH;
  const h = height ?? METEOR_HEIGHT;
  const source = METEOR_IMAGES[imageIndex % METEOR_IMAGES.length];
  const fontSize = Math.max(12, Math.min(28, Math.round(14 + (w / 48) * 10)));
  return (
    <View style={[styles.wrap, { left: x, top: y, width: w, height: h }]}>
      <Image source={source} style={[styles.image, { width: w, height: h }]} resizeMode="contain" />
      <View style={styles.numberWrap}>
        <Text style={[styles.number, { fontSize }]}>{health}</Text>
      </View>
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
  image: {},
  numberWrap: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  number: {
    color: '#fff',
    fontWeight: '800',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
