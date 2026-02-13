import { Slot } from 'expo-router'
import React from 'react'
import { ActivityIndicator, StatusBar } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SoftThemeProvider } from '../theming/contexts/SoftThemeProvider'
import { useSoftTheme } from '../theming/hooks/useSoftTheme'
import { SoftThemeDeusEx, SoftThemeSierra117 } from '../theming/themes'

function LayoutContent() {
  const { isDark } = useSoftTheme()

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Slot />
    </>
  )
}

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <React.Suspense fallback={<ActivityIndicator />}>
        <SoftThemeProvider defaultTheme={SoftThemeDeusEx}>
          <LayoutContent />
        </SoftThemeProvider>
      </React.Suspense>
    </GestureHandlerRootView>
  )
}
