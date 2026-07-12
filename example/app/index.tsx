import { type Href, router } from 'expo-router'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  SHADOW_OFFSET,
  SoftBackground,
  SoftButton,
  SoftText,
} from 'react-native-soft-ui'
import ScrollFade from './components/ScrollFade/ScrollFade'

function MenuSection({
  title,
  items,
}: {
  title: string
  items: { label: string; route: string }[]
}) {
  return (
    <View style={styles.section}>
      <SoftText variant="bold" style={styles.sectionTitle}>
        {title}
      </SoftText>
      {items.map((item) => (
        <View key={item.route} style={styles.menuItem}>
          <SoftButton
            accessibilityLabel={`Go to ${item.label} demo`}
            onPress={() => router.push(item.route as Href)}
            fullWidth
            height={80}
            borderRadius={16}
          >
            <SoftText>{item.label}</SoftText>
          </SoftButton>
        </View>
      ))}
    </View>
  )
}

export default function Index() {
  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <SoftText variant={'heading'}>Soft UI Demo</SoftText>
        </View>
        <ScrollFade fade={32}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <MenuSection
              title="Layout Examples"
              items={[
                { label: 'Flume', route: '/flume-layout' },
                { label: 'Amped', route: '/amped-layout' },
                { label: 'Form', route: '/form-layout' },
                { label: 'GitProj', route: '/gitproj-layout' },
                { label: 'Fitness', route: '/fitness-layout' },
              ]}
            />
            <MenuSection
              title="Components"
              items={[
                { label: 'SoftText', route: '/text-demo' },
                { label: 'SoftButton', route: '/button-demo' },
                { label: 'SoftCard', route: '/card-demo' },
                { label: 'SoftGlassCard', route: '/glass-card-demo' },
                { label: 'SoftVerticalSlider', route: '/vertical-slider-demo' },
                {
                  label: 'SoftSplitVerticalSlider',
                  route: '/split-vertical-slider-demo',
                },
                {
                  label: 'SoftHorizontalSlider',
                  route: '/horizontal-slider-demo',
                },
                {
                  label: 'SoftSplitHorizontalSlider',
                  route: '/split-horizontal-slider-demo',
                },
                { label: 'SoftSwitch', route: '/switch-demo' },
                { label: 'SoftCheckbox', route: '/checkbox-demo' },
                { label: 'SoftRadio', route: '/radio-demo' },
                { label: 'SoftKnob', route: '/knob-demo' },
                { label: 'SoftChip', route: '/chip-demo' },
                { label: 'SoftDivider', route: '/divider-demo' },
                { label: 'SoftProgress', route: '/progress-demo' },
                {
                  label: 'SoftCircularProgress',
                  route: '/circular-progress-demo',
                },
                { label: 'SoftTabs', route: '/tabs-demo' },
                { label: 'SoftInput', route: '/input-demo' },
                { label: 'SoftSelect', route: '/select-demo' },
              ]}
            />
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    // Clear the top fade band (ScrollFade fade={32}) so the first item is fully
    // opaque when scrolled all the way up.
    paddingTop: 32,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 8,
    marginHorizontal: SHADOW_OFFSET,
  },
  menuItem: {
    marginBottom: 12,
  },
})
