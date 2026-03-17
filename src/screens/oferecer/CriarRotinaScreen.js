import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import MapView, { Marker, Circle, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { Btn, Field, Row, GlassCard, BackBtn, ErroBanner } from '../../components';
import { rideApi, authStorage, extrairErro } from '../../services/api';

const DIAS_OPCOES = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB', 'DOM'];
const DIAS_LABEL  = { SEG: 'Seg', TER: 'Ter', QUA: 'Qua', QUI: 'Qui', SEX: 'Sex', SAB: 'Sáb', DOM: 'Dom' };
const RAIOS = [0.5, 1, 2, 3, 5, 10];

export default function CriarRotinaScreen({ navigation }) {
  const [step, setStep] = useState(0); // 0: dados, 1: mapa
  const [location, setLocation] = useState(null);
  const [pinOrigem, setPinOrigem] = useState(null);
  const [form, setForm] = useState({
    origem: '', bairroOrigem: '', destino: '', bairroDestino: '',
    horarioSaida: '', valorPorVaga: '', vagasTotal: '3',
    dataInicio: new Date().toISOString().split('T')[0], modoFixo: false,
  });
  const [diasSelecionados, setDiasSelecionados] = useState([]);
  const [raioAceito, setRaioAceito] = useState(2);
  const [errors, setErrors] = useState({});
  const [erroGlobal, setErroGlobal] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    Location.requestForegroundPermissionsAsync().then(({ status }) => {
      if (status === 'granted') {
        Location.getCurrentPositionAsync({}).then(loc => {
          setLocation(loc.coords);
          setPinOrigem({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        });
      }
    });
  }, []);

  const toggleDia = (d) => setDiasSelecionados(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const validate = () => {
    const e = {};
    if (!form.origem.trim()) e.origem = 'Obrigatório';
    if (!form.bairroOrigem.trim()) e.bairroOrigem = 'Obrigatório';
    if (!form.destino.trim()) e.destino = 'Obrigatório';
    if (!form.bairroDestino.trim()) e.bairroDestino = 'Obrigatório';
    if (!form.horarioSaida.match(/^\d{2}:\d{2}$/)) e.horarioSaida = 'Formato HH:MM';
    if (!form.valorPorVaga || isNaN(form.valorPorVaga)) e.valorPorVaga = 'Inválido';
    if (diasSelecionados.length === 0) e.dias = 'Selecione ao menos um dia';
    return e;
  };

  const salvar = async () => {
    setLoading(true);
    setErroGlobal('');
    try {
      const token = await authStorage.getAccess();
      await rideApi.post('/rotinas', {
        origem: form.origem,
        bairroOrigem: form.bairroOrigem,
        destino: form.destino,
        bairroDestino: form.bairroDestino,
        latOrigem: pinOrigem?.latitude || null,
        lngOrigem: pinOrigem?.longitude || null,
        raioAceito,
        diasDaSemana: diasSelecionados,
        horarioSaida: `${form.horarioSaida}:00`,
        valorPorVaga: parseFloat(form.valorPorVaga),
        vagasTotal: parseInt(form.vagasTotal),
        modoFixo: form.modoFixo,
        dataInicio: form.dataInicio,
      }, token);
      navigation.replace('MinhasRotinas');
    } catch (err) {
      setErroGlobal(extrairErro(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.gradient}>
      <SafeAreaView style={s.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          {step === 0 ? (
            <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
              <BackBtn onPress={() => navigation.goBack()} />
              <Text style={s.title}>Nova Rotina 🗓️</Text>
              <Text style={s.sub}>Passo 1 de 2 — Dados da rota</Text>

              <GlassCard style={{ marginTop: 16 }}>
                <ErroBanner msg={erroGlobal} onClose={() => setErroGlobal('')} />

                <Text style={s.secTitle}>ORIGEM</Text>
                <Field label="Endereço" placeholder="Rua das Flores, 42" value={form.origem} onChangeText={v => set('origem', v)} error={errors.origem} />
                <Field label="Bairro" placeholder="Jardim Simus" value={form.bairroOrigem} onChangeText={v => set('bairroOrigem', v)} error={errors.bairroOrigem} />

                <Text style={s.secTitle}>DESTINO</Text>
                <Field label="Endereço" placeholder="FATEC Sorocaba" value={form.destino} onChangeText={v => set('destino', v)} error={errors.destino} />
                <Field label="Bairro" placeholder="Éden" value={form.bairroDestino} onChangeText={v => set('bairroDestino', v)} error={errors.bairroDestino} />

                <Text style={s.secTitle}>DIAS DA SEMANA</Text>
                <View style={s.diasGrid}>
                  {DIAS_OPCOES.map(d => (
                    <TouchableOpacity key={d} style={[s.diaBtn, diasSelecionados.includes(d) && s.diaBtnAtivo]} onPress={() => toggleDia(d)}>
                      <Text style={[s.diaBtnText, diasSelecionados.includes(d) && s.diaBtnTextAtivo]}>{DIAS_LABEL[d]}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {errors.dias && <Text style={s.erroText}>{errors.dias}</Text>}

                <Text style={s.secTitle}>HORÁRIO E VALOR</Text>
                <Row>
                  <View style={{ flex: 1 }}><Field label="Saída (HH:MM)" placeholder="07:30" keyboardType="numeric" value={form.horarioSaida} onChangeText={v => set('horarioSaida', v)} error={errors.horarioSaida} /></View>
                  <View style={{ flex: 1 }}><Field label="Valor/vaga (R$)" placeholder="5.00" keyboardType="decimal-pad" value={form.valorPorVaga} onChangeText={v => set('valorPorVaga', v)} error={errors.valorPorVaga} /></View>
                </Row>
                <Row>
                  <View style={{ flex: 1 }}><Field label="Vagas" placeholder="3" keyboardType="numeric" value={form.vagasTotal} onChangeText={v => set('vagasTotal', v)} /></View>
                  <View style={{ flex: 1 }}><Field label="Data início" placeholder="2026-03-01" value={form.dataInicio} onChangeText={v => set('dataInicio', v)} /></View>
                </Row>

                <TouchableOpacity style={s.modoFixoBtn} onPress={() => set('modoFixo', !form.modoFixo)}>
                  <View style={[s.checkbox, form.modoFixo && s.checkboxAtivo]}>{form.modoFixo && <Text style={{ color: '#fff', fontSize: 11 }}>✓</Text>}</View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.modoFixoLabel}>Modo fixo</Text>
                    <Text style={s.modoFixoSub}>Passageiros fixos reservam vaga automaticamente</Text>
                  </View>
                </TouchableOpacity>

                <View style={{ marginTop: 20 }}>
                  <Btn label="Próximo: definir localização →" onPress={() => {
                    const e = validate();
                    if (Object.keys(e).length) return setErrors(e);
                    setErrors({});
                    setStep(1);
                  }} />
                </View>
              </GlassCard>
            </ScrollView>
          ) : (
            // ─── Step 1: Mapa ────────────────────────────────
            <View style={{ flex: 1 }}>
              <View style={s.mapaHeader}>
                <BackBtn onPress={() => setStep(0)} />
                <Text style={s.title}>Marque sua origem</Text>
                <Text style={s.sub}>Toque no mapa para definir o ponto de partida</Text>
              </View>

              {location && (
                <MapView
                  style={s.mapa}
                  provider={PROVIDER_DEFAULT}
                  initialRegion={{ latitude: location.latitude, longitude: location.longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }}
                  onPress={e => setPinOrigem(e.nativeEvent.coordinate)}
                >
                  {pinOrigem && (
                    <>
                      <Marker coordinate={pinOrigem} title="Ponto de origem" />
                      <Circle
                        center={pinOrigem}
                        radius={raioAceito * 1000}
                        fillColor="rgba(204,0,255,0.1)"
                        strokeColor="rgba(204,0,255,0.5)"
                        strokeWidth={2}
                      />
                    </>
                  )}
                </MapView>
              )}

              <View style={s.mapaFooter}>
                <Text style={s.raioLabel}>Raio que aceito percorrer:</Text>
                <View style={s.raios}>
                  {RAIOS.map(r => (
                    <TouchableOpacity key={r} style={[s.raioBtn, raioAceito === r && s.raioBtnAtivo]} onPress={() => setRaioAceito(r)}>
                      <Text style={[s.raioText, raioAceito === r && s.raioTextAtivo]}>{r}km</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <ErroBanner msg={erroGlobal} onClose={() => setErroGlobal('')} />
                <Btn label="Criar rotina ✓" loading={loading} onPress={salvar} />
              </View>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 4 },
  sub: { color: colors.muted, fontSize: 13 },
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
  mapa: { flex: 1 },
  mapaHeader: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  mapaFooter: { backgroundColor: '#1a0040', padding: spacing.lg, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  raioLabel: { color: colors.muted, fontSize: 13, marginBottom: 10 },
  raios: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  raioBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  raioBtnAtivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  raioText: { color: colors.muted, fontSize: 13 },
  raioTextAtivo: { color: '#fff' },
});
