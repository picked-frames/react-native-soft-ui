import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  CONTENT_SHADOW_MARGIN,
  SoftBackground,
  SoftTabs,
  SoftText,
} from 'react-native-soft-ui'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'

export default function DemoTabs() {
  const [main, setMain] = useState('home')
  const [view, setView] = useState('grid')
  const [num, setNum] = useState('one')

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Tabs" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <SoftText variant="bold" style={styles.label}>
              Icon + label (accent fill)
            </SoftText>
            <SoftTabs
              value={main}
              onValueChange={setMain}
              fillSelected
              tabs={[
                {
                  key: 'home',
                  label: 'Home',
                  icon: (c) => <Ionicons name="home" size={17} color={c} />,
                },
                {
                  key: 'activity',
                  label: 'Activity',
                  icon: (c) => <Ionicons name="pulse" size={17} color={c} />,
                },
                {
                  key: 'profile',
                  label: 'Profile',
                  icon: (c) => <Ionicons name="person" size={17} color={c} />,
                },
              ]}
            />

            <SoftText variant="bold" style={styles.label}>
              Icon only
            </SoftText>
            <SoftTabs
              value={view}
              onValueChange={setView}
              tabs={[
                {
                  key: 'grid',
                  accessibilityLabel: 'Grid',
                  icon: (c) => <Ionicons name="grid" size={18} color={c} />,
                },
                {
                  key: 'list',
                  accessibilityLabel: 'List',
                  icon: (c) => <Ionicons name="list" size={18} color={c} />,
                },
                {
                  key: 'map',
                  accessibilityLabel: 'Map',
                  icon: (c) => <Ionicons name="map" size={18} color={c} />,
                },
              ]}
            />

            <SoftText variant="bold" style={styles.label}>
              Text only
            </SoftText>
            <SoftTabs
              value={num}
              onValueChange={setNum}
              tabs={[
                { key: 'one', label: 'One' },
                { key: 'two', label: 'Two' },
                { key: 'three', label: 'Three' },
              ]}
            />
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
