import { Canvas, Circle, useCanvasSize } from '@shopify/react-native-skia'
import { memo, useMemo } from 'react'
import { Pressable } from 'react-native'
import { SMALL_SHADOW_OFFSET, LIP_WIDTH, GAP_WIDTH, MIN_TOUCH_TARGET } from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { getColorsFromRootAndAccent, getMinimallyCompliant } from '../../theming/util/colors'
import Gap from '../art-components/Gap/Gap'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'

const RADIO_SIZE = 32
const RADIO_RADIUS = RADIO_SIZE / 2
const INNER_CIRCLE_RADIUS = 4

export interface SoftRadioButtonProps {
  selected?: boolean
  onValueChange?: (value: string | number) => void
  disabled?: boolean
  value: string | number
  accessibilityLabel: string
}

const SoftRadioButton = ({
  selected = false,
  onValueChange,
  disabled,
  value,
  accessibilityLabel,
}: SoftRadioButtonProps) => {
  const {
    colorFont,
    colorRoot,
    colorGap,
    colorLight,
    colorDark,
    lightFromDirection,
    colorAccent,
  } = useSoftTheme()

  const { ref, size } = useCanvasSize()
  const { lip, gap, surface } = useSoftLayers(size, RADIO_RADIUS, 'small')

  const customColors = useMemo(() => {
    if (!selected) return null
    return getColorsFromRootAndAccent(colorAccent, colorAccent)
  }, [selected, colorAccent])

  const handlePress = () => {
    if (disabled) return
    onValueChange?.(value)
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      hitSlop={(MIN_TOUCH_TARGET - RADIO_SIZE) / 2}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled: !!disabled }}
      accessibilityLabel={accessibilityLabel}
      style={{
        width: RADIO_SIZE,
        height: RADIO_SIZE,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Canvas
        ref={ref}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      >
        <SmallOuterShadows
          lip={lip}
          colorRoot={colorRoot}
          colorDark={colorDark}
          colorLight={colorLight}
          lightFromDirection={lightFromDirection}
        />
        <Gap gap={gap} colorGap={colorGap} />
        <Surface
          surface={surface}
          colorRoot={customColors?.colorRoot || colorRoot}
          colorLight={customColors?.colorLight || colorLight}
          colorDark={customColors?.colorDark || colorDark}
          lightFromDirection={lightFromDirection}
          pressed={false}
        />
        {selected && (
          <Circle
            cx={RADIO_SIZE / 2}
            cy={RADIO_SIZE / 2}
            r={INNER_CIRCLE_RADIUS}
            color={getMinimallyCompliant(colorFont, colorAccent)}
          />
        )}
      </Canvas>
    </Pressable>
  )
}

export default memo(SoftRadioButton)
