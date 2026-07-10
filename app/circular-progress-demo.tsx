import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftButton from '../components/SoftButton/SoftButton'
import SoftCircularProgress from '../components/SoftCircularProgress/SoftCircularProgress'
import SoftText from '../components/SoftText/SoftText'

export default function DemoCircularProgress() {
  const [p, setP] = useState(0.68)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Circular Progress" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.row}>
              <SoftCircularProgress value={p} accessibilityLabel="Upload">
                <SoftText variant="heading">{Math.round(p * 100)}%</SoftText>
              </SoftCircularProgress>
              <SoftCircularProgress value={0.33} size={100} thickness={12} />
            </View>

            <SoftButton
              fullWidth
              height={56}
              onPress={() => setP((x) => (x >= 1 ? 0 : Math.round((x + 0.15) * 100) / 100))}
            >
              <SoftText>Advance</SoftText>
            </SoftButton>

            <SoftText variant="bold" style={{ textAlign: 'center' }}>
              Indeterminate
            </SoftText>
            <View style={styles.row}>
              <SoftCircularProgress indeterminate size={90} accessibilityLabel="Loading" />
            </View>
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 28, paddingTop: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
})
