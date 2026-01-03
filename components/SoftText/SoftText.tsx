import { Platform, Text, TextProps, TextStyle } from 'react-native'
import { useSoftTheme } from '../../contexts/SoftThemeProvider'

export const enum SoftTextVariant {
  NORMAL = 'normal',
  BOLD = 'bold',
  ITALIC = 'italic',
  HEADING = 'heading',
}

export interface SoftTextProps extends TextProps {
  variant?: 'normal' | 'bold' | 'italic' | 'heading'
}

const fontSizeMap = {
  [SoftTextVariant.NORMAL]: 16,
  [SoftTextVariant.BOLD]: 16,
  [SoftTextVariant.ITALIC]: 16,
  [SoftTextVariant.HEADING]: 24,
}

const fontWeightMap: Record<SoftTextVariant, TextStyle['fontWeight']> = {
  [SoftTextVariant.NORMAL]: '300',
  [SoftTextVariant.BOLD]: '500',
  [SoftTextVariant.ITALIC]: '300',
  [SoftTextVariant.HEADING]: '500',
}

const SoftText = ({
  variant = SoftTextVariant.NORMAL,
  style,
  children,
  ...textProps
}: SoftTextProps) => {
  const { colorFont: color } = useSoftTheme()
  const fontFamily = Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'sans-serif',
  })

  const fontSize = fontSizeMap[variant]
  const fontWeight = fontWeightMap[variant]

  return (
    <Text
      style={[
        { fontFamily, fontSize, fontWeight, color: color.toString() },
        style,
      ]}
      maxFontSizeMultiplier={1.2}
      {...textProps}
    >
      {children}
    </Text>
  )
}

export default SoftText
