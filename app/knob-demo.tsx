import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftKnob from '../components/SoftKnob/SoftKnob'
import SoftText from '../components/SoftText/SoftText'
import { useSoftTheme } from '../theming/hooks/useSoftTheme'

export default function DemoKnob() {
  const [brightness, setBrightness] = useState(6)
  const [volume, setVolume] = useState(3)
  const [mode, setMode] = useState(0)
  const { colorFont } = useSoftTheme()
  const icon = colorFont.toString()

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
              value={mode}
              onValueChange={setMode}
              ticks={2}
              showTicks
              size={150}
              variant="handle"
              startAngle={-45}
              endAngle={45}
              tickContent={[
                <Ionicons key="sun" name="sunny" size={20} color={icon} />,
                <Ionicons key="moon" name="moon" size={18} color={icon} />,
              ]}
              accessibilityLabel="Appearance mode"
            />
            <SoftText variant="subtext">Mode: {mode === 0 ? 'Light' : 'Dark'}</SoftText>
          </View>
          <View style={styles.example}>
            <SoftKnob
              value={volume}
              onValueChange={setVolume}
              ticks={100}
              size={130}
              variant="dimple"
              tickContent={{ 0: 'MIN', 99: 'MAX' }}
              accessibilityLabel="Volume"
            />
            <SoftText variant="subtext">Volume: {volume} / 100</SoftText>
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
