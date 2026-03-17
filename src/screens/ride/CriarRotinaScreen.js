import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { Btn, Field, Row, GlassCard, BackBtn, ErroBanner } from '../../components';
import { rideApi, authStorage, extrairErro } from '../../services/api';

const DIAS_OPCOES = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB', 'DOM'];
const DIAS_LABEL = { SEG: 'Seg', TER: 'Ter', QUA: 'Qua', QUI: 'Qui', SEX: 'Sex', SAB: 'Sáb', DOM: 'Dom' };

export default function CriarRotinaScreen({ navigation }) {
  const [form, setForm] = useState({
    origem: '', bairroOrigem: '', destino: '', bairroDestino: '',
    horarioSaida: '', valorPorVaga: '', vagasTotal: '3',
    dataInicio: new Date().toISOString().split('T')[0],
    modoFixo: false,
  });
  const [diasSelecionados, setDiasSelecionados] = useState([]);
  const [errors, setErrors] = useState({});
  const [erroGlobal, setErroGlobal] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleDia = (dia) => {
    setDiasSelecionados(prev =>
      prev.includes(dia) ? prev.filter(d => d !== dia) : [...prev, dia]
    );
  };

  const validate = () => {
    const e = {};
    if (!form.origem.trim()) e.origem = 'Obrigatório';
    if (!form.bairroOrigem.trim()) e.bairroOrigem = 'Obrigatório';
    if (!form.destino.trim()) e.destino = 'Obrigatório';
    if (!form.bairroDestino.trim()) e.bairroDestino = 'Obrigatório';
    if (!form.horarioSaida.match(/^\d{2}:\d{2}$/)) e.horarioSaida = 'Formato HH:MM';
    if (!form.valorPorVaga || isNaN(form.valorPorVaga)) e.valorPorVaga = 'Valor inválido';
    if (diasSelecionados.length === 0) e.dias = 'Selecione ao menos um dia';
    return e;
  };

  const salvar = async () => {
    const e = validate();
    if (Object.keys(e).length) return setErrors(e);
    setLoading(true);
    setErroGlobal('');
    try {
      const token = await authStorage.getAccess();
      const userId = await authStorage.getUserId();
      const instituicaoId = await authStorage.getInstituicaoId();
      await rideApi.post('/rotinas', {
        origem: form.origem,
        bairroOrigem: form.bairroOrigem,
        destino: form.destino,
        bairroDestino: form.bairroDestino,
        diasDaSemana: diasSelecionados,
        horarioSaida: `${form.horarioSaida}:00`,
        valorPorVaga: parseFloat(form.valorPorVaga),
        vagasTotal: parseInt(form.vagasTotal),
        modoFixo: form.modoFixo,
        dataInicio: form.dataInicio,
      }, token);
      navigation.navigate('MinhasRotinas', { atualizar: true });
    } catch (err) {
      setErroGlobal(extrairErro(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <BackBtn onPress={() => navigation.goBack()} />
            <Text style={styles.title}>Nova Rotina 🗓️</Text>
            <Text style={styles.sub}>Crie sua rota semanal de caronas</Text>

            <GlassCard style={{ marginTop: 20 }}>
              <ErroBanner msg={erroGlobal} onClose={() => setErroGlobal('')} />

              <Text style={styles.secTitle}>ORIGEM</Text>
              <Field label="Endereço completo" placeholder="Rua das Flores, 42" value={form.origem} onChangeText={v => set('origem', v)} error={errors.origem} />
              <Field label="Bairro" placeholder="Jardim Simus" value={form.bairroOrigem} onChangeText={v => set('bairroOrigem', v)} error={errors.bairroOrigem} />

              <Text style={styles.secTitle}>DESTINO</Text>
              <Field label="Endereço completo" placeholder="FATEC Sorocaba" value={form.destino} onChangeText={v => set('destino', v)} error={errors.destino} />
              <Field label="Bairro" placeholder="Éden" value={form.bairroDestino} onChangeText={v => set('bairroDestino', v)} error={errors.bairroDestino} />

              <Text style={styles.secTitle}>DIAS DA SEMANA</Text>
              <View style={styles.diasGrid}>
                {DIAS_OPCOES.map(d => (
                  <TouchableOpacity
                    key={d}
                    style={[styles.diaBtn, diasSelecionados.includes(d) && styles.diaBtnAtivo]}
                    onPress={() => toggleDia(d)}
                  >
                    <Text style={[styles.diaBtnText, diasSelecionados.includes(d) && styles.diaBtnTextAtivo]}>
                      {DIAS_LABEL[d]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              {errors.dias && <Text style={styles.erroText}>{errors.dias}</Text>}

              <Text style={styles.secTitle}>HORÁRIO E VALOR</Text>
              <Row>
                <View style={{ flex: 1 }}>
                  <Field label="Saída (HH:MM)" placeholder="07:30" keyboardType="numeric"
                    value={form.horarioSaida} onChangeText={v => set('horarioSaida', v)} error={errors.horarioSaida} />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label="Valor por vaga (R$)" placeholder="5.00" keyboardType="decimal-pad"
                    value={form.valorPorVaga} onChangeText={v => set('valorPorVaga', v)} error={errors.valorPorVaga} />
                </View>
              </Row>
              <Row>
                <View style={{ flex: 1 }}>
                  <Field label="Total de vagas" placeholder="3" keyboardType="numeric"
                    value={form.vagasTotal} onChangeText={v => set('vagasTotal', v)} />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label="Data início" placeholder="2026-03-01"
                    value={form.dataInicio} onChangeText={v => set('dataInicio', v)} />
                </View>
              </Row>

              <TouchableOpacity style={styles.modoFixoBtn} onPress={() => set('modoFixo', !form.modoFixo)}>
                <View style={[styles.checkbox, form.modoFixo && styles.checkboxAtivo]}>
                  {form.modoFixo && <Text style={{ color: '#fff', fontSize: 11 }}>✓</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modoFixoLabel}>Modo fixo</Text>
                  <Text style={styles.modoFixoSub}>Passageiros fixos reservam vaga toda semana automaticamente</Text>
                </View>
              </TouchableOpacity>

              <View style={{ marginTop: 20 }}>
                <Btn label="Criar rotina" loading={loading} onPress={salvar} />
              </View>
            </GlassCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 4 },
  sub: { color: colors.muted, fontSize: 14 },
  secTitle: { fontSize: 11, fontWeight: '600', color: colors.muted, letterSpacing: 1, marginBottom: 10, marginTop: 4 },
  diasGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  diaBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  diaBtnAtivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  diaBtnText: { color: colors.muted, fontSize: 13, fontWeight: '500' },
  diaBtnTextAtivo: { color: '#fff' },
  erroText: { fontSize: 11, color: colors.error, marginBottom: 10 },
  modoFixoBtn: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 8 },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)', backgroundColor: 'rgba(255,255,255,0.08)', justifyContent: 'center', alignItems: 'center', marginTop: 2 },
  checkboxAtivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  modoFixoLabel: { color: colors.text, fontSize: 14, fontWeight: '500' },
  modoFixoSub: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 2 },
});
