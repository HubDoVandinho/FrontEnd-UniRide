import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme';
import { Btn, Field, GlassCard, BackBtn, ErroBanner } from '../../components';
import { api, extrairErro } from '../../services/api';

export default function EsqueciScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erroGlobal, setErroGlobal] = useState('');

  const enviar = async () => {
    if (!email) return;
    setLoading(true);
    setErroGlobal('');
    try {
      await api.post('/auth/esqueci-senha', { email });
      setSent(true);
    } catch (err) {
      setErroGlobal(extrairErro(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.grad}>
      <SafeAreaView style={s.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
            <BackBtn onPress={() => navigation.goBack()} />
            {!sent ? (
              <>
                <Text style={s.title}>Redefinir senha 🔑</Text>
                <Text style={s.sub}>Informe seu e-mail e enviaremos um link para criar uma nova senha.</Text>
                <GlassCard style={{ marginTop: 24 }}>
                  <ErroBanner msg={erroGlobal} onClose={() => setErroGlobal('')} />
                  <Field label="E-mail" keyboardType="email-address" autoCapitalize="none"
                    placeholder="seu@fatec.edu.br" value={email} onChangeText={setEmail} />
                  <Btn label="Enviar link de redefinição" loading={loading} onPress={enviar} />
                </GlassCard>
              </>
            ) : (
              <View style={s.successBox}>
                <Text style={{ fontSize: 64, marginBottom: 20 }}>📨</Text>
                <Text style={s.successTitle}>Link enviado!</Text>
                <Text style={s.successText}>
                  Enviamos para <Text style={{ color: colors.text, fontWeight: '600' }}>{email}</Text>.{'\n'}O link expira em 30 minutos.
                </Text>
                <Btn label="Voltar ao login" variant="white" onPress={() => navigation.navigate('Login')} />
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  grad: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 8 },
  sub: { color: colors.muted, fontSize: 14, lineHeight: 22 },
  successBox: { alignItems: 'center', paddingTop: 60 },
  successTitle: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 12 },
  successText: { color: colors.muted, fontSize: 14, lineHeight: 22, textAlign: 'center', marginBottom: 36 },
});
