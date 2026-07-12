import { useState } from 'react'
import { ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SoftBackground, SoftSwitch } from 'react-native-soft-ui'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'

export default function DemoSwitch() {
  const [value, setValue] = useState(false)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Switch" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <SoftSwitch
              accessibilityLabel="Sound enabled"
              value={value}
              onValueChange={() => setValue((prev) => !prev)}
            />
            <SoftSwitch
              accessibilityLabel="Sound enabled (disabled example)"
              disabled
              value={value}
              onValueChange={() => setValue((prev) => !prev)}
            />
            <SoftSwitch
              accessibilityLabel="Sound enabled (custom glow)"
              onGlowColor="#3ddc84"
              offGlowColor="#ff5a5a"
              value={value}
              onValueChange={() => setValue((prev) => !prev)}
            />
            <SoftSwitch
              accessibilityLabel="Sound enabled (minimal)"
              variant={'minimal'}
              value={value}
              onValueChange={() => setValue((prev) => !prev)}
            />
            <SoftSwitch
              accessibilityLabel="Sound enabled (minimal, disabled)"
              variant={'minimal'}
              disabled
              value={value}
              onValueChange={() => setValue((prev) => !prev)}
            />
            <SoftSwitch
              accessibilityLabel="Sound enabled (rectangular)"
              variant={'rectangular'}
              value={value}
              onValueChange={() => setValue((prev) => !prev)}
            />
            <SoftSwitch
              accessibilityLabel="Sound enabled (rectangular, disabled)"
              variant={'rectangular'}
              disabled
              value={value}
              onValueChange={() => setValue((prev) => !prev)}
            />
            <SoftSwitch
              accessibilityLabel="Sound enabled (custom glow)"
              variant={'rectangular'}
              onGlowColor="#3ddc84"
              offGlowColor="#ff5a5a"
              value={value}
              onValueChange={() => setValue((prev) => !prev)}
            />
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    gap: 24,
    alignItems: 'center',
    paddingTop: 32,
  },
  label: {
    fontSize: 16,
    marginTop: 8,
  },
})
