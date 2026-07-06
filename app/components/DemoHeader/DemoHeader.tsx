import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import SoftButton from '../../../components/SoftButton/SoftButton'
import SoftText from '../../../components/SoftText/SoftText'
import { useSoftTheme } from '../../../theming/hooks/useSoftTheme'
import { softThemes } from '../../../theming/themes'

interface DemoHeaderProps {
  title: string
}

export default function DemoHeader({ title }: DemoHeaderProps) {
  const { colorFont, name, updateTheme } = useSoftTheme()

  const cycleTheme = () => {
    const index = softThemes.findIndex((t) => t.name === name)
    updateTheme(softThemes[(index + 1) % softThemes.length])
  }

  return (
    <View style={styles.header}>
      <SoftButton
        accessibilityLabel="Go back"
        onPress={() => router.back()}
        width={60}
        height={60}
        borderRadius={30}
      >
        <Ionicons name="chevron-back" size={22} color={colorFont.toString()} />
      </SoftButton>
      <SoftText variant={'bold'} style={styles.title}>
        {title}
      </SoftText>
      <SoftButton
        accessibilityLabel="Cycle theme"
        onPress={cycleTheme}
        width={60}
        height={60}
        borderRadius={30}
      >
        <Ionicons
          name="color-palette-outline"
          size={22}
          color={colorFont.toString()}
        />
      </SoftButton>
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 10,
    flexShrink: 1,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
})
