import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftCard from '../components/SoftCard/SoftCard'
import SoftText from '../components/SoftText/SoftText'

export default function DemoSoftCard() {
  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Soft Card" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <SoftText variant="bold" style={styles.label}>
              Small Square
            </SoftText>
            <SoftCard width={100} height={100} borderRadius={20}>
              <View style={styles.inner}>
                <SoftText>100x100</SoftText>
              </View>
            </SoftCard>

            <SoftText variant="bold" style={styles.label}>
              Rectangle
            </SoftText>
            <SoftCard width={200} height={120} borderRadius={30}>
              <View style={styles.inner}>
                <SoftText>200x120</SoftText>
              </View>
            </SoftCard>

            <SoftText variant="bold" style={styles.label}>
              Circle
            </SoftText>
            <SoftCard width={150} height={150} borderRadius={75}>
              <View style={styles.inner}>
                <SoftText>r=75</SoftText>
              </View>
            </SoftCard>

            <SoftText variant="bold" style={styles.label}>
              Rounded Rectangle
            </SoftText>
            <SoftCard width={280} height={100} borderRadius={50}>
              <View style={styles.inner}>
                <SoftText>280x100</SoftText>
              </View>
            </SoftCard>

            <SoftText variant="bold" style={styles.label}>
              Inset
            </SoftText>
            <SoftCard width={280} height={100} borderRadius={50} inset>
              <View style={styles.inner}>
                <SoftText>280x100</SoftText>
              </View>
            </SoftCard>

            <SoftText variant="bold" style={styles.label}>
              Combination
            </SoftText>
            <SoftCard width={240} height={240} borderRadius={60}>
              <View style={styles.inner}>
                <SoftCard
                  width={120}
                  height={120}
                  borderRadius={30}
                  inset
                ></SoftCard>
              </View>
            </SoftCard>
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
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
