import { ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftSwitch from '../components/SoftSwitch/SoftSwitch'
import { useState } from 'react'

export default function DemoSwitch() {
  const [value, setValue] = useState(false)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Switch" />
        <ScrollView contentContainerStyle={styles.content}>
          <SoftSwitch value={value} onValueChange={() => setValue(prev => !prev)} />
          <SoftSwitch disabled value={value} onValueChange={() => setValue(prev => !prev)} />
          <SoftSwitch variant={'minimal'} value={value} onValueChange={() => setValue(prev => !prev)} />
          <SoftSwitch variant={'minimal'} disabled value={value} onValueChange={() => setValue(prev => !prev)} />
        </ScrollView>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    gap: 24,
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    marginTop: 8,
  },
})
