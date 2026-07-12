import { Ionicons, Octicons } from '@expo/vector-icons'
import { useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  BlurTargetView,
  CONTENT_SHADOW_MARGIN,
  SoftBackground,
  SoftButton,
  SoftCard,
  SoftChip,
  SoftDivider,
  SoftGlassCard,
  SoftProgress,
  SoftText,
  SoftThemeScope,
  useSoftTheme,
} from 'react-native-soft-ui'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'

const ADDITIONS = '#22c55e'
const DELETIONS = '#ef4444'

const PULLS = [
  {
    id: 152,
    title: 'Draw SoftBackground with Skia to sync theme repaints',
    additions: 96,
    deletions: 20,
  },
  {
    id: 149,
    title: 'Content-size SoftCard when height is undefined',
    additions: 41,
    deletions: 9,
  },
  {
    id: 146,
    title: 'Add Form, Fitness, and Git Project demos',
    additions: 812,
    deletions: 5,
  },
]

const ISSUES = [
  {
    id: 142,
    title: 'Glass card renders gray after rotation',
    labels: ['bug', 'ios'],
  },
  {
    id: 138,
    title: 'Add prewarm hook to reduce first-mount jank',
    labels: ['enhancement'],
  },
  {
    id: 131,
    title: 'Document theming + SoftThemeScope',
    labels: ['docs', 'good first issue'],
  },
  {
    id: 128,
    title: 'Landscape layout for player screens',
    labels: ['enhancement', 'ui'],
  },
]

const FILTERS = ['Open', 'Closed', 'Assigned to me', 'Has label']

// Neumorphic Soft components only read as neumorphic on a SoftBackground, so for
// this demo anything inside the GlassCard drawer (except SoftText) and any
// floating element is plain flat design instead.

function FlatFab({
  color,
  iconColor,
  onPress,
}: {
  color: string
  iconColor: string
  onPress: () => void
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Filter issues"
      onPress={onPress}
      style={({ pressed }) => [
        styles.flatFab,
        { backgroundColor: color, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <Ionicons name="filter" size={22} color={iconColor} />
    </Pressable>
  )
}

function FlatChip({
  label,
  selected,
  onPress,
  accent,
  accentFont,
  font,
}: {
  label: string
  selected: boolean
  onPress: () => void
  accent: string
  accentFont: string
  font: string
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.flatChip,
        selected
          ? { backgroundColor: accent, borderColor: accent }
          : {
              backgroundColor: 'rgba(127,127,127,0.14)',
              borderColor: 'rgba(127,127,127,0.30)',
            },
      ]}
    >
      <SoftText
        variant="subtext"
        style={{ color: selected ? accentFont : font, fontSize: 14 }}
      >
        {label}
      </SoftText>
    </Pressable>
  )
}

function FlatButton({
  label,
  onPress,
  color,
  labelColor,
}: {
  label: string
  onPress: () => void
  color: string
  labelColor: string
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.flatButton,
        { backgroundColor: color, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <SoftText style={{ color: labelColor }}>{label}</SoftText>
    </Pressable>
  )
}

export default function GitProjLayout() {
  const { colorFont, colorAccent, colorAccentFont } = useSoftTheme()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerHeight, setDrawerHeight] = useState(0)
  const [filters, setFilters] = useState<string[]>(['Open'])
  // The content the glass drawer blurs. A sibling of the drawer (not an
  // ancestor), so it's a valid Android blur target.
  const blurTarget = useRef<View>(null)

  const toggleFilter = (f: string) =>
    setFilters((s) => (s.includes(f) ? s.filter((x) => x !== f) : [...s, f]))

  return (
    <View style={{ flex: 1 }}>
      {/* The drawer blurs this target (a sibling of the drawer). SoftBackground
          lives INSIDE the target so the blur's backing is the themed gradient —
          otherwise Android fills the transparent gaps with white. */}
      <BlurTargetView ref={blurTarget} style={{ flex: 1 }}>
        <SoftBackground>
          <SafeAreaView style={{ flex: 1 }}>
            <DemoHeader title="Git Project" />
            <ScrollFade>
              <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.cardInner}>
                  <View style={styles.repoTitleRow}>
                    <Octicons
                      name="repo"
                      size={18}
                      color={colorAccent.toString()}
                    />
                    <SoftText
                      variant="bold"
                      style={{ textDecorationLine: 'underline' }}
                    >
                      picked-frames / react-native-soft-ui
                    </SoftText>
                  </View>
                  <SoftText
                    variant="subtext"
                    style={styles.muted}
                    numberOfLines={2}
                  >
                    A neumorphic component library for React Native, built on
                    Skia.
                  </SoftText>
                  <View style={styles.chipRow}>
                    <SoftChip label="TypeScript" />
                    <SoftChip label="MIT" />
                    <SoftChip
                      label="128"
                      icon={(c) => <Ionicons name="star" size={12} color={c} />}
                    />
                  </View>
                </View>

                <View style={styles.cardInner}>
                  <View style={styles.spaceBetween}>
                    <SoftText>Milestone · v0.1.0</SoftText>
                    <SoftText variant="subtext" style={styles.muted}>
                      14 / 20 closed
                    </SoftText>
                  </View>
                  <SoftProgress
                    accessibilityLabel="Milestone progress"
                    value={0.7}
                  />
                </View>

                <SoftDivider />

                <View style={[styles.spaceBetween, styles.shadowPadding]}>
                  <SoftText variant="bold" style={styles.sectionTitle}>
                    Pull requests
                  </SoftText>
                  <SoftText variant="subtext" style={styles.muted}>
                    {PULLS.length}
                  </SoftText>
                </View>

                {PULLS.map((pr) => (
                  <SoftCard key={pr.id} fullWidth borderRadius={16}>
                    <View style={styles.cardInner}>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'flex-start',
                          gap: 8,
                        }}
                      >
                        <View style={{ flex: 4, gap: 4 }}>
                          <View style={[styles.idRow, styles.muted]}>
                            <Octicons
                              name="git-pull-request"
                              size={13}
                              color={colorAccent.toString()}
                            />
                            <SoftText variant="subtext">#{pr.id}</SoftText>
                          </View>
                          <SoftText style={styles.issueTitle}>
                            {pr.title}
                          </SoftText>
                        </View>
                        <View style={{ flexShrink: 1 }}>
                          <SoftButton
                            accessibilityLabel="Open pull request"
                            borderRadius={8}
                            onPress={() => {}}
                          >
                            <Ionicons
                              name="logo-octocat"
                              size={16}
                              color={colorFont.toString()}
                            />
                          </SoftButton>
                        </View>
                      </View>
                      <SoftDivider inset thickness={2} />
                      <View style={styles.issueMetaRow}>
                        <View style={styles.issueNumberCol} />
                        <View style={styles.chipCol}>
                          <SoftThemeScope override={{ colorAccent: ADDITIONS }}>
                            <SoftChip
                              label={`+${pr.additions}`}
                              selected
                              selectedVariant="inset"
                            />
                          </SoftThemeScope>
                          <SoftThemeScope override={{ colorAccent: DELETIONS }}>
                            <SoftChip
                              label={`-${pr.deletions}`}
                              selected
                              selectedVariant="inset"
                            />
                          </SoftThemeScope>
                        </View>
                      </View>
                    </View>
                  </SoftCard>
                ))}

                <SoftDivider />

                <View style={[styles.spaceBetween, styles.shadowPadding]}>
                  <SoftText variant="bold" style={styles.sectionTitle}>
                    Open issues
                  </SoftText>
                  <SoftText variant="subtext" style={styles.muted}>
                    {ISSUES.length}
                  </SoftText>
                </View>

                {ISSUES.map((issue) => (
                  <SoftCard key={issue.id} fullWidth borderRadius={16}>
                    <View style={styles.cardInner}>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'flex-start',
                          gap: 8,
                        }}
                      >
                        <View style={{ flex: 4 }}>
                          <View style={[styles.idRow, styles.muted]}>
                            <Octicons
                              name="issue-opened"
                              size={13}
                              color={colorAccent.toString()}
                            />
                            <SoftText variant="subtext">#{issue.id}</SoftText>
                          </View>
                          <SoftText style={styles.issueTitle}>
                            {issue.title}
                          </SoftText>
                        </View>
                        <View style={{ flexShrink: 1 }}>
                          <SoftButton
                            accessibilityLabel="Open issue"
                            borderRadius={8}
                            onPress={() => {}}
                          >
                            <Ionicons
                              name="logo-octocat"
                              size={16}
                              color={colorFont.toString()}
                            />
                          </SoftButton>
                        </View>
                      </View>
                      <SoftDivider inset thickness={2} />
                      <View style={styles.issueMetaRow}>
                        <View style={styles.issueNumberCol}></View>
                        <View style={styles.chipCol}>
                          {issue.labels.map((l) => (
                            <SoftChip key={l} label={l} />
                          ))}
                        </View>
                      </View>
                    </View>
                  </SoftCard>
                ))}
              </ScrollView>
            </ScrollFade>

            <View style={styles.fab} pointerEvents="box-none">
              <FlatFab
                color={colorAccent.toString()}
                iconColor={colorAccentFont.toString()}
                onPress={() => setDrawerOpen(true)}
              />
            </View>
          </SafeAreaView>
        </SoftBackground>
      </BlurTargetView>

      {drawerOpen && (
        <>
          <Pressable
            style={[styles.backdrop, { bottom: drawerHeight }]}
            onPress={() => setDrawerOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Close filters"
          />
          <Animated.View
            entering={SlideInDown}
            exiting={SlideOutDown}
            style={styles.drawerWrap}
            onLayout={(e) => setDrawerHeight(e.nativeEvent.layout.height)}
          >
            <SoftGlassCard
              fullWidth
              borderRadius={28}
              style={styles.drawer}
              blurTarget={blurTarget}
            >
              <View style={styles.drawerBody}>
                <View style={styles.handle} />
                <SoftText variant="heading">Filter issues</SoftText>
                <View style={styles.drawerChips}>
                  {FILTERS.map((f) => (
                    <FlatChip
                      key={f}
                      label={f}
                      selected={filters.includes(f)}
                      onPress={() => toggleFilter(f)}
                      accent={colorAccent.toString()}
                      accentFont={colorAccentFont.toString()}
                      font={colorFont.toString()}
                    />
                  ))}
                </View>
                <FlatButton
                  label="Apply"
                  onPress={() => setDrawerOpen(false)}
                  color={colorAccent.toString()}
                  labelColor={colorAccentFont.toString()}
                />
              </View>
            </SoftGlassCard>
          </Animated.View>
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingTop: 32,
    paddingBottom: 120,
    gap: 16,
  },
  cardInner: {
    padding: 16,
    gap: 10,
  },
  repoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  muted: {
    opacity: 0.7,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  issueNumberCol: {
    flex: 1,
  },
  chipCol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    flex: 3,
    flexShrink: 1,
  },
  chipRow: {
    flexShrink: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  shadowPadding: {
    paddingHorizontal: CONTENT_SHADOW_MARGIN,
  },
  sectionTitle: {
    marginLeft: 4,
  },
  issueTitle: {
    fontSize: 15,
  },
  issueMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
  },
  flatFab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  flatChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  flatButton: {
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  drawerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flex: 1,
  },
  drawer: {
    flex: 1,
    padding: 24,
    paddingBottom: 40,
  },
  drawerBody: {
    gap: 18,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(128,128,128,0.5)',
    marginBottom: 4,
  },
  drawerChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})
