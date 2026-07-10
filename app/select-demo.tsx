import { useState } from 'react'
import { ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftSelect from '../components/SoftSelect/SoftSelect'
import SoftText from '../components/SoftText/SoftText'
import { CONTENT_SHADOW_MARGIN } from '../theming/constants'

const FRUITS = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
  { label: 'Dragonfruit', value: 'dragonfruit' },
  { label: 'Elderberry', value: 'elderberry' },
]

const VEGETABLES = [
  { label: 'Artichoke', value: 'artichoke' },
  { label: 'Broccoli', value: 'broccoli' },
  { label: 'Carrot', value: 'carrot' },
  { label: 'Daikon', value: 'daikon' },
  { label: 'Eggplant', value: 'eggplant' },
]

const LOREM_SHORT =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Praesent commodo cursus magna.'

const LOREM_LONG =
  'Sed posuere consectetur est at lobortis. Cras mattis consectetur purus sit amet fermentum. Maecenas faucibus mollis interdum. Nullam quis risus eget urna mollis ornare vel eu leo. Donec ullamcorper nulla non metus auctor fringilla. Vestibulum id ligula porta felis euismod semper. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Duis mollis, est non commodo luctus.'

export default function DemoSelect() {
  const [fruit, setFruit] = useState<string | number>()
  const [veg, setVeg] = useState<string | number>()

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Select" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <SoftText variant="bold" style={styles.label}>
              Fruit
            </SoftText>
            <SoftSelect
              options={FRUITS}
              value={fruit}
              onValueChange={setFruit}
              placeholder="Pick a fruit"
              accessibilityLabel="Fruit"
            />

            <SoftText style={styles.paragraph}>{LOREM_SHORT}</SoftText>
            <SoftText variant="subtext" style={styles.paragraph}>
              {LOREM_LONG}
            </SoftText>
            <SoftText variant="subtext" style={styles.paragraph}>
              {LOREM_LONG}
            </SoftText>

            {/* Near the bottom of the screen: the panel should flip above. */}
            <SoftText variant="bold" style={styles.label}>
              Vegetable (bottom — panel flips up)
            </SoftText>
            <SoftSelect
              options={VEGETABLES}
              value={veg}
              onValueChange={setVeg}
              placeholder="Pick a vegetable"
              accessibilityLabel="Vegetable"
            />
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 16, paddingTop: 32 },
  label: { marginLeft: CONTENT_SHADOW_MARGIN },
  paragraph: { marginHorizontal: CONTENT_SHADOW_MARGIN, marginTop: 8, lineHeight: 22 },
})
