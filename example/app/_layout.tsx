import { DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import { useMemo } from 'react'
import { StatusBar } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context'
import {
  SoftThemeDeusEx,
  SoftThemeProvider,
  useSoftTheme,
  useSoftUIPrewarm,
} from 'react-native-soft-ui'

function LayoutContent() {
  const { isDark, colorRoot } = useSoftTheme()
  const prewarm = useSoftUIPrewarm()
  const theme = useMemo(
    () => ({
      ...DefaultTheme,
      colors: { ...DefaultTheme.colors, background: colorRoot.toString() },
    }),
    [colorRoot]
  )

  return (
    <ThemeProvider value={theme}>
      {prewarm}
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </ThemeProvider>
  )
}

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <SoftThemeProvider
          defaultTheme={SoftThemeDeusEx}
          maxFontSizeMultiplier={1}
        >
          <LayoutContent />
        </SoftThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
