import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftInput from '../components/SoftInput/SoftInput'
import SoftText from '../components/SoftText/SoftText'
import { CONTENT_SHADOW_MARGIN } from '../theming/constants'

export default function DemoInput() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Input" />
        <ScrollFade>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <View>
              <SoftText variant="bold" style={styles.label}>
                Name
              </SoftText>
              <SoftInput
                value={name}
                onChangeText={setName}
                placeholder="Jane Doe"
                accessibilityLabel="Name"
              />
            </View>

            <View>
              <SoftText variant="bold" style={styles.label}>
                Email
              </SoftText>
              <SoftInput
                value={email}
                onChangeText={setEmail}
                placeholder="jane@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                accessibilityLabel="Email"
              />
            </View>

            <View>
              <SoftText variant="bold" style={styles.label}>
                Password
              </SoftText>
              <SoftInput
                value={pw}
                onChangeText={setPw}
                placeholder="••••••••"
                secureTextEntry
                accessibilityLabel="Password"
              />
            </View>

            <SoftText variant="subtext" style={styles.label}>
              Tap a field — the ring turns accent when focused.
            </SoftText>
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 14, paddingTop: 32 },
  label: { marginLeft: CONTENT_SHADOW_MARGIN },
})
