import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  CONTENT_SHADOW_MARGIN,
  SoftBackground,
  SoftCard,
  SoftCircularProgress,
  SoftProgress,
  SoftTabs,
  SoftText,
  SoftThemeScope,
} from 'react-native-soft-ui'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'

const GREEN = '#22c55e'
const AMBER = '#f59e0b'
const RED = '#ef4444'
const BLUE = '#3b82f6'
const VIOLET = '#8b5cf6'

type Range = 'today' | 'week' | 'month'

const DATA: Record<
  Range,
  {
    kcal: number
    goal: number
    protein: number
    carbs: number
    fat: number
    water: number
    steps: number
  }
> = {
  today: {
    kcal: 1450,
    goal: 2000,
    protein: 0.72,
    carbs: 0.55,
    fat: 0.4,
    water: 0.6,
    steps: 0.82,
  },
  week: {
    kcal: 9800,
    goal: 14000,
    protein: 0.68,
    carbs: 0.61,
    fat: 0.52,
    water: 0.74,
    steps: 0.9,
  },
  month: {
    kcal: 41200,
    goal: 60000,
    protein: 0.7,
    carbs: 0.58,
    fat: 0.46,
    water: 0.55,
    steps: 0.71,
  },
}

const TABS = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
]

function MacroRing({
  label,
  value,
  color,
  grams,
}: {
  label: string
  value: number
  color: string
  grams: number
}) {
  return (
    <View style={styles.macro}>
      <SoftThemeScope override={{ colorAccent: color }}>
        <SoftCircularProgress
          value={value}
          size={92}
          thickness={9}
          accessibilityLabel={label}
        >
          <SoftText variant="bold" style={{ fontSize: 15 }}>
            {Math.round(value * 100)}%
          </SoftText>
        </SoftCircularProgress>
      </SoftThemeScope>
      <SoftText variant="subtext">{label}</SoftText>
      <SoftText variant="caption" style={styles.muted}>
        {grams}g
      </SoftText>
    </View>
  )
}

function StatBar({
  label,
  value,
  color,
  detail,
}: {
  label: string
  value: number
  color: string
  detail: string
}) {
  return (
    <View>
      <View style={styles.spaceBetween}>
        <SoftText variant="subtext">{label}</SoftText>
        <SoftText variant="caption" style={styles.muted}>
          {detail}
        </SoftText>
      </View>
      <SoftThemeScope override={{ colorAccent: color }}>
        <SoftProgress thickness={30} value={value} accessibilityLabel={label} />
      </SoftThemeScope>
    </View>
  )
}

export default function FitnessLayout() {
  const [range, setRange] = useState<Range>('today')
  const d = DATA[range]
  const remaining = Math.max(0, d.goal - d.kcal)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Fitness" />
        <ScrollFade>
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <SoftTabs
              tabs={TABS}
              value={range}
              onValueChange={(k) => setRange(k as Range)}
            />

            <View style={styles.calorieWrap}>
              <SoftCard height={190} width={190} borderRadius={95}>
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    { justifyContent: 'center', alignItems: 'center' },
                  ]}
                >
                  <SoftCircularProgress
                    value={d.kcal / d.goal}
                    size={150}
                    thickness={14}
                    accessibilityLabel="Calories"
                  >
                    <SoftText variant="heading">
                      {remaining.toLocaleString()}
                    </SoftText>
                    <SoftText variant="subtext" style={styles.muted}>
                      kcal left
                    </SoftText>
                  </SoftCircularProgress>
                </View>
              </SoftCard>
              <SoftText
                variant="subtext"
                style={[styles.muted, { marginTop: 12 }]}
              >
                {d.kcal.toLocaleString()} of {d.goal.toLocaleString()} kcal
              </SoftText>
            </View>

            <SoftText variant="bold" style={styles.sectionTitle}>
              Macros
            </SoftText>
            <View style={styles.macroRow}>
              <MacroRing
                label="Protein"
                value={d.protein}
                color={GREEN}
                grams={Math.round(d.protein * 150)}
              />
              <MacroRing
                label="Carbs"
                value={d.carbs}
                color={AMBER}
                grams={Math.round(d.carbs * 220)}
              />
              <MacroRing
                label="Fat"
                value={d.fat}
                color={RED}
                grams={Math.round(d.fat * 70)}
              />
            </View>

            <SoftText variant="bold" style={styles.sectionTitle}>
              Activity
            </SoftText>
            <StatBar
              label="Water"
              value={d.water}
              color={BLUE}
              detail={`${Math.round(d.water * 8)} / 8 cups`}
            />
            <StatBar
              label="Steps"
              value={d.steps}
              color={VIOLET}
              detail={`${Math.round(d.steps * 10000).toLocaleString()} / 10,000`}
            />
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingTop: 32,
    paddingBottom: 48,
    gap: 12,
  },
  muted: {
    opacity: 0.7,
  },
  calorieWrap: {
    alignItems: 'center',
    marginTop: 8,
  },
  sectionTitle: {
    marginTop: 8,
    paddingHorizontal: CONTENT_SHADOW_MARGIN,
  },
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  macro: {
    alignItems: 'center',
    gap: 6,
  },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: CONTENT_SHADOW_MARGIN,
  },
})
