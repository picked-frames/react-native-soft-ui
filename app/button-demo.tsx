import { ScrollView, StyleSheet, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftButton from '../components/SoftButton/SoftButton'
import SoftText from '../components/SoftText/SoftText'
import { useSoftTheme } from '../theming/hooks/useSoftTheme'
import { useState } from 'react'
import { getMinimallyCompliant } from '../theming/util/colors'

export default function DemoButton() {
  const [disabled, setDisabled] = useState(false)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Soft Button" />
        <ScrollView contentContainerStyle={styles.content}>
          <SoftButton height={80} width={260}>
            <SoftText>Custom dimensions</SoftText>
          </SoftButton>
          <SoftButton onPress={() => setDisabled(prev => !prev)}>
            <SoftText>Toggle Disabled</SoftText>
          </SoftButton>
          <SoftButton disabled={disabled}>
            <SoftText>Disabled</SoftText>
          </SoftButton>
          <SoftButton fullWidth height={200}>
            <SoftText>Placeholder</SoftText>
          </SoftButton>
          <SoftButton fullWidth height={200}>
            <SoftText>Placeholder</SoftText>
          </SoftButton>
          <SoftButton fullWidth height={200}>
            <SoftText>Placeholder</SoftText>
          </SoftButton>
          <SoftButton fullWidth height={200}>
            <SoftText>Placeholder</SoftText>
          </SoftButton>
          <SoftButton fullWidth height={200}>
            <SoftText>Placeholder</SoftText>
          </SoftButton>
          <SoftButton fullWidth color={'red'}>
            <SoftText variant={'bold'} style={{ color: getMinimallyCompliant('white', 'red') }}>Danger</SoftText>
          </SoftButton>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <SoftButton fullWidth><SoftText>{'Left'}</SoftText></SoftButton>
            </View>
            <View style={{ flex: 1 }}>
              <SoftButton fullWidth><SoftText>{'Right'}</SoftText></SoftButton>
            </View>
          </View>
          <SoftButton fullWidth pulse>
            <SoftText>Pulse</SoftText>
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
    flex: 1,
  },
  label: {
    fontSize: 16,
    marginTop: 8,
  },
})
