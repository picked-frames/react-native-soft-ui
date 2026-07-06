import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftVerticalSlider from '../components/SoftSliders/SoftVerticalSlider'
import SoftText from '../components/SoftText/SoftText'

export default function DemoVerticalSlider() {
  const [value1, setValue1] = useState(0)
  const [value2, setValue2] = useState(75)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Vertical Slider" />
        <View style={styles.content}>
          <View style={styles.example}>
            <SoftText variant="bold">
              Basic Slider
            </SoftText>
            <View style={styles.sliderContainer}>
              <SoftVerticalSlider accessibilityLabel="Basic slider" value={value1} onValueChange={setValue1} />
            </View>
            <SoftText variant={'subtext'}>Value: {value1.toFixed(2)}</SoftText>
          </View>

          <View style={styles.example}>
            <SoftText variant="bold">
              Range 0-100
            </SoftText>
            <View style={styles.sliderContainer}>
              <SoftVerticalSlider
                accessibilityLabel="Range 0 to 100"
                value={value2}
                onValueChange={setValue2}
                min={0}
                max={100}
              />
            </View>
            <SoftText variant={'subtext'}>Value: {value2.toFixed(0)}</SoftText>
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
