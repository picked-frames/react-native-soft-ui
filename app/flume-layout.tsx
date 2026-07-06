import { FontAwesome5, Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftButton from '../components/SoftButton/SoftButton'
import SoftRoundedRect from '../components/SoftCard/SoftCard'
import SoftHorizontalSlider from '../components/SoftSliders/SoftHorizontalSlider'
import SoftText from '../components/SoftText/SoftText'
import { useSoftTheme } from '../theming/hooks/useSoftTheme'
import { getMinimallyCompliant } from '../theming/util/colors'

export default function FlumeLayout() {
  const { colorFont, colorAccent, colorRoot } = useSoftTheme()
  const [playing, setPlaying] = useState(false)
  const togglePlaying = () => {
    setPlaying((prev) => !prev)
  }

  return (
    <SoftBackground>
      <SafeAreaView
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <DemoHeader title="PLAYING NOW" />
        <View style={styles.content}>
          <SoftRoundedRect width={320} height={320} borderRadius={160}>
            <View style={styles.imageContainer}>
              <Image
                source={require('../assets/img/example_flume.jpg')}
                style={styles.albumArt}
                resizeMode={'stretch'}
              />
            </View>
          </SoftRoundedRect>
          <SoftText
            variant={'heading'}
            style={{ marginTop: 20, marginBottom: 6 }}
          >
            Lose it
          </SoftText>
          <SoftText style={{ marginBottom: 36 }}>Flume ft. Vic Mensa</SoftText>
          <View style={styles.timestampContainer}>
            <SoftText style={{ fontSize: 14 }}>{'1:25'}</SoftText>
            <SoftText style={{ fontSize: 14 }}>{'3:46'}</SoftText>
          </View>
          <View style={styles.sliderContainer}>
            <SoftHorizontalSlider accessibilityLabel="Playback position" min={0} max={100} value={65}/>
          </View>
        </View>
        <View style={styles.controls}>
          <SoftButton
            accessibilityLabel="Previous track"
            width={100}
            height={100}
            borderRadius={50}
          >
            <FontAwesome5
              name="backward"
              size={24}
              color={colorFont.toString()}
            />
          </SoftButton>
          <SoftButton
            accessibilityLabel={playing ? 'Pause' : 'Play'}
            onPress={togglePlaying}
            width={100}
            height={100}
            borderRadius={50}
            color={colorAccent}
          >
            <Ionicons
              name={playing ? 'pause' : 'play'}
              size={24}
              color={colorRoot}
              // color={getMinimallyCompliant(
              //   'white',
              //   colorAccent,
              //   4.5
              // ).toString()}
            />
          </SoftButton>
          <SoftButton
            accessibilityLabel="Next track"
            width={100}
            height={100}
            borderRadius={50}
          >
            <FontAwesome5
              name={'forward'}
              size={24}
              color={colorFont.toString()}
            />
          </SoftButton>
        </View>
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
  imageContainer: {
    margin: 5,
    overflow: 'hidden',
    borderRadius: 160,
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
    paddingHorizontal: 30,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingBottom: 40,
  },
})
