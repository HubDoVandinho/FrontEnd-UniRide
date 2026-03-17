import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme';
import { Btn, Field, Row, GlassCard, BackBtn, StepBar, SelectField, ErroBanner } from '../../components';
import { api, authStorage, extrairErro } from '../../services/api';

const VAGAS = [1,2,3,4,5,6,7].map(n => ({ v: String(n), l: `${n} ${n===1?'vaga':'vagas'}` }));

export default function CadastroMotoristaScreen({ navigation }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ cnh: '', placa: '', modelo: '', marca: '', cor: '', ano: '', capacidade: '4' });
  const [errors, setErrors] = useState({});
  const [erroGlobal, setErroGlobal] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.cnh) e.cnh = 'Obrigatório';
    if (!form.placa) e.placa = 'Obrigatório';
    if (!form.modelo) e.modelo = 'Obrigatório';
    if (!form.marca) e.marca = 'Obrigatório';
    if (!form.ano) e.ano = 'Obrigatório';
    if (!form.cor) e.cor = 'Obrigatório';
    return e;
  };

  const next = async () => {
    if (step === 0) {
      const e = validate();
      if (Object.keys(e).length) return setErrors(e);
      setErrors({});
      setStep(1);
      return;
    }
    setLoading(true);
    setErroGlobal('');
    try {
      const token = await authStorage.getAccess();
      await api.put('/participantes/me/promover-motorista', {
        cnh: form.cnh,
        veiculo: { placa: form.placa, modelo: form.modelo, marca: form.marca, cor: form.cor, ano: Number(form.ano), capacidade: Number(form.capacidade) },
      }, token);
      const refreshData = await api.post('/auth/refresh', {}, token);
      await authStorage.salvar(refreshData.dados.accessToken, refreshData.dados.refreshToken);
      navigation.navigate('Sucesso', { tipo: 'motorista' });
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
            <BackBtn onPress={step === 0 ? () => navigation.goBack() : () => setStep(0)} />
            <Text style={s.title}>{step === 0 ? 'Seu veículo' : 'Confirmar dados'}</Text>
            <Text style={s.sub}>{step === 0 ? 'Passo 1 de 2 — CNH e veículo' : 'Passo 2 de 2 — Revise antes de confirmar'}</Text>
            <StepBar total={2} current={step} />
            <GlassCard>
              <ErroBanner msg={erroGlobal} onClose={() => setErroGlobal('')} />
              {step === 0 && (<>
                <Field label="Número da CNH" keyboardType="numeric" placeholder="00000000000" value={form.cnh} onChangeText={v => set('cnh', v)} error={errors.cnh} />
                <View style={s.sep} />
                <Row>
                  <View style={{ flex: 1 }}><Field label="Placa" placeholder="ABC1D23" autoCapitalize="characters" value={form.placa} onChangeText={v => set('placa', v.toUpperCase())} error={errors.placa} /></View>
                  <View style={{ flex: 1 }}><Field label="Ano" keyboardType="numeric" placeholder="2020" value={form.ano} onChangeText={v => set('ano', v)} error={errors.ano} /></View>
                </Row>
                <Row>
                  <View style={{ flex: 1 }}><Field label="Marca" placeholder="Volkswagen" value={form.marca} onChangeText={v => set('marca', v)} error={errors.marca} /></View>
                  <View style={{ flex: 1 }}><Field label="Modelo" placeholder="Gol" value={form.modelo} onChangeText={v => set('modelo', v)} error={errors.modelo} /></View>
                </Row>
                <Row>
                  <View style={{ flex: 1 }}><Field label="Cor" placeholder="Branco" value={form.cor} onChangeText={v => set('cor', v)} error={errors.cor} /></View>
                  <View style={{ flex: 1 }}><SelectField label="Vagas" value={form.capacidade} options={VAGAS} onChange={v => set('capacidade', v)} /></View>
                </Row>
              </>)}
              {step === 1 && (<>
                {[['CNH', form.cnh], ['Placa', form.placa], ['Marca / Modelo', `${form.marca} ${form.modelo}`], ['Ano', form.ano], ['Cor', form.cor], ['Vagas', form.capacidade]].map(([k, v]) => (
                  <View key={k} style={s.reviewRow}>
                    <Text style={{ fontSize: 13, color: colors.muted }}>{k}</Text>
                    <Text style={{ fontSize: 13, fontWeight: '500', color: colors.text }}>{v}</Text>
                  </View>
                ))}
              </>)}
              <View style={{ marginTop: 20 }}>
                <Btn label={step < 1 ? 'Continuar →' : 'Confirmar e virar motorista 🚗'} loading={loading} onPress={next} />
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
  sep: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 16 },
  reviewRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: 12, marginBottom: 8 },
});
