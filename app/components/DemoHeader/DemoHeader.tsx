import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import SoftButton from '../../../components/SoftButton/SoftButton'
import SoftText from '../../../components/SoftText/SoftText'
import { useSoftTheme } from '../../../theming/hooks/useSoftTheme'

interface DemoHeaderProps {
  title: string
}

export default function DemoHeader({ title }: DemoHeaderProps) {
  const { colorFont } = useSoftTheme()

  return (
    <View style={styles.header}>
      <SoftButton
        accessibilityLabel="Go back"
        onPress={() => router.back()}
        width={60}
        height={60}
        cornerRadius={30}
      >
        <Ionicons name="chevron-back" size={24} color={colorFont.toString()} />
      </SoftButton>
      <SoftText variant={'bold'}>{title}</SoftText>
      <View style={{ width: 60 }} />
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
})
