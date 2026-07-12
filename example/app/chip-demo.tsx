import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  SMALL_CONTENT_SHADOW_MARGIN,
  SoftBackground,
  SoftChip,
  SoftText,
  useSoftTheme,
} from 'react-native-soft-ui'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'

const FILTERS = ['React', 'Expo', 'Skia', 'Reanimated']

export default function DemoChip() {
  const { colorFont } = useSoftTheme()
  const [selected, setSelected] = useState<string[]>(['Skia'])
  const [tags, setTags] = useState(['Design', 'Motion', 'Neumorphism'])

  const toggle = (k: string) =>
    setSelected((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))

  const [iconSel, setIconSel] = useState<string[]>(['Verified'])
  const toggleIcon = (k: string) =>
    setIconSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Chip" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
            <SoftText variant="bold" style={styles.label}>
              Filter — fill (accent)
            </SoftText>
            <View style={styles.wrap}>
              {FILTERS.map((k) => (
                <SoftChip
                  key={`f-${k}`}
                  label={k}
                  selected={selected.includes(k)}
                  onPress={() => toggle(k)}
                  selectedVariant="fill"
                />
              ))}
            </View>

            <SoftText variant="bold" style={styles.label}>
              Filter — inset (soft)
            </SoftText>
            <View style={styles.wrap}>
              {FILTERS.map((k) => (
                <SoftChip
                  key={`i-${k}`}
                  label={k}
                  selected={selected.includes(k)}
                  onPress={() => toggle(k)}
                  selectedVariant="inset"
                />
              ))}
            </View>

            <SoftText variant="bold" style={styles.label}>
              With icon — fill (accent)
            </SoftText>
            <View style={styles.wrap}>
              <SoftChip
                label="Starred"
                selected={iconSel.includes('Starred')}
                onPress={() => toggleIcon('Starred')}
                selectedVariant="fill"
                icon={(c) => <Ionicons name="star" size={13} color={c} />}
              />
              <SoftChip
                label="Verified"
                selected={iconSel.includes('Verified')}
                onPress={() => toggleIcon('Verified')}
                selectedVariant="fill"
                icon={(c) => (
                  <Ionicons name="shield-checkmark" size={13} color={c} />
                )}
              />
            </View>

            <SoftText variant="bold" style={styles.label}>
              With icon — inset (soft)
            </SoftText>
            <View style={styles.wrap}>
              <SoftChip
                label="Starred"
                selected={iconSel.includes('Starred')}
                onPress={() => toggleIcon('Starred')}
                selectedVariant="inset"
                icon={(c) => <Ionicons name="star" size={13} color={c} />}
              />
              <SoftChip
                label="Verified"
                selected={iconSel.includes('Verified')}
                onPress={() => toggleIcon('Verified')}
                selectedVariant="inset"
                icon={(c) => (
                  <Ionicons name="shield-checkmark" size={13} color={c} />
                )}
              />
            </View>

            <SoftText variant="bold" style={styles.label}>
              Removable
            </SoftText>
            <View style={styles.wrap}>
              {tags.map((t) => (
                <SoftChip
                  key={t}
                  label={t}
                  onRemove={() => setTags((x) => x.filter((y) => y !== t))}
                />
              ))}
              {tags.length === 0 && (
                <SoftText
                  variant="subtext"
                  style={{ color: colorFont.toString() }}
                >
                  All removed.
                </SoftText>
              )}
            </View>
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 14, paddingTop: 32 },
  label: { marginLeft: SMALL_CONTENT_SHADOW_MARGIN },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
})
