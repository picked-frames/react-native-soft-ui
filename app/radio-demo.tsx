import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftRadioGroup from '../components/SoftRadioGroup/SoftRadioGroup'
import SoftRadioButton from '../components/SoftRadioButton/SoftRadioButton'
import SoftText from '../components/SoftText/SoftText'
import { SoftThemeAmped, SoftThemeDeusEx, SoftThemeFlume, SoftThemeSierra117 } from '../theming/themes'
import { useSoftTheme } from '../theming/hooks/useSoftTheme'

export default function DemoRadio() {
  const { updateTheme, name } = useSoftTheme()
  console.log('Current theme:', name)
  const [selectedTheme, setSelectedTheme] = useState<string>(name)

  const handleThemeChange = (value: string | number) => {
    const theme = value as string
    setSelectedTheme(theme)
    
    switch (theme) {
      case 'Sierra117':
        updateTheme(SoftThemeSierra117)
        break
      case 'Flume':
        updateTheme(SoftThemeFlume)
        break
      case 'DeusEx':
        updateTheme(SoftThemeDeusEx)
        break
      case 'Amped':
        updateTheme(SoftThemeAmped)
        break
      default:
        updateTheme(SoftThemeFlume)
        break
    }
  }

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="RadioButton + RadioGroup" />
        <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.radioContainer}>
              <SoftRadioGroup 
                value={selectedTheme} 
                onValueChange={handleThemeChange}
                gap={16}
              >
                <View style={styles.radioItem}>
                  <SoftText style={styles.radioLabel}>Sierra 117</SoftText>
                  <SoftRadioButton value="Sierra117" />
                </View>
                <View style={styles.radioItem}>
                  <SoftText style={styles.radioLabel}>Flume</SoftText>
                  <SoftRadioButton value="Flume" />
                </View>
                <View style={styles.radioItem}>
                  <SoftText style={styles.radioLabel}>Deus Ex</SoftText>
                  <SoftRadioButton value="DeusEx" />
                </View>
                <View style={styles.radioItem}>
                  <SoftText style={styles.radioLabel}>Amped</SoftText>
                  <SoftRadioButton value="Amped" />
                </View>
              </SoftRadioGroup>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    gap: 24,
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
