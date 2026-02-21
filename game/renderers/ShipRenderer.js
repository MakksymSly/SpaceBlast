import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const SHIP_WIDTH = 70;
const SHIP_HEIGHT = 70;
const SHIP_BOTTOM = 80;

const SHIP_IMAGES = {
  '1': require('../../assets/gameAssets/Ships/spaceShips_001.png'),
  '2': require('../../assets/gameAssets/Ships/spaceShips_002.png'),
  '3': require('../../assets/gameAssets/Ships/spaceShips_003.png'),
  '4': require('../../assets/gameAssets/Ships/spaceShips_004.png'),
  '5': require('../../assets/gameAssets/Ships/spaceShips_005.png'),
  '6': require('../../assets/gameAssets/Ships/spaceShips_006.png'),
  '7': require('../../assets/gameAssets/Ships/spaceShips_007.png'),
  '8': require('../../assets/gameAssets/Ships/spaceShips_008.png'),
  '9': require('../../assets/gameAssets/Ships/spaceShips_009.png'),
};

export default function ShipRenderer({ x = 0, width = SHIP_WIDTH, height = SHIP_HEIGHT, layout, shipId = '1' }) {
  const lineTop = layout
    ? layout.height - SHIP_BOTTOM - SHIP_HEIGHT + 0.25 * SHIP_HEIGHT
    : null;
  const screenWidth = layout?.width ?? 0;
  const source = SHIP_IMAGES[shipId] ?? SHIP_IMAGES['1'];

  return (
    <>
      {screenWidth > 0 && lineTop != null && (
        <View
          style={[
            styles.redLineFull,
            { left: 0, width: screenWidth, top: lineTop },
          ]}
        />
      )}
      <View style={[styles.wrap, { left: x, bottom: SHIP_BOTTOM, width, height }]}>
        <Image
          source={source}
          style={styles.image}
          resizeMode="contain"
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  image: {
    width: SHIP_WIDTH,
    height: SHIP_HEIGHT,
  },
  redLineFull: {
    position: 'absolute',
    height: 2,
    backgroundColor: '#e00',
    
    zIndex: 1,
  },
});
