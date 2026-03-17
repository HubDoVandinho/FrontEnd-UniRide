import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme';
import { Btn, Field, Row, GlassCard, BackBtn, StepBar, SelectField, ErroBanner } from '../../components';
import { api, authStorage, extrairErro, mascaraCPF, mascaraTelefone } from '../../services/api';

const INST = [
  { v: '1', l: 'FATEC Sorocaba' }, { v: '2', l: 'UNICAMP' },
  { v: '3', l: 'PUC-Campinas' },  { v: '4', l: 'USF — Itatiba' }, { v: '5', l: 'USP' },
];

export default function CadastroScreen({ navigation }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    nome: '', sobrenome: '', nomeSocial: '', email: '', senha: '', confirmarSenha: '',
    cpf: '', telefone: '', instituicaoId: '1',
    cep: '', estado: '', cidade: '', bairro: '', rua: '', numero: '', complemento: '',
  });
  const [errors, setErrors] = useState({});
  const [erroGlobal, setErroGlobal] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (step === 0) {
      if (!form.nome.trim()) e.nome = 'Obrigatório';
      if (!form.sobrenome.trim()) e.sobrenome = 'Obrigatório';
      if (!form.email) e.email = 'Obrigatório';
      else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'E-mail inválido';
      if (!form.senha || form.senha.length < 8) e.senha = 'Mínimo 8 caracteres';
      if (form.senha !== form.confirmarSenha) e.confirmarSenha = 'Não coincidem';
      if (!form.cpf || form.cpf.replace(/\D/g, '').length < 11) e.cpf = 'CPF inválido';
      if (!form.telefone || form.telefone.replace(/\D/g, '').length < 10) e.telefone = 'Inválido';
    }
    return e;
  };

  const next = async () => {
    const e = validate();
    if (Object.keys(e).length) return setErrors(e);
    setErrors({});
    if (step < 2) { setStep(s => s + 1); return; }
    setLoading(true);
    setErroGlobal('');
    try {
      await api.post('/participantes/passageiros', {
        nome: `${form.nome} ${form.sobrenome}`.trim(),
        nomeSocial: form.nomeSocial || null,
        email: form.email, senha: form.senha,
        cpf: form.cpf, telefone: form.telefone.replace(/\D/g, ''),
        instituicaoId: Number(form.instituicaoId),
      });
      const loginData = await api.post('/auth/login', { email: form.email, senha: form.senha });
      await authStorage.salvar(loginData.dados.accessToken, loginData.dados.refreshToken);
      navigation.navigate('OfertaMotorista');
    } catch (err) {
      setErroGlobal(extrairErro(err));
      setStep(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.grad}>
      <SafeAreaView style={s.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
            <BackBtn onPress={step === 0 ? () => navigation.goBack() : () => setStep(p => p - 1)} />
            <Text style={s.title}>{['Criar sua conta', 'Endereço', 'Tudo certo?'][step]}</Text>
            <Text style={s.sub}>{['Passo 1 de 3 — Dados pessoais', 'Passo 2 de 3 — Endereço (opcional)', 'Passo 3 de 3 — Confirme seus dados'][step]}</Text>
            <StepBar total={3} current={step} />
            <GlassCard>
              <ErroBanner msg={erroGlobal} onClose={() => setErroGlobal('')} />

              {step === 0 && (<>
                <Row>
                  <View style={{ flex: 1 }}><Field label="Nome" placeholder="João" value={form.nome} onChangeText={v => set('nome', v)} error={errors.nome} /></View>
                  <View style={{ flex: 1 }}><Field label="Sobrenome" placeholder="Silva" value={form.sobrenome} onChangeText={v => set('sobrenome', v)} error={errors.sobrenome} /></View>
                </Row>
                <Field label="Nome social (opcional)" placeholder="Como prefere ser chamado" value={form.nomeSocial} onChangeText={v => set('nomeSocial', v)} />
                <Field label="E-mail" keyboardType="email-address" autoCapitalize="none" placeholder="joao@fatec.edu.br" value={form.email} onChangeText={v => set('email', v)} error={errors.email} />
                <Row>
                  <View style={{ flex: 1 }}><Field label="Senha" secureTextEntry placeholder="Mín. 8 car." value={form.senha} onChangeText={v => set('senha', v)} error={errors.senha} /></View>
                  <View style={{ flex: 1 }}><Field label="Confirmar" secureTextEntry placeholder="••••••••" value={form.confirmarSenha} onChangeText={v => set('confirmarSenha', v)} error={errors.confirmarSenha} /></View>
                </Row>
                <Row>
                  <View style={{ flex: 1 }}><Field label="CPF" keyboardType="numeric" placeholder="000.000.000-00" value={form.cpf} onChangeText={v => set('cpf', mascaraCPF(v))} error={errors.cpf} /></View>
                  <View style={{ flex: 1 }}><Field label="Telefone" keyboardType="numeric" placeholder="(00) 00000-0000" value={form.telefone} onChangeText={v => set('telefone', mascaraTelefone(v))} error={errors.telefone} /></View>
                </Row>
                <SelectField label="Instituição" value={form.instituicaoId} options={INST} onChange={v => set('instituicaoId', v)} />
              </>)}

              {step === 1 && (<>
                <View style={s.infoBanner}><Text style={{ color: colors.muted, fontSize: 13 }}>💡 Opcional. Seu endereço nunca é exibido publicamente.</Text></View>
                <Row>
                  <View style={{ flex: 1 }}><Field label="CEP" keyboardType="numeric" placeholder="00000-000" value={form.cep} onChangeText={v => set('cep', v)} /></View>
                  <View style={{ flex: 1 }}><Field label="Estado" placeholder="SP" value={form.estado} onChangeText={v => set('estado', v)} /></View>
                </Row>
                <Row>
                  <View style={{ flex: 1 }}><Field label="Cidade" placeholder="Sorocaba" value={form.cidade} onChangeText={v => set('cidade', v)} /></View>
                  <View style={{ flex: 1 }}><Field label="Bairro" placeholder="Centro" value={form.bairro} onChangeText={v => set('bairro', v)} /></View>
                </Row>
                <Row>
                  <View style={{ flex: 1 }}><Field label="Rua" placeholder="Av. Paulista" value={form.rua} onChangeText={v => set('rua', v)} /></View>
                  <View style={{ flex: 1 }}><Field label="Número" keyboardType="numeric" placeholder="100" value={form.numero} onChangeText={v => set('numero', v)} /></View>
                </Row>
                <Field label="Complemento" placeholder="Apto 42" value={form.complemento} onChangeText={v => set('complemento', v)} />
              </>)}

              {step === 2 && (<>
                {[['Nome', `${form.nome} ${form.sobrenome}`], ['Nome social', form.nomeSocial], ['E-mail', form.email], ['CPF', form.cpf], ['Telefone', form.telefone], ['Instituição', INST.find(i => i.v === form.instituicaoId)?.l]].filter(([, v]) => v).map(([k, v]) => (
                  <View key={k} style={s.reviewRow}>
                    <Text style={{ fontSize: 13, color: colors.muted }}>{k}</Text>
                    <Text style={{ fontSize: 13, fontWeight: '500', color: colors.text, maxWidth: '55%', textAlign: 'right' }} numberOfLines={1}>{v}</Text>
                  </View>
                ))}
              </>)}

              <View style={{ marginTop: 20 }}>
                <Btn label={step < 2 ? 'Continuar →' : 'Criar minha conta'} loading={loading} onPress={next} />
                {step === 1 && <View style={{ marginTop: 10 }}><Btn label="Pular por agora" variant="ghost" onPress={() => setStep(2)} /></View>}
              </View>
            </GlassCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  grad: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 4 },
  sub: { color: colors.muted, fontSize: 13 },
  infoBanner: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: 12, marginBottom: 16 },
  reviewRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: 12, marginBottom: 8 },
});
