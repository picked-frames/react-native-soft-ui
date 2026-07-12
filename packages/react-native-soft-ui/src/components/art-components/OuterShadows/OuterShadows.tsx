import {
  Box,
  BoxShadow,
  type Color,
  type SkRRect,
} from '@shopify/react-native-skia'
import type { DerivedValue } from 'react-native-reanimated'
import {
  SHADOW_ONE_BLUR,
  SHADOW_ONE_LENGTH,
  SHADOW_THREE_BLUR,
  SHADOW_THREE_LENGTH,
  SHADOW_TWO_BLUR,
  SHADOW_TWO_LENGTH,
  SMALL_SHADOW_SCALE,
} from '../../../theming/constants'
import {
  type LightSource,
  resolveLightVector,
} from '../../../theming/contexts/SoftThemeProvider'

const TIERS = [
  { length: SHADOW_ONE_LENGTH, blur: SHADOW_ONE_BLUR },
  { length: SHADOW_TWO_LENGTH, blur: SHADOW_TWO_BLUR },
  { length: SHADOW_THREE_LENGTH, blur: SHADOW_THREE_BLUR },
]

export interface OuterShadowsProps {
  lip: DerivedValue<SkRRect>
  colorRoot: Color
  colorDark: Color
  colorLight: Color
  lightFromDirection: LightSource
  /** 'small' drops the 3rd tier and scales the shadows down for small controls. */
  variant?: 'default' | 'small'
}

/**
 * Tiered outer drop shadows (dark toward the light source, light away) that make
 * an element read as raised. `variant='small'` uses 2 tighter tiers.
 */
const OuterShadows = ({
  lip,
  colorRoot,
  colorDark,
  colorLight,
  lightFromDirection,
  variant = 'default',
}: OuterShadowsProps) => {
  const { dx, dy } = resolveLightVector(lightFromDirection)
  const isSmall = variant === 'small'
  const tiers = isSmall ? TIERS.slice(0, 2) : TIERS
  const scale = isSmall ? SMALL_SHADOW_SCALE : 1

  return (
    <Box box={lip} color={colorRoot}>
      {/* Dark tiers — cast toward the light source. */}
      {tiers.map((t, i) => (
        <BoxShadow
          // biome-ignore lint/suspicious/noArrayIndexKey: shadow tiers are a fixed-length positional list that never reorders
          key={`dark-${i}`}
          dx={-dx * t.length * scale}
          dy={-dy * t.length * scale}
          blur={t.blur * scale}
          color={colorDark}
        />
      ))}
      {/* Light tiers — cast away from the light source. */}
      {tiers.map((t, i) => (
        <BoxShadow
          // biome-ignore lint/suspicious/noArrayIndexKey: shadow tiers are a fixed-length positional list that never reorders
          key={`light-${i}`}
          dx={dx * t.length * scale}
          dy={dy * t.length * scale}
          blur={t.blur * scale}
          color={colorLight}
        />
      ))}
    </Box>
  )
}

export default OuterShadows
