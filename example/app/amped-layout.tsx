import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { useWindowDimensions, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SoftBackground } from 'react-native-soft-ui'
import { SoftButton } from 'react-native-soft-ui'
import { SoftText } from 'react-native-soft-ui'
import { useSoftTheme } from 'react-native-soft-ui'
import { router } from 'expo-router'
import { SoftSplitVerticalSlider } from 'react-native-soft-ui'
import { SoftSwitch } from 'react-native-soft-ui'
import { softThemes } from 'react-native-soft-ui'

const fmt = (v: number, decimals: number) => {
  const s = v.toFixed(decimals)
  if (parseFloat(s) === 0) return null
  return v > 0 ? `+${s}` : s
}

export default function AmpedLayout() {
  const { colorFont, colorAccent, updateTheme, name } = useSoftTheme()
  const { width, height } = useWindowDimensions()
  const isLandscape = width > height
  const [on, setOn] = useState(true)
  const [pitch, setPitch] = useState(1.1)
  const [low, setLow] = useState(-8)
  const [mid, setMid] = useState(8)
  const [high, setHigh] = useState(0)

  const cycleTheme = () => {
    const index = softThemes.findIndex((t) => t.name === name)
    updateTheme(softThemes[(index + 1) % softThemes.length])
  }

  const bands = [
    { label: 'PITCH', value: pitch, set: setPitch, min: -2, max: 2, decimals: 1 },
    { label: 'LOW', value: low, set: setLow, min: -20, max: 20, decimals: 0 },
    { label: 'MID', value: mid, set: setMid, min: -20, max: 20, decimals: 0 },
    { label: 'HIGH', value: high, set: setHigh, min: -20, max: 20, decimals: 0 },
  ]

  const backButton = (
    <SoftButton onPress={() => router.back()} height={60} width={60} borderRadius={8}>
      <Ionicons name={'chevron-back'} size={22} color={colorFont} />
    </SoftButton>
  )

  const paletteButton = (
    <SoftButton height={60} width={60} borderRadius={8} onPress={cycleTheme}>
      <Ionicons name={'color-palette-outline'} size={22} color={colorFont} />
    </SoftButton>
  )

  const switchRow = (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <SoftText style={{ opacity: on ? 0.6 : 1 }}>OFF</SoftText>
      <SoftSwitch
        accessibilityLabel="Sound on"
        variant={'minimal'}
        value={on}
        onValueChange={setOn}
      />
      <SoftText style={{ opacity: on ? 1 : 0.6 }}>ON</SoftText>
    </View>
  )

  const saveButton = (
    <SoftButton height={60}>
      <SoftText>SAVE</SoftText>
    </SoftButton>
  )

  const previewButton = (
    <SoftButton height={60}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name={'play'} size={16} color={colorFont} />
        <SoftText>PREVIEW</SoftText>
      </View>
    </SoftButton>
  )

  const sliders = bands.map((band) => (
    <View key={band.label} style={{ flex: 1, gap: 8, alignItems: 'center' }}>
      <SoftText style={{ color: colorAccent }}>{fmt(band.value, band.decimals)}</SoftText>
      <SoftSplitVerticalSlider
        accessibilityLabel={band.label}
        thumbVariant={'long'}
        onValueChange={band.set}
        value={band.value}
        min={band.min}
        max={band.max}
      />
      <SoftText variant={'subtext'}>{band.label}</SoftText>
    </View>
  ))

  return (
    <SoftBackground>
      {/* All edges (not just top/bottom): in landscape the notch / dynamic
          island sits on a side, so the sidebar needs the horizontal insets. */}
      <SafeAreaView
        style={{ flex: 1, paddingHorizontal: 16 }}
        edges={['top', 'bottom', 'left', 'right']}
      >
        {isLandscape ? (
          <View style={{ flex: 1, flexDirection: 'row', gap: 16, paddingVertical: 8 }}>
            {/* Chrome sidebar frees the full height for the sliders. */}
            <View style={{ width: 150, justifyContent: 'space-between' }}>
              <View style={{ gap: 14 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  {backButton}
                  {paletteButton}
                </View>
                <SoftText variant={'bold'} style={{ textAlign: 'center' }}>
                  MODIFY SOUND
                </SoftText>
                {switchRow}
              </View>
              <View style={{ gap: 10 }}>
                {saveButton}
                {previewButton}
              </View>
            </View>
            {/* Sliders fill the remaining width + full height. */}
            <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>{sliders}</View>
          </View>
        ) : (
          <View style={{ flex: 1, justifyContent: 'flex-start', gap: 24 }}>
            <View style={{ maxHeight: '15%', gap: 16 }}>
              <View
                style={{
                  width: '100%',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                {backButton}
                <SoftText variant={'bold'}>MODIFY SOUND</SoftText>
                {paletteButton}
              </View>
              {switchRow}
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
              {sliders}
            </View>
            <View
              style={{
                flexDirection: 'row',
                width: '100%',
                maxHeight: '15%',
                marginTop: 'auto',
                gap: 8,
              }}
            >
              <View style={{ flex: 1 }}>{saveButton}</View>
              <View style={{ flex: 1 }}>{previewButton}</View>
            </View>
          </View>
        )}
      </SafeAreaView>
    </SoftBackground>
  )
}
