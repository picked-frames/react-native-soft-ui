import { Ionicons } from '@expo/vector-icons'
import { ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftButton from '../components/SoftButton/SoftButton'
import SoftText from '../components/SoftText/SoftText'
import { useSoftTheme } from '../theming/hooks/useSoftTheme'
import { useState } from 'react'
import { getMinimallyCompliant } from '../theming/util/colors'

export default function DemoButton() {
  const { colorFont, colorAccent } = useSoftTheme()
  const [disabled, setDisabled] = useState(false)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Soft Button" />
        <ScrollView contentContainerStyle={styles.content}>
          <SoftButton onPress={() => setDisabled(prev => !prev)} width={140} height={80} cornerRadius={20}>
            <SoftText>Toggle</SoftText>
          </SoftButton>
          <SoftButton disabled={disabled} width={140} height={80} cornerRadius={20}>
            <SoftText>Default 1</SoftText>
          </SoftButton>
          <SoftButton pulse width={140} height={80} cornerRadius={20}>
            <SoftText>Pulse</SoftText>
          </SoftButton>
          {/* Danger button, red */}
          <SoftButton color={'red'} width={140} height={80} cornerRadius={20}>
            <SoftText variant={'bold'} style={{ color: getMinimallyCompliant(colorFont, 'red') }}>Danger</SoftText>
          </SoftButton>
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
