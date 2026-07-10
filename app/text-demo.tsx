import { ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftText from '../components/SoftText/SoftText'

export default function DemoText() {
  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Text" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <SoftText variant="heading">Heading Lorem ipsum dolor, sit amet consectetur adipisicing elit. Earum sed cumque veritatis aliquid provident eum error ut excepturi blanditiis quis.</SoftText>
            <SoftText variant="bold">Bold Lorem ipsum dolor, sit amet consectetur adipisicing elit. Earum sed cumque veritatis aliquid provident eum error ut excepturi blanditiis quis.</SoftText>
            <SoftText variant="italic">Italic Lorem ipsum dolor, sit amet consectetur adipisicing elit. Earum sed cumque veritatis aliquid provident eum error ut excepturi blanditiis quis.</SoftText>
            <SoftText variant="normal">Normal Lorem ipsum dolor, sit amet consectetur adipisicing elit. Earum sed cumque veritatis aliquid provident eum error ut excepturi blanditiis quis.</SoftText>
            <SoftText variant="subtext">Subtext Lorem ipsum dolor, sit amet consectetur adipisicing elit. Earum sed cumque veritatis aliquid provident eum error ut excepturi blanditiis quis.</SoftText>
            <SoftText variant="caption">Caption Lorem ipsum dolor, sit amet consectetur adipisicing elit. Earum sed cumque veritatis aliquid provident eum error ut excepturi blanditiis quis.</SoftText>
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 24,
    paddingTop: 32,
  },
})
