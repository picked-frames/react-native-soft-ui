import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftRadioGroup from '../components/SoftRadioGroup/SoftRadioGroup'
import SoftRadioButton from '../components/SoftRadioButton/SoftRadioButton'
import SoftText from '../components/SoftText/SoftText'
import { SoftThemeDeusEx, SoftThemeFlume, SoftThemeSierra117 } from '../theming/themes'
import { useSoftTheme } from '../theming/hooks/useSoftTheme'

export default function DemoRadio() {
  const { updateTheme } = useSoftTheme()
  const [selectedTheme, setSelectedTheme] = useState<string>('sierra117')

  const handleThemeChange = (value: string | number) => {
    const theme = value as string
    setSelectedTheme(theme)
    
    switch (theme) {
      case 'sierra117':
        updateTheme(SoftThemeSierra117)
        break
      case 'flume':
        updateTheme(SoftThemeFlume)
        break
      case 'deusex':
        updateTheme(SoftThemeDeusEx)
        break
    }
  }

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Soft Radio" />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.example}>
            <SoftText variant="bold" style={styles.label}>
              Select Theme
            </SoftText>
            <View style={styles.radioContainer}>
              <SoftRadioGroup 
                value={selectedTheme} 
                onValueChange={handleThemeChange}
                gap={16}
              >
                <View style={styles.radioItem}>
                  <SoftText style={styles.radioLabel}>Sierra 117</SoftText>
                  <SoftRadioButton value="sierra117" />
                </View>
                <View style={styles.radioItem}>
                  <SoftText style={styles.radioLabel}>Flume</SoftText>
                  <SoftRadioButton value="flume" />
                </View>
                <View style={styles.radioItem}>
                  <SoftText style={styles.radioLabel}>Deus Ex</SoftText>
                  <SoftRadioButton value="deusex" />
                </View>
              </SoftRadioGroup>
            </View>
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
  example: {
    gap: 12,
    width: '100%',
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
