import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftRadioGroup from '../components/SoftRadioGroup/SoftRadioGroup'
import SoftRadioButton from '../components/SoftRadioButton/SoftRadioButton'
import SoftText from '../components/SoftText/SoftText'
import { SoftThemeAmpedAccessible, SoftThemeDeusEx, SoftThemeFlumeAccessible, SoftThemeSierra117 } from '../theming/themes'
import { useSoftTheme } from '../theming/hooks/useSoftTheme'

export default function DemoRadio() {
  const { updateTheme, name } = useSoftTheme()
  const [selectedTheme, setSelectedTheme] = useState<string>(name)

  const handleThemeChange = (value: string | number) => {
    const theme = value as string
    setSelectedTheme(theme)
    
    switch (theme) {
      case 'Sierra117':
        updateTheme(SoftThemeSierra117)
        break
      case 'Flume':
        updateTheme(SoftThemeFlumeAccessible)
        break
      case 'DeusEx':
        updateTheme(SoftThemeDeusEx)
        break
      case 'Amped':
        updateTheme(SoftThemeAmpedAccessible)
        break
      default:
        updateTheme(SoftThemeFlumeAccessible)
        break
    }
  }

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="RadioButton + RadioGroup" />
        <ScrollFade>
          <ScrollView contentContainerStyle={styles.content}>
              <View style={styles.radioContainer}>
                <SoftRadioGroup
                  value={selectedTheme}
                  onValueChange={handleThemeChange}
                  gap={16}
                >
                  <View style={styles.radioItem}>
                    <SoftText style={styles.radioLabel}>Sierra 117</SoftText>
                    <SoftRadioButton value="Sierra117" accessibilityLabel="Sierra 117 theme" />
                  </View>
                  <View style={styles.radioItem}>
                    <SoftText style={styles.radioLabel}>Flume</SoftText>
                    <SoftRadioButton value="Flume" accessibilityLabel="Flume theme" />
                  </View>
                  <View style={styles.radioItem}>
                    <SoftText style={styles.radioLabel}>Deus Ex</SoftText>
                    <SoftRadioButton value="DeusEx" accessibilityLabel="Deus Ex theme" />
                  </View>
                  <View style={styles.radioItem}>
                    <SoftText style={styles.radioLabel}>Amped</SoftText>
                    <SoftRadioButton value="Amped" accessibilityLabel="Amped theme" />
                  </View>
                </SoftRadioGroup>
            </View>
          </ScrollView>
        </ScrollFade>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    gap: 24,
    paddingTop: 32,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
  },
  radioContainer: {
    alignItems: 'flex-end',
    gap: 16,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
  },
  radioLabel: {
    fontSize: 16,
  },
})
