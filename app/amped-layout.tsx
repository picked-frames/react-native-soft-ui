import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftButton from '../components/SoftButton/SoftButton'
import SoftText from '../components/SoftText/SoftText'
import { useSoftTheme } from '../theming/hooks/useSoftTheme'
import { router } from 'expo-router'
import SoftSplitVerticalSlider from '../components/SoftSliders/SoftSplitVerticalSlider'
import SoftSwitch from '../components/SoftSwitch/SoftSwitch'
import { softThemes } from '../theming/themes'

export default function AmpedLayout() {
  const { colorFont, colorAccent, updateTheme, name } = useSoftTheme()
  const [on, setOn] = useState(true)
  const [pitch, setPitch] = useState(1.1)
  const [low, setLow] = useState(-8)
  const [mid, setMid] = useState(8)
  const [high, setHigh] = useState(0)

  const cycleTheme = () => {
    const index = softThemes.findIndex((t) => t.name === name)
    updateTheme(softThemes[(index + 1) % softThemes.length])
  }

  return (
    <SoftBackground>
      <SafeAreaView
        style={{
          flex: 1,
          paddingHorizontal: 16,
        }}
        edges={['top', 'bottom']}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'flex-start',
            gap: 24,
          }}
        >
          <View style={{ maxHeight: '15%', gap: 16 }}>
            <View
              style={{
                width: '100%',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <SoftButton
                onPress={() => router.back()}
                height={60}
                width={60}
                borderRadius={8}
              >
                <Ionicons name={'chevron-back'} size={22} color={colorFont} />
              </SoftButton>
              <SoftText variant={'bold'}>MODIFY SOUND</SoftText>
              <SoftButton height={60} width={60} borderRadius={8} onPress={cycleTheme}>
                <Ionicons name={'color-palette-outline'} size={22} color={colorFont} />
              </SoftButton>
            </View>
            <View
              style={{
                width: '100%',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'row',
              }}
            >
              <SoftText style={{ opacity: on ? 0.6 : 1 }}>OFF</SoftText>
              <SoftSwitch accessibilityLabel="Sound on" variant={'minimal'} value={on} onValueChange={setOn} />
              <SoftText style={{ opacity: on ? 1 : 0.6 }}>ON</SoftText>
            </View>
          </View>
          <View
            style={{
              width: '100%',
              flexDirection: 'row',
              maxHeight: '60%',
              marginVertical: 'auto',
              gap: 8,
            }}
          >
            <View style={{ flex: 1, gap: 8, alignItems: 'center' }}>
              <SoftText style={{ color: colorAccent }}>
                {pitch.toFixed(1) === '0.0'
                  ? null
                  : pitch > 0
                    ? `+${pitch.toFixed(1)}`
                    : `${pitch.toFixed(1)}`}
              </SoftText>
              <SoftSplitVerticalSlider
                accessibilityLabel="Pitch"
                thumbVariant={'long'}
                onValueChange={setPitch}
                value={pitch}
                max={2}
                min={-2}
              />
              <SoftText variant={'subtext'}>PITCH</SoftText>
            </View>
            <View style={{ flex: 1, gap: 8, alignItems: 'center' }}>
              <SoftText style={{ color: colorAccent }}>
                {low.toFixed(0) === '0'
                  ? null
                  : low > 0
                    ? `+${low.toFixed(0)}`
                    : `${low.toFixed(0)}`}
              </SoftText>
              <SoftSplitVerticalSlider
                accessibilityLabel="Low"
                thumbVariant={'long'}
                onValueChange={setLow}
                value={low}
                max={20}
                min={-20}
              />
              <SoftText variant={'subtext'}>LOW</SoftText>
            </View>
            <View style={{ flex: 1, gap: 8, alignItems: 'center' }}>
              <SoftText style={{ color: colorAccent }}>
                {mid.toFixed(0) === '0'
                  ? null
                  : mid > 0
                    ? `+${mid.toFixed(0)}`
                    : `${mid.toFixed(0)}`}
              </SoftText>
              <SoftSplitVerticalSlider
                accessibilityLabel="Mid"
                thumbVariant={'long'}
                onValueChange={setMid}
                value={mid}
                max={20}
                min={-20}
              />
              <SoftText variant={'subtext'}>MID</SoftText>
            </View>
            <View style={{ flex: 1, gap: 8, alignItems: 'center' }}>
              <SoftText style={{ color: colorAccent }}>
                {high.toFixed(0) === '0'
                  ? null
                  : high > 0
                    ? `+${high.toFixed(0)}`
                    : `${high.toFixed(0)}`}
              </SoftText>
              <SoftSplitVerticalSlider
                accessibilityLabel="High"
                thumbVariant={'long'}
                onValueChange={setHigh}
                value={high}
                max={20}
                min={-20}
              />
              <SoftText
                variant={'subtext'}
              >
                HIGH
              </SoftText>
            </View>
          </View>
          <View
            style={{
              flexDirection: 'row',
              width: '100%',
              maxHeight: '15%',
              marginTop: 'auto',
            }}
          >
            <View style={{ flex: 1 }}>
              <SoftButton height={60}>
                <SoftText>SAVE</SoftText>
              </SoftButton>
            </View>
            <View style={{ flex: 1 }}>
              <SoftButton height={60}>
                <View
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                >
                  <Ionicons name={'play'} size={16} color={colorFont} />
                  <SoftText>PREVIEW</SoftText>
                </View>
              </SoftButton>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({})
