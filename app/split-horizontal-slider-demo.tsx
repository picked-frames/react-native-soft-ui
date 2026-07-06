import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftSplitHorizontalSlider from '../components/SoftSliders/SoftSplitHorizontalSlider'
import SoftText from '../components/SoftText/SoftText'

export default function DemoSplitHorizontalSlider() {
  const [pitch, setPitch] = useState(0)
  const [pan, setPan] = useState(0)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Split Horizontal Slider" />
        <View style={styles.content}>
          <View style={styles.example}>
            <SoftText variant="bold">PITCH</SoftText>
            <View style={styles.sliderContainer}>
              <SoftSplitHorizontalSlider
                accessibilityLabel="Pitch"
                value={pitch}
                onValueChange={setPitch}
                min={-20}
                max={20}
              />
            </View>
            <SoftText variant="subtext">
              {pitch >= 0 ? '+' : ''}{pitch.toFixed(1)}
            </SoftText>
          </View>

          <View style={styles.example}>
            <SoftText variant="bold">PAN</SoftText>
            <View style={styles.sliderContainer}>
              <SoftSplitHorizontalSlider
                accessibilityLabel="Pan"
                value={pan}
                onValueChange={setPan}
                min={-100}
                max={100}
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
    padding: 20,
    gap: 32,
  },
  example: {
    gap: 12,
  },
  sliderContainer: {
    width: '100%',
  },
})
