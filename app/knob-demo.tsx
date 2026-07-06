import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftKnob from '../components/SoftKnob/SoftKnob'
import SoftText from '../components/SoftText/SoftText'

export default function DemoKnob() {
  const [brightness, setBrightness] = useState(6)
  const [volume, setVolume] = useState(3)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Knob" />
        <View style={styles.content}>
          <View style={styles.example}>
            <SoftKnob
              value={brightness}
              onValueChange={setBrightness}
              ticks={13}
              litTicks
              accessibilityLabel="Brightness"
            />
            <SoftText variant="subtext">Brightness: {brightness} / 12</SoftText>
          </View>

          <View style={styles.example}>
            <SoftKnob
              value={volume}
              onValueChange={setVolume}
              ticks={6}
              size={140}
              variant="handle"
              accessibilityLabel="Volume"
            />
            <SoftText variant="subtext">Volume: {volume} / 5</SoftText>
          </View>
        </View>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 24,
  },
  example: {
    alignItems: 'center',
    gap: 16,
  },
})
