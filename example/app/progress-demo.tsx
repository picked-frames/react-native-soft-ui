import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  SMALL_CONTENT_SHADOW_MARGIN,
  SoftBackground,
  SoftButton,
  SoftProgress,
  SoftText,
} from 'react-native-soft-ui'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'

export default function DemoProgress() {
  const [p, setP] = useState(0.4)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Progress" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <SoftText variant="bold" style={styles.label}>
              Determinate
            </SoftText>
            <SoftProgress value={0.25} accessibilityLabel="Download A" />
            <SoftProgress value={0.6} accessibilityLabel="Download B" />
            <SoftProgress value={0.9} accessibilityLabel="Download C" />

            <SoftText variant="bold" style={styles.label}>
              Interactive: {Math.round(p * 100)}%
            </SoftText>
            <SoftProgress value={p} accessibilityLabel="Adjustable" />
            <SoftButton
              fullWidth
              height={56}
              onPress={() =>
                setP((x) => (x >= 1 ? 0 : Math.round((x + 0.2) * 10) / 10))
              }
            >
              <SoftText>Advance</SoftText>
            </SoftButton>

            <SoftText variant="bold" style={styles.label}>
              Indeterminate
            </SoftText>
            <SoftProgress indeterminate accessibilityLabel="Working" />

            <SoftText variant="bold" style={styles.label}>
              Vertical
            </SoftText>
            <View style={styles.verticalRow}>
              <SoftProgress
                orientation="vertical"
                value={0.7}
                accessibilityLabel="Vertical A"
              />
              <SoftProgress
                orientation="vertical"
                value={0.35}
                accessibilityLabel="Vertical B"
              />
              <SoftProgress
                orientation="vertical"
                indeterminate
                accessibilityLabel="Vertical loading"
              />
            </View>
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 18, paddingTop: 32 },
  label: { marginLeft: SMALL_CONTENT_SHADOW_MARGIN },
  verticalRow: {
    flexDirection: 'row',
    height: 170,
    gap: 28,
    justifyContent: 'center',
  },
})
