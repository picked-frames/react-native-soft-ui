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
  width?: ViewStyle['width']
  height?: ViewStyle['height']
  fullWidth?: boolean
  borderRadius?: number
  inset?: boolean
  children?: React.ReactNode
}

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
        // When no height is given, size to content instead of filling the
        // parent, so a SoftCard behaves like a normal block-level container.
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
          // Fill the card when it has a fixed height; size to content when the
          // height is auto (flex:1's zero basis would otherwise collapse it).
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
