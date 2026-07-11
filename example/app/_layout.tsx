import { Stack } from 'expo-router'
import { StatusBar } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from 'react-native-safe-area-context'
import { SoftThemeProvider } from 'react-native-soft-ui'
import { useSoftTheme } from 'react-native-soft-ui'
import { useSoftUIPrewarm } from 'react-native-soft-ui'
import { SoftThemeDeusEx } from 'react-native-soft-ui'

function LayoutContent() {
  const { isDark } = useSoftTheme()
  const prewarm = useSoftUIPrewarm()

  return (
    <>
      {prewarm}
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </>
  )
}

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <SoftThemeProvider defaultTheme={SoftThemeDeusEx}>
          <LayoutContent />
        </SoftThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
