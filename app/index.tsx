import Ionicons from '@expo/vector-icons/Ionicons'
import React, { useCallback, useState } from 'react'
import { ActivityIndicator, StatusBar, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AsyncSkia } from '../components/async-skia'
import SoftButton from '../components/SoftButton/SoftButton'
import SoftRoundedRect from '../components/SoftRoundedRect/SoftRoundedRect'
import SoftText from '../components/SoftText/SoftText'
import {
  LightDirection,
  SoftThemeProvider,
  useSoftTheme,
} from '../contexts/SoftThemeProvider'
import { getBaseColorsFromRootColor } from '../util/colors'

const SoftBackground = React.lazy(
  () => import('../components/SoftBackground/SoftBackground')
)

const defaultTheme = {
  ...getBaseColorsFromRootColor('#ebeaea'),
  // ...getBaseColorsFromRootColor('#333333'),
  colorPositiveAccent: '#ffbe6e',
  colorNegativeAccent: '#F44336',
  lightFromDirection: LightDirection.TOP_LEFT,
}

function PageContent() {
  const { updateTheme, colorFont, lightFromDirection } = useSoftTheme()
  const [loading, setLoading] = useState(false)

  const alternateLightDirection = useCallback(() => {
    console.log('alternating light direction')
    console.log('current direction', lightFromDirection)
    switch (lightFromDirection) {
      case LightDirection.TOP_LEFT:
        updateTheme({ lightFromDirection: LightDirection.TOP_RIGHT })
        break
      case LightDirection.TOP_RIGHT:
        updateTheme({ lightFromDirection: LightDirection.BOTTOM_RIGHT })
        break
      case LightDirection.BOTTOM_RIGHT:
        updateTheme({ lightFromDirection: LightDirection.BOTTOM_LEFT })
        break
      case LightDirection.BOTTOM_LEFT:
        updateTheme({ lightFromDirection: LightDirection.TOP_LEFT })
        break
    }
  }, [lightFromDirection, updateTheme])

  const startLoading = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
    }, 5000)
  }

  return (
    <React.Suspense fallback={<ActivityIndicator />}>
      <AsyncSkia />
      <StatusBar barStyle={'dark-content'} />
      <SoftBackground>
        <SafeAreaView
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View
            style={{
              width: '100%',
              paddingHorizontal: 12,
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          >
            <SoftButton
              accessibilityLabel="Back button"
              onPress={() => {}}
              height={80}
              width={80}
              cornerRadius={40}
            >
              <Ionicons
                style={{ justifyContent: 'center', alignItems: 'center' }}
                name="chevron-back"
                size={24}
                color={colorFont.toString()}
              />
            </SoftButton>
            <SoftButton
              accessibilityLabel="Menu"
              onPress={() => {}}
              height={80}
              width={80}
              cornerRadius={40}
            >
              <Ionicons
                adjustsFontSizeToFit
                name="menu"
                size={24}
                color={colorFont.toString()}
              />
            </SoftButton>
          </View>
          <View
            style={{
              width: '100%',
              height: 500,
              paddingHorizontal: 12,
              marginVertical: 12,
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 12,
            }}
          >
            <SoftRoundedRect height={'100%'} width={30} />
            <SoftRoundedRect height={'100%'} width={30} />
            <SoftRoundedRect height={'100%'} width={30} />
          </View>
          {/* Bottom buttons */}
          <View style={{ width: '100%', gap: 0, paddingHorizontal: 12 }}>
            <SoftButton
              loading={loading}
              accessibilityLabel={'Do the thing'}
              onPress={startLoading}
              fullWidth
            >
              <SoftText variant={'bold'}>Do the thing</SoftText>
            </SoftButton>
            <SoftButton
              accessibilityLabel={'Cancel'}
              onPress={alternateLightDirection}
              fullWidth
              // color={'#9f0e09ff'}
              color={'#F44336ff'}
            >
              <SoftText variant={'bold'} style={{ color: 'white' }}>
                Cancel
              </SoftText>
            </SoftButton>
          </View>
        </SafeAreaView>
      </SoftBackground>
    </React.Suspense>
  )
}

export default function Page() {
  return (
    <View
      style={{
        flex: 1,
      }}
    >
      <SoftThemeProvider defaultTheme={defaultTheme}>
        <PageContent />
      </SoftThemeProvider>
    </View>
  )
}
