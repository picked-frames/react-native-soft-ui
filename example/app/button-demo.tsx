import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  getMinimallyCompliant,
  SoftBackground,
  SoftButton,
  SoftChip,
  SoftText,
  SoftThemeScope,
} from 'react-native-soft-ui'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'

export default function DemoButton() {
  const [disabled, setDisabled] = useState(false)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Soft Button" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <SoftButton height={80} width={260}>
              <SoftText>Custom dimensions</SoftText>
            </SoftButton>
            <SoftButton onPress={() => setDisabled((prev) => !prev)}>
              <SoftText>Toggle Disabled</SoftText>
            </SoftButton>
            <SoftButton disabled={disabled}>
              <SoftText>Disabled</SoftText>
            </SoftButton>
            <SoftText variant="bold">Theme scope — one-off colour</SoftText>
            <SoftThemeScope override={{ colorAccent: '#e04a4a' }}>
              <View style={{ width: '100%', gap: 16, alignItems: 'center' }}>
                <SoftButton fullWidth pulse>
                  <SoftText>Red-accent scope (pulse)</SoftText>
                </SoftButton>
                <SoftChip label="Selected" selected onPress={() => {}} />
              </View>
            </SoftThemeScope>
            <SoftThemeScope override={{ colorAccent: '#2fa36b' }}>
              <SoftChip
                label="Green-accent scope"
                selected
                onPress={() => {}}
              />
            </SoftThemeScope>
            <SoftButton fullWidth color={'red'}>
              <SoftText
                variant={'bold'}
                style={{ color: getMinimallyCompliant('white', 'red') }}
              >
                Danger
              </SoftText>
            </SoftButton>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <SoftButton fullWidth>
                  <SoftText>{'Left'}</SoftText>
                </SoftButton>
              </View>
              <View style={{ flex: 1 }}>
                <SoftButton fullWidth>
                  <SoftText>{'Right'}</SoftText>
                </SoftButton>
              </View>
            </View>
            <SoftButton fullWidth pulse>
              <SoftText>Pulse</SoftText>
            </SoftButton>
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
    flexGrow: 1,
    paddingTop: 32,
  },
  label: {
    fontSize: 16,
    marginTop: 8,
  },
})
