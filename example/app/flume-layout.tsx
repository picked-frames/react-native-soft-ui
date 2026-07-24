import { FontAwesome5, Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  CONTENT_SHADOW_MARGIN,
  SoftBackground,
  SoftButton,
  SoftHorizontalSlider,
  SoftCard as SoftRoundedRect,
  SoftText,
  useSoftTheme,
} from 'react-native-soft-ui'
import DemoHeader from './components/DemoHeader/DemoHeader'

export default function FlumeLayout() {
  const { colorFont, colorAccent, colorAccentFont } = useSoftTheme()
  const { width, height } = useWindowDimensions()
  const isLandscape = width > height
  const [playing, setPlaying] = useState(false)
  const togglePlaying = () => setPlaying((prev) => !prev)

  // Shrink the artwork + transport controls in landscape so everything fits in
  // the short viewport.
  const art = isLandscape ? 200 : 320
  const btn = isLandscape ? 76 : 100

  const album = (
    <SoftRoundedRect width={art} height={art} borderRadius={art / 2}>
      <View style={{ margin: 5, overflow: 'hidden', borderRadius: art / 2 }}>
        <Image
          source={require('../assets/img/example_flume.jpg')}
          style={styles.albumArt}
          resizeMode="stretch"
        />
      </View>
    </SoftRoundedRect>
  )

  const info = (
    <>
      <SoftText
        variant="heading"
        style={{ marginTop: isLandscape ? 0 : 20, marginBottom: 6 }}
      >
        Lose it
      </SoftText>
      <SoftText style={{ marginBottom: isLandscape ? 20 : 36 }}>
        Flume ft. Vic Mensa
      </SoftText>
    </>
  )

  const progress = (
    <>
      <View style={styles.timestampContainer}>
        <SoftText style={{ fontSize: 14 }}>1:25</SoftText>
        <SoftText style={{ fontSize: 14 }}>3:46</SoftText>
      </View>
      <View style={styles.sliderContainer}>
        <SoftHorizontalSlider
          accessibilityLabel="Playback position"
          min={0}
          max={226}
          value={85}
        />
      </View>
    </>
  )

  const controls = (
    <View
      style={[
        styles.controls,
        isLandscape && { paddingBottom: 0, marginTop: 20 },
      ]}
    >
      <SoftButton
        accessibilityLabel="Previous track"
        width={btn}
        height={btn}
        borderRadius={btn / 2}
      >
        <FontAwesome5 name="backward" size={20} color={colorFont.toString()} />
      </SoftButton>
      <SoftButton
        accessibilityLabel={playing ? 'Pause' : 'Play'}
        onPress={togglePlaying}
        width={btn}
        height={btn}
        borderRadius={btn / 2}
        color={colorAccent}
      >
        <Ionicons
          name={playing ? 'pause' : 'play'}
          size={20}
          color={colorAccentFont}
        />
      </SoftButton>
      <SoftButton
        accessibilityLabel="Next track"
        width={btn}
        height={btn}
        borderRadius={btn / 2}
      >
        <FontAwesome5 name="forward" size={20} color={colorFont.toString()} />
      </SoftButton>
    </View>
  )

  return (
    <SoftBackground>
      <SafeAreaView
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {isLandscape ? (
          <>
            <View style={{ paddingHorizontal: 32 }}>
              <DemoHeader title="PLAYING NOW" />
            </View>
            <View style={styles.landscapeRow}>
              <View style={styles.albumCol}>{album}</View>
              <View style={styles.controlsCol}>
                {info}
                {progress}
                {controls}
              </View>
            </View>
          </>
        ) : (
          <>
            <DemoHeader title="PLAYING NOW" />
            <View style={styles.content}>
              {album}
              {info}
              {progress}
            </View>
            {controls}
          </>
        )}
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  landscapeRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 32,
    gap: 32,
  },
  albumCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginTop: '5%',
  },
  controlsCol: {
    flex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  albumArt: {
    width: '100%',
    height: '100%',
    transform: [{ scale: 1.2 }],
  },
  sliderContainer: {
    width: '100%',
  },
  timestampContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 8,
    paddingHorizontal: CONTENT_SHADOW_MARGIN,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingBottom: 40,
  },
})
