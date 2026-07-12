import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SoftBackground, SoftCheckbox, SoftText } from 'react-native-soft-ui'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'

export default function DemoCheckbox() {
  const [value, setValue] = useState(false)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Checkbox" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 8,
                marginTop: 20,
              }}
            >
              <SoftText style={{ flexWrap: 'wrap', flexShrink: 1 }}>
                Here is some text the user is agreeing to, long enough to wrap
                like most disclaimers
              </SoftText>
              <SoftCheckbox
                accessibilityLabel="Agree to terms"
                checked={value}
                onValueChange={setValue}
              />
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 8,
                marginTop: 20,
              }}
            >
              <SoftText
                style={{ flexWrap: 'wrap', flexShrink: 1, opacity: 0.6 }}
              >
                Here is some text the user is agreeing to, long enough to wrap
                like most disclaimers
              </SoftText>
              <SoftCheckbox
                accessibilityLabel="Agree to terms (disabled example)"
                disabled
                checked={value}
                onValueChange={setValue}
              />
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
    alignItems: 'center',
    paddingTop: 32,
  },
  label: {
    fontSize: 16,
    marginTop: 8,
  },
})
