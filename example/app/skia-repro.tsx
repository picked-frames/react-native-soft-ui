// TEMPORARY: bisecting the Android shadow corruption, which shows on mount.
// `?v=soft` mounts real SoftButtons; any other `v` mounts a plain-Skia copy of
// SoftButton's canvas with the features its letters name:
//   o outer shadows   g gap ring   i inner shadows   s shine (blur 1) shadows
//   d rrects as Reanimated derived values   l canvas sized by onLayout
//   p SoftButton's overlay: a Pressable (overflow hidden, rounded) over the
//     canvas, holding an Animated.View with a Reanimated style
//   z draw before onLayout reports a size, as SoftButton does (zero-size
//     rrects with a 50px radius on the first frame)
import { useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated'
import { Box, BoxShadow, Canvas, rect, rrect, Skia } from 'react-native-skia'
import { SoftButton, useSoftTheme } from 'react-native-soft-ui'
import Gap from '../../packages/react-native-soft-ui/src/components/art-components/Gap/Gap'
import OuterShadows from '../../packages/react-native-soft-ui/src/components/art-components/OuterShadows/OuterShadows'
import Surface from '../../packages/react-native-soft-ui/src/components/art-components/Surface/Surface'
import { useMeasuredSize } from '../../packages/react-native-soft-ui/src/theming/hooks/useMeasuredSize'
import { useSoftLayers } from '../../packages/react-native-soft-ui/src/theming/hooks/useSoftLayers'

// `?v=copy…`: SoftButton's canvas built from the library's own pieces, with
// letters removing one piece each:
//   O no OuterShadows   G no Gap   U no Surface   P no Pressable overlay
const Copy = ({ v }: { v: string }) => {
  const { colorRoot, colorGap, colorLight, colorDark, lightFromDirection } =
    useSoftTheme()
  const { size, onLayout } = useMeasuredSize()
  const { lip, gap, surface } = useSoftLayers(size, RADIUS)
  return (
    <View onLayout={onLayout} style={{ width: SIZE, height: SIZE }}>
      <Canvas style={[StyleSheet.absoluteFill, { display: 'flex' }]}>
        {!v.includes('O') && (
          <OuterShadows
            lip={lip}
            colorRoot={colorRoot}
            colorDark={colorDark}
            colorLight={colorLight}
            lightFromDirection={lightFromDirection}
          />
        )}
        {!v.includes('G') && <Gap gap={gap} colorGap={colorGap} />}
        {!v.includes('U') && (
          <Surface
            surface={surface}
            colorRoot={colorRoot}
            colorLight={colorLight}
            colorDark={colorDark}
            lightFromDirection={lightFromDirection}
            pressed={false}
          />
        )}
      </Canvas>
      {!v.includes('P') && <Overlay />}
    </View>
  )
}

const SIZE = 100
const RADIUS = 50
const OFFSET = 8
const D = Math.SQRT1_2
const TIERS = [
  { length: 2, blur: 1 },
  { length: 3, blur: 2 },
  { length: 5, blur: 3 },
]

// The rrect layers as useSoftLayers builds them: `extra` is 0 for the lip,
// 2 for the gap ring and 3 for the surface.
const layer = (extra: number, size: number) => {
  'worklet'
  const offset = Math.min(OFFSET, Math.max(0, size / 2 - 4))
  const inset = offset + extra
  return rrect(
    rect(
      inset,
      inset,
      Math.max(0, size - inset * 2),
      Math.max(0, size - inset * 2)
    ),
    Math.max(0, RADIUS - extra),
    Math.max(0, RADIUS - extra)
  )
}

type Colors = { root: string; light: string; dark: string; gap: string }

const Drawing = ({ v, c, size }: { v: string; c: Colors; size: number }) => {
  const derived = v.includes('d')
  const lipD = useDerivedValue(() => layer(0, size), [size])
  const gapD = useDerivedValue(() => layer(2, size), [size])
  const surfD = useDerivedValue(() => layer(3, size), [size])
  const lip = derived ? lipD : layer(0, size)
  const gap = derived ? gapD : layer(2, size)
  const surface = derived ? surfD : layer(3, size)
  return (
    <>
      <Box box={lip} color={c.root}>
        {v.includes('o') &&
          TIERS.map((t) => (
            <BoxShadow
              key={`d${t.blur}`}
              dx={-D * t.length}
              dy={-D * t.length}
              blur={t.blur}
              color={c.dark}
            />
          ))}
        {v.includes('o') &&
          TIERS.map((t) => (
            <BoxShadow
              key={`l${t.blur}`}
              dx={D * t.length}
              dy={D * t.length}
              blur={t.blur}
              color={c.light}
            />
          ))}
      </Box>
      {v.includes('g') && <Box box={gap} color={c.gap} />}
      <Box box={surface} color={c.root}>
        {v.includes('i') && (
          <>
            <BoxShadow dx={-D * 4} dy={-D * 4} blur={4} color={c.light} inner />
            <BoxShadow dx={D * 4} dy={D * 4} blur={4} color={c.dark} inner />
          </>
        )}
        {v.includes('s') && (
          <>
            <BoxShadow dx={D} dy={D} blur={1} color={c.dark} inner />
            <BoxShadow dx={-D} dy={-D} blur={1} color={c.light} inner />
          </>
        )}
      </Box>
    </>
  )
}

const Overlay = () => {
  const pressed = useSharedValue(false)
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: pressed.value ? 0.95 : 1 }],
    opacity: pressed.value ? 0.85 : 1,
  }))
  return (
    <Pressable
      style={{
        margin: 13,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 47,
        overflow: 'hidden',
        backgroundColor: 'transparent',
        padding: 8,
        flex: 1,
      }}
    >
      <Animated.View style={[{ alignItems: 'center' }, style]}>
        <View style={{ width: 4, height: 4 }} />
      </Animated.View>
    </Pressable>
  )
}

const Plain = ({ v, c }: { v: string; c: Colors }) => {
  const [size, setSize] = useState(v.includes('l') ? 0 : SIZE)
  if (!v.includes('l')) {
    return (
      <Canvas style={{ width: SIZE, height: SIZE }}>
        <Drawing v={v} c={c} size={SIZE} />
      </Canvas>
    )
  }
  return (
    <View
      style={{ width: SIZE, height: SIZE }}
      onLayout={(e) => setSize(e.nativeEvent.layout.width)}
    >
      <Canvas style={StyleSheet.absoluteFill}>
        {(size > 0 || v.includes('z')) && <Drawing v={v} c={c} size={size} />}
      </Canvas>
      {v.includes('p') && <Overlay />}
    </View>
  )
}

export default function SkiaRepro() {
  const { v = 'soft' } = useLocalSearchParams<{ v?: string }>()
  // `?v=budget0`: no GPU cache reuse, app-wide, from now until a restart.
  useEffect(() => {
    if (v === 'budget0') Skia.setGpuBudgets({ context: 0, recorder: 0 })
  }, [v])
  const { colorRoot, colorLight, colorDark, colorGap } = useSoftTheme()
  const c = {
    root: colorRoot.toString(),
    light: colorLight.toString(),
    dark: colorDark.toString(),
    gap: colorGap.toString(),
  }
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: c.root,
        paddingTop: 80,
        alignItems: 'center',
      }}
    >
      <Text style={{ color: '#888', fontSize: 18, padding: 16 }}>v={v}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 3 * 110 }}>
        {Array.from({ length: 9 }, (_, k) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed grid
          <View key={k} style={{ margin: 5 }}>
            {v.startsWith('copy') ? (
              <Copy v={v} />
            ) : v === 'soft' ? (
              <SoftButton width={SIZE} height={SIZE} borderRadius={RADIUS}>
                <View style={{ width: 4, height: 4 }} />
              </SoftButton>
            ) : (
              <Plain v={v} c={c} />
            )}
          </View>
        ))}
      </View>
    </View>
  )
}
