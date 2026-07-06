import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftTabs from '../components/SoftTabs/SoftTabs'
import SoftText from '../components/SoftText/SoftText'
import { CONTENT_SHADOW_MARGIN } from '../theming/constants'

export default function DemoTabs() {
  const [main, setMain] = useState('home')
  const [view, setView] = useState('grid')

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Tabs" />
        <ScrollView contentContainerStyle={styles.content}>
          <SoftText variant="bold" style={styles.label}>
            Icon + label
          </SoftText>
          <SoftTabs
            value={main}
            onValueChange={setMain}
            tabs={[
              { key: 'home', label: 'Home', icon: (c) => <Ionicons name="home" size={17} color={c} /> },
              { key: 'activity', label: 'Activity', icon: (c) => <Ionicons name="pulse" size={17} color={c} /> },
              { key: 'profile', label: 'Profile', icon: (c) => <Ionicons name="person" size={17} color={c} /> },
            ]}
          />

          <SoftText variant="bold" style={styles.label}>
            Icon only
          </SoftText>
          <SoftTabs
            value={view}
            onValueChange={setView}
            tabs={[
              { key: 'grid', accessibilityLabel: 'Grid', icon: (c) => <Ionicons name="grid" size={18} color={c} /> },
              { key: 'list', accessibilityLabel: 'List', icon: (c) => <Ionicons name="list" size={18} color={c} /> },
              { key: 'map', accessibilityLabel: 'Map', icon: (c) => <Ionicons name="map" size={18} color={c} /> },
            ]}
          />

          <SoftText variant="bold" style={styles.label}>
            Text only
          </SoftText>
          <SoftTabs
            value={main}
            onValueChange={setMain}
            tabs={[
              { key: 'home', label: 'One' },
              { key: 'activity', label: 'Two' },
              { key: 'profile', label: 'Three' },
            ]}
          />

          <View style={{ height: 20 }} />
        </ScrollView>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 14 },
  label: { marginLeft: CONTENT_SHADOW_MARGIN },
})
