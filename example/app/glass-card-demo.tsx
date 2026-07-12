import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { useRef } from 'react'
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  BlurTargetView,
  SoftGlassCard,
  SoftText,
  useSoftTheme,
} from 'react-native-soft-ui'

export default function GlassCardDemo() {
  const { colorFont } = useSoftTheme()
  const { width: windowWidth } = useWindowDimensions()
  // The backdrop the glass cards blur. Wrapping it in a BlurTargetView and
  // passing the ref makes the blur work on Android (no SoftBackground here).
  const blurTarget = useRef<View>(null)

  return (
    <View style={{ flexGrow: 1 }}>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <Image
          key={windowWidth}
          source={require('../assets/img/example_flume.jpg')}
          style={[StyleSheet.absoluteFill, { height: '100%', width: '100%' }]}
          resizeMode="cover"
          resizeMethod={'resize'}
        />
      </BlurTargetView>
      <SafeAreaView style={{ flex: 1 }}>
        <Pressable
          style={styles.back}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={22} color={colorFont} />
        </Pressable>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <SoftGlassCard style={styles.card} blurTarget={blurTarget}>
            <SoftText variant="heading">Liquid Glass</SoftText>
            <SoftText variant="subtext">
              A frosted glass card with subtle gradients and highlights,
              inspired by Apple's design language.
            </SoftText>
          </SoftGlassCard>

          <SoftGlassCard style={styles.smallCard} blurTarget={blurTarget}>
            <SoftText variant="bold">Default</SoftText>
            <SoftText variant="subtext">
              Lorem ipsum dolor sit amet consectetur adipisicing elit.
              Laboriosam, dolorem?
            </SoftText>
          </SoftGlassCard>

          <SoftGlassCard
            style={styles.smallCard}
            borderRadius={16}
            blurTarget={blurTarget}
          >
            <SoftText variant="bold">Custom border radius</SoftText>
            <SoftText variant="subtext">
              Lorem ipsum, dolor sit amet consectetur adipisicing elit. Optio,
              ipsa!
            </SoftText>
          </SoftGlassCard>
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  back: {
    height: 60,
    width: 60,
    marginLeft: 16,
  },
  content: {
    padding: 16,
    paddingTop: 0,
    gap: 16,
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
