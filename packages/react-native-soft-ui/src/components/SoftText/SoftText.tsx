import { Platform, Text, type TextProps, type TextStyle } from 'react-native'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'

export enum SoftTextVariant {
  NORMAL = 'normal',
  BOLD = 'bold',
  ITALIC = 'italic',
  HEADING = 'heading',
  SUBTEXT = 'subtext',
  CAPTION = 'caption',
}

export interface SoftTextProps extends TextProps {
  variant?: `${SoftTextVariant}`
}

const fontSizeMap: Record<SoftTextVariant, number> = {
  [SoftTextVariant.NORMAL]: 16,
  [SoftTextVariant.BOLD]: 16,
  [SoftTextVariant.ITALIC]: 16,
  [SoftTextVariant.HEADING]: 24,
  [SoftTextVariant.SUBTEXT]: 12,
  [SoftTextVariant.CAPTION]: 12,
}

const fontWeightMap: Record<SoftTextVariant, TextStyle['fontWeight']> = {
  [SoftTextVariant.NORMAL]: '300',
  [SoftTextVariant.BOLD]: '500',
  [SoftTextVariant.ITALIC]: '300',
  [SoftTextVariant.HEADING]: '500',
  [SoftTextVariant.SUBTEXT]: '300',
  [SoftTextVariant.CAPTION]: '300',
}

const fontStyleMap: Record<SoftTextVariant, TextStyle['fontStyle']> = {
  [SoftTextVariant.NORMAL]: 'normal',
  [SoftTextVariant.BOLD]: 'normal',
  [SoftTextVariant.ITALIC]: 'italic',
  [SoftTextVariant.HEADING]: 'normal',
  [SoftTextVariant.SUBTEXT]: 'normal',
  [SoftTextVariant.CAPTION]: 'italic',
}

const SoftText = ({
  variant = SoftTextVariant.NORMAL,
  style,
  children,
  ...textProps
}: SoftTextProps) => {
  const { colorFont: color, maxFontSizeMultiplier } = useSoftTheme()

  const fontSize = fontSizeMap[variant as SoftTextVariant]
  const fontWeight = fontWeightMap[variant as SoftTextVariant]
  const fontStyle = fontStyleMap[variant as SoftTextVariant]

  // Don't specify fontFamily for italic so the system italic face is used.
  const fontFamily =
    fontStyle === 'italic'
      ? undefined
      : Platform.select({
          ios: 'System',
          android: 'sans-serif',
          default: 'sans-serif',
        })

  return (
    <Text
      style={[
        {
          fontFamily,
          fontSize,
          fontWeight,
          fontStyle,
          color: color.toString(),
        },
        style,
      ]}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      {...textProps}
    >
      {children}
    </Text>
  )
}

export default SoftText
