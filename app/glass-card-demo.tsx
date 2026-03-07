import { Image, Pressable, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DemoHeader from './components/DemoHeader/DemoHeader'
import SoftBackground from '../components/SoftBackground/SoftBackground'
import SoftGlassCard from '../components/SoftGlassCard/SoftGlassCard'
import SoftText from '../components/SoftText/SoftText'
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useEffect, useState } from 'react'
import { useSoftTheme } from '../theming/hooks/useSoftTheme'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'

export default function GlassCardDemo() {
  const { colorFont } = useSoftTheme()
  const [shift, setShift] = useState(false)
  useEffect(() => {
    const interval = setInterval(() => {
      setShift((prev) => !prev)
    }, 3100)

    return () => clearInterval(interval)
  }, [])
  const offset = useDerivedValue(
    () =>
      shift
        ? withTiming(100, { duration: 3000 })
        : withTiming(0, { duration: 3000 }),
    [shift]
  )
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }))
  return (
    <>
      <Image
        source={require('../assets/img/example_flume.jpg')}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          height: '100%',
        }}
        resizeMode={'cover'}
      />
      <SafeAreaView style={{ flex: 1, padding: 16 }}>
        <Pressable
          style={{ height: 60, width: 60 }}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={22} color={colorFont} />
        </Pressable>
        <View style={styles.content}>
          <SoftGlassCard style={styles.card}>
            <SoftText variant="heading">Liquid Glass</SoftText>
            <SoftText variant="subtext">
              A frosted glass card with subtle gradients and highlights,
              inspired by Apple's design language.
            </SoftText>
          </SoftGlassCard>

          <SoftGlassCard style={styles.smallCard}>
            <SoftText variant="bold">Default</SoftText>
            <SoftText variant="subtext">
              Lorem ipsum dolor sit amet consectetur adipisicing elit.
              Laboriosam, dolorem?
            </SoftText>
          </SoftGlassCard>

          <Animated.View style={animStyle}>
            <SoftGlassCard style={styles.smallCard} borderRadius={16}>
              <SoftText variant="bold">Custom border radius</SoftText>
              <SoftText variant="subtext">
                Lorem ipsum, dolor sit amet consectetur adipisicing elit. Optio,
                ipsa!
              </SoftText>
            </SoftGlassCard>
          </Animated.View>
        </View>
      </SafeAreaView>
    </>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: 16,
    height: '100%',
  },
  card: {
    width: '100%',
    height: 200,
  },
  smallCard: {
    width: '100%',
    height: 140,
    gap: 8,
  },
})
