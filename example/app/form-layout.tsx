import { useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  CONTENT_SHADOW_MARGIN,
  SMALL_CONTENT_SHADOW_MARGIN,
  SoftBackground,
  SoftButton,
  SoftCheckbox,
  SoftInput,
  SoftRadioButton,
  SoftRadioGroup,
  SoftSelect,
  SoftSwitch,
  SoftText,
} from 'react-native-soft-ui'
import DemoHeader from './components/DemoHeader/DemoHeader'
import ScrollFade from './components/ScrollFade/ScrollFade'

const ROLES = [
  { value: 'dev', label: 'Developer' },
  { value: 'design', label: 'Designer' },
  { value: 'pm', label: 'Product Manager' },
  { value: 'qa', label: 'QA Engineer' },
]

const PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
  { value: 'team', label: 'Team' },
]

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <View>
      <SoftText variant="bold" style={styles.label}>
        {label}
      </SoftText>
      {children}
    </View>
  )
}

export default function FormLayout() {
  const [name, setName] = useState('Ada Lovelace')
  const [email, setEmail] = useState('ada@example.com')
  const [role, setRole] = useState<string | number>('dev')
  const [plan, setPlan] = useState<string | number>('pro')
  const [notify, setNotify] = useState(true)
  const [agree, setAgree] = useState(true)

  return (
    <SoftBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <DemoHeader title="Form" />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollFade>
            <ScrollView
              contentContainerStyle={styles.scrollView}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.content}>
                <SoftText
                  variant="heading"
                  style={[styles.label, { marginBottom: 16 }]}
                >
                  Create account
                </SoftText>

                <Field label="Full name">
                  <SoftInput
                    accessibilityLabel="Full name"
                    placeholder="Ada Lovelace"
                    value={name}
                    onChangeText={setName}
                  />
                </Field>

                <Field label="Email">
                  <SoftInput
                    accessibilityLabel="Email"
                    placeholder="ada@example.com"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </Field>

                <Field label="Role">
                  <SoftSelect
                    accessibilityLabel="Role"
                    options={ROLES}
                    value={role}
                    onValueChange={setRole}
                    placeholder="Select a role"
                  />
                </Field>

                <Field label="Plan">
                  <SoftRadioGroup value={plan} onValueChange={setPlan} gap={4}>
                    {PLANS.map((p) => (
                      <View key={p.value} style={styles.radioRow}>
                        <SoftRadioButton
                          value={p.value}
                          accessibilityLabel={p.label}
                        />
                        <SoftText style={styles.radioLabel}>{p.label}</SoftText>
                      </View>
                    ))}
                  </SoftRadioGroup>
                </Field>

                <View style={styles.switchRow}>
                  <SoftText variant="bold" style={styles.label}>
                    Email notifications
                  </SoftText>
                  <SoftSwitch
                    accessibilityLabel="Email notifications"
                    value={notify}
                    onValueChange={setNotify}
                    variant={'rectangular'}
                    offGlowColor={'red'}
                    onGlowColor={'green'}
                  />
                </View>
              </View>

              <View style={styles.controlsContainer}>
                <View style={styles.checkboxRow}>
                  <SoftCheckbox
                    accessibilityLabel="Agree to terms"
                    checked={agree}
                    onValueChange={setAgree}
                  />
                  <SoftText style={{ flex: 1 }}>
                    I agree to the Terms of Service and Privacy Policy.
                  </SoftText>
                </View>

                <View style={styles.submit}>
                  <SoftButton
                    accessibilityLabel="Create account"
                    fullWidth
                    pulse
                    disabled={!agree}
                  >
                    <SoftText>Create account</SoftText>
                  </SoftButton>
                </View>
              </View>
            </ScrollView>
          </ScrollFade>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SoftBackground>
  )
}

const styles = StyleSheet.create({
  scrollView: {
    padding: 20,
    paddingTop: 32,
    gap: 12,
    paddingBottom: 48,
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  label: {
    paddingHorizontal: CONTENT_SHADOW_MARGIN,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: CONTENT_SHADOW_MARGIN - SMALL_CONTENT_SHADOW_MARGIN,
  },
  radioLabel: {
    fontSize: 16,
  },
  content: {
    gap: 8,
  },
  controlsContainer: {
    gap: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: CONTENT_SHADOW_MARGIN - SMALL_CONTENT_SHADOW_MARGIN,
  },
  submit: {
    marginTop: 8,
  },
})
