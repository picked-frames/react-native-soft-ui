import { Canvas } from '@shopify/react-native-skia'
import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native'
import {
  CORNER_RADIUS,
  LIP_WIDTH,
  SHADOW_OFFSET,
} from '../../theming/constants'
import { useMeasuredSize } from '../../theming/hooks/useMeasuredSize'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import OuterShadows from '../art-components/OuterShadows/OuterShadows'
import Surface from '../art-components/Surface/Surface'

export interface SoftCardProps extends ViewProps {
  /** Width, in any `ViewStyle['width']` unit. Defaults to 100% if omitted. */
  width?: ViewStyle['width']
  /** Height, in any `ViewStyle['height']` unit. Omit to size to content. */
  height?: ViewStyle['height']
  /** Stretch to 100% of the parent's width, overriding `width`. */
  fullWidth?: boolean
  /** Corner radius in px. @default CORNER_RADIUS (12) */
  borderRadius?: number
  /** Render as a pressed-in (recessed) surface instead of the default raised look. */
  inset?: boolean
  children?: React.ReactNode
}

/**
 * Neumorphic content container — a raised (or, with `inset`, recessed)
 * carved surface. Use as the general-purpose panel/card for grouping content
 * inside a `SoftBackground` screen.
 *
 * @example
 * ```tsx
 * import { SoftCard, SoftText } from 'react-native-soft-ui'
 *
 * const InfoCard = () => (
 *   <SoftCard fullWidth>
 *     <SoftText>Card content</SoftText>
 *   </SoftCard>
 * )
 * ```
 */
const SoftCard = ({
  width,
  height,
  fullWidth,
  borderRadius = CORNER_RADIUS,
  inset,
  children,
  ...rest
}: SoftCardProps) => {
  const { lightFromDirection, colorRoot, colorLight, colorDark } =
    useSoftTheme()
  const { size, onLayout } = useMeasuredSize()
  const { lip, surface } = useSoftLayers(size, borderRadius)

  return (
    <View
      onLayout={onLayout}
      style={{
        height,
        width: fullWidth ? '100%' : (width ?? '100%'),
      }}
      {...rest}
    >
      <Canvas style={StyleSheet.absoluteFill}>
        {inset ? (
          <Surface
            surface={surface}
            pressed={true}
            colorRoot={colorRoot}
            colorLight={colorLight}
            colorDark={colorDark}
            lightFromDirection={lightFromDirection}
          />
        ) : (
          <OuterShadows
            lip={lip}
            colorRoot={colorRoot}
            colorDark={colorDark}
            colorLight={colorLight}
            lightFromDirection={lightFromDirection}
          />
        )}
      </Canvas>
      <View
        style={{
          margin: SHADOW_OFFSET + LIP_WIDTH,
          flex: height != null ? 1 : undefined,
          borderRadius: borderRadius - LIP_WIDTH,
          overflow: 'hidden',
        }}
      >
        {children}
      </View>
    </View>
  )
}

export default SoftCard
