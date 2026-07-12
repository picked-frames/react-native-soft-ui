import { Platform, Text, type TextProps, type TextStyle } from 'react-native'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'

/** Preset text styles for `SoftText`, each mapping to a font size/weight/style. */
export enum SoftTextVariant {
  /** Body text. 16px, weight 300. */
  NORMAL = 'normal',
  /** Emphasized body text. 16px, weight 500. */
  BOLD = 'bold',
  /** Italicized body text. 16px, weight 300, italic. */
  ITALIC = 'italic',
  /** Section heading. 24px, weight 500. */
  HEADING = 'heading',
  /** Secondary/muted text. 12px, weight 300. */
  SUBTEXT = 'subtext',
  /** Small annotation text. 12px, weight 300, italic. */
  CAPTION = 'caption',
}

export interface SoftTextProps extends TextProps {
  /** Preset style to apply. @default SoftTextVariant.NORMAL */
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

/**
 * Themed text component: applies the theme's font color, respects the
 * theme's `maxFontSizeMultiplier`, and offers preset typographic variants.
 * Use it instead of RN's `Text` anywhere text needs to match the theme.
 *
 * @example
 * ```tsx
 * import { SoftText } from 'react-native-soft-ui'
 *
 * const Title = () => <SoftText variant="heading">Welcome</SoftText>
 * ```
 */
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
