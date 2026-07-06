import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftSplitVerticalSlider from '../components/SoftSliders/SoftSplitVerticalSlider'
import SoftText from '../components/SoftText/SoftText'

export default function DemoSplitVerticalSlider() {
  const [pitch, setPitch] = useState(0)
  const [pan, setPan] = useState(0)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Split Vertical Slider" />
        <View style={styles.content}>
          <View style={styles.example}>
            <SoftText variant="bold">PITCH</SoftText>
            <View style={styles.sliderContainer}>
              <SoftSplitVerticalSlider
                accessibilityLabel="Pitch"
                value={pitch}
                onValueChange={setPitch}
                min={-20}
                max={20}
                thumbVariant="long"
              />
            </View>
            <SoftText variant="subtext">
              {pitch >= 0 ? '+' : ''}{pitch.toFixed(1)}
            </SoftText>
          </View>

          <View style={styles.example}>
            <SoftText variant="bold">PAN</SoftText>
            <View style={styles.sliderContainer}>
              <SoftSplitVerticalSlider
                accessibilityLabel="Pan"
                value={pan}
                onValueChange={setPan}
                min={-100}
                max={100}
                thumbVariant="long"
              />
            </View>
            <SoftText variant="subtext">
              {pan >= 0 ? '+' : ''}{pan.toFixed(0)}
            </SoftText>
          </View>
        </View>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  example: {
    gap: 8,
    flex: 1,
    alignItems: 'center',
  },
  sliderContainer: {
    flex: 1,
  },
})
