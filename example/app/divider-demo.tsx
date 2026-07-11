import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'
import { SoftBackground } from 'react-native-soft-ui'
import { SoftDivider } from 'react-native-soft-ui'
import { SoftText } from 'react-native-soft-ui'

export default function DemoDivider() {
  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Divider" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <SoftText>Raised (default)</SoftText>
            <SoftDivider />

            <SoftText>Inset (groove)</SoftText>
            <SoftDivider inset />

            <SoftText>Thick</SoftText>
            <SoftDivider thickness={24} />

            <SoftText>Vertical</SoftText>
            <View style={styles.row}>
              <View style={styles.col}>
                <SoftText variant="subtext">Left column</SoftText>
              </View>
              <SoftDivider orientation="vertical" />
              <View style={styles.col}>
                <SoftText variant="subtext">Right column</SoftText>
              </View>
            </View>
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 20, paddingTop: 32 },
  row: { flexDirection: 'row', height: 120, alignItems: 'center', gap: 20 },
  col: { flex: 1, alignItems: 'center' },
})
