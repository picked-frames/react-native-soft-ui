import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftRadioGroup from '../components/SoftRadioGroup/SoftRadioGroup'
import SoftRadioButton from '../components/SoftRadioButton/SoftRadioButton'
import SoftText from '../components/SoftText/SoftText'

const OPTIONS = [
  { value: 'standard', label: 'Standard' },
  { value: 'express', label: 'Express' },
  { value: 'overnight', label: 'Overnight' },
  { value: 'sameDay', label: 'Same-day' },
]

export default function DemoRadio() {
  const [shipping, setShipping] = useState('standard')

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="RadioButton + RadioGroup" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <SoftText variant="bold" style={styles.heading}>
              Shipping speed
            </SoftText>
            <View style={styles.radioContainer}>
              <SoftRadioGroup
                value={shipping}
                onValueChange={(v) => setShipping(String(v))}
                gap={16}
              >
                {OPTIONS.map((o) => (
                  <View key={o.value} style={styles.radioItem}>
                    <SoftText style={styles.radioLabel}>{o.label}</SoftText>
                    <SoftRadioButton value={o.value} accessibilityLabel={o.label} />
                  </View>
                ))}
              </SoftRadioGroup>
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
    gap: 24,
    paddingTop: 32,
  },
  heading: {
    alignSelf: 'flex-end',
  },
  radioContainer: {
    alignItems: 'flex-end',
    gap: 16,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
  },
  radioLabel: {
    fontSize: 16,
  },
})
