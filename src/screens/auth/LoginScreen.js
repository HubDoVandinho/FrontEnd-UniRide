import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme';
import { Btn, Field, GlassCard, BackBtn, ErroBanner } from '../../components';
import { api, authStorage, extrairErro } from '../../services/api';

export default function LoginScreen({ navigation }) {
  const [form, setForm] = useState({ email: '', senha: '' });
  const [errors, setErrors] = useState({});
  const [erroGlobal, setErroGlobal] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    const e = {};
    if (!form.email) e.email = 'E-mail obrigatório';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'E-mail inválido';
    if (!form.senha) e.senha = 'Senha obrigatória';
    if (Object.keys(e).length) return setErrors(e);
    setLoading(true);
    setErroGlobal('');
    try {
      const data = await api.post('/auth/login', { email: form.email, senha: form.senha });
      await authStorage.salvar(data.dados.accessToken, data.dados.refreshToken);
      if (data.dados.instituicaoId) await authStorage.salvarInstituicao(data.dados.instituicaoId);
      navigation.replace('Main');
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
            <Text style={s.title}>Bem-vindo de volta 👋</Text>
            <Text style={s.sub}>Entre com sua conta universitária</Text>
            <GlassCard style={{ marginTop: 24 }}>
              <ErroBanner msg={erroGlobal} onClose={() => setErroGlobal('')} />
              <Field label="E-mail" keyboardType="email-address" autoCapitalize="none"
                placeholder="seu@fatec.edu.br" value={form.email} onChangeText={v => set('email', v)} error={errors.email} />
              <View>
                <Field label="Senha" secureTextEntry={!showPass} placeholder="••••••••"
                  value={form.senha} onChangeText={v => set('senha', v)} error={errors.senha} />
                <TouchableOpacity onPress={() => setShowPass(!showPass)} style={s.showPass}>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>{showPass ? 'Ocultar' : 'Ver'}</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('Esqueci')} style={s.forgotWrap}>
                <Text style={s.forgot}>Esqueci a senha</Text>
              </TouchableOpacity>
              <Btn label="Entrar" loading={loading} onPress={submit} />
            </GlassCard>
            <TouchableOpacity onPress={() => navigation.navigate('Cadastro')} style={s.cadastroWrap}>
              <Text style={s.cadastroText}>Não tem conta? <Text style={s.cadastroLink}>Cadastre-se</Text></Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  grad: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 6 },
  sub: { color: colors.muted, fontSize: 14 },
  showPass: { position: 'absolute', right: 14, top: 34 },
  forgotWrap: { alignItems: 'flex-end', marginBottom: 20 },
  forgot: { color: 'rgba(255,180,255,0.9)', fontSize: 13, fontWeight: '500' },
  cadastroWrap: { alignItems: 'center', marginTop: 24 },
  cadastroText: { color: colors.muted, fontSize: 14 },
  cadastroLink: { color: 'rgba(255,180,255,0.9)', fontWeight: '600' },
});
