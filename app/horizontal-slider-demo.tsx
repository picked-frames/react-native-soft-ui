import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftHorizontalSlider from '../components/SoftSliders/SoftHorizontalSlider'
import SoftText from '../components/SoftText/SoftText'

export default function DemoHorizontalSlider() {
  const [value1, setValue1] = useState(0)
  const [value2, setValue2] = useState(75)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="SoftHorizontalSlider" />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.example}>
            <SoftText variant="bold" style={styles.label}>
              Basic Slider
            </SoftText>
            <SoftText style={styles.value}>Value: {value1.toFixed(2)}</SoftText>
            <View style={styles.sliderContainer}>
              <SoftHorizontalSlider value={value1} onValueChange={setValue1} />
            </View>
          </View>

          <View style={styles.example}>
            <SoftText variant="bold" style={styles.label}>
              Range 0-100
            </SoftText>
            <SoftText style={styles.value}>Value: {value2.toFixed(0)}</SoftText>
            <View style={styles.sliderContainer}>
              <SoftHorizontalSlider
                value={value2}
                onValueChange={setValue2}
                min={0}
                max={100}
              />
            </View>
          </View>
        </ScrollView>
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
  label: {
    fontSize: 16,
  },
  value: {
    fontSize: 14,
    opacity: 0.7,
  },
  sliderContainer: {
    width: '100%',
  },
})
