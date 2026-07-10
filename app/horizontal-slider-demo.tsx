import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftHorizontalSlider from '../components/SoftSliders/SoftHorizontalSlider'
import SoftText from '../components/SoftText/SoftText'

export default function DemoHorizontalSlider() {
  const [value1, setValue1] = useState(0)
  const [value2, setValue2] = useState(75)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Horizontal Slider" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.example}>
              <SoftText variant="bold">
                Basic Slider
              </SoftText>
              <SoftText variant="subtext">Value: {value1.toFixed(2)}</SoftText>
              <View style={styles.sliderContainer}>
                <SoftHorizontalSlider accessibilityLabel="Basic slider" value={value1} onValueChange={setValue1} />
              </View>
            </View>

            <View style={styles.example}>
              <SoftText variant="bold">
                Range 0-100
              </SoftText>
              <SoftText variant="subtext">Value: {value2.toFixed(0)}</SoftText>
              <View style={styles.sliderContainer}>
                <SoftHorizontalSlider
                  accessibilityLabel="Range 0 to 100"
                  value={value2}
                  onValueChange={setValue2}
                  min={0}
                  max={100}
                  thumbVariant="long"
                />
              </View>
            </View>
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    gap: 32,
    paddingTop: 32,
  },
  example: {
    gap: 12,
  },
  sliderContainer: {
    width: '100%',
  },
})
