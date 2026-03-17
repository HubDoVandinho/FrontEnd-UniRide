import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { Btn, BackBtn, ErroBanner } from '../../components';
import { rideApi, authStorage, extrairErro } from '../../services/api';

const DIAS = { SEG: 'Segunda', TER: 'Terça', QUA: 'Quarta', QUI: 'Quinta', SEX: 'Sexta', SAB: 'Sábado', DOM: 'Domingo' };

export default function DetalhesCaronaScreen({ navigation, route }) {
  const { motoristaId } = route.params;
  const [rotina, setRotina] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingSolicitar, setLoadingSolicitar] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  useEffect(() => {
    carregarAgenda();
  }, []);

  const carregarAgenda = async () => {
    try {
      const token = await authStorage.getAccess();
      const userId = await authStorage.getUserId();
      const data = await rideApi.get(`/participantes/${motoristaId}/agenda`, token);
      setRotina(data.dados);
    } catch (err) {
      setErro(extrairErro(err));
    } finally {
      setLoading(false);
    }
  };

  const solicitarVaga = async (caronaId) => {
    setLoadingSolicitar(true);
    setErro('');
    setSucesso('');
    try {
      const token = await authStorage.getAccess();
      await rideApi.post(`/caronas/${caronaId}/solicitacoes`, {}, token);
      setSucesso('Solicitação enviada! Aguarde a aprovação do motorista.');
    } catch (err) {
      setErro(extrairErro(err));
    } finally {
      setLoadingSolicitar(false);
    }
  };

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <BackBtn onPress={() => navigation.goBack()} />
          <Text style={styles.title}>Agenda do Motorista</Text>

          {loading ? (
            <ActivityIndicator color={colors.accent} size="large" style={{ marginTop: 40 }} />
          ) : erro && !rotina ? (
            <View style={styles.erroBox}>
              <Text style={{ fontSize: 48, marginBottom: 16 }}>🔒</Text>
              <Text style={styles.erroTitle}>Acesso restrito</Text>
              <Text style={styles.erroText}>Você precisa ser amigo deste motorista para ver a agenda completa.</Text>
              <TouchableOpacity style={styles.btnAmizade} onPress={() => navigation.navigate('Amizades')}>
                <Text style={{ color: colors.accent, fontWeight: '600' }}>Enviar solicitação de amizade</Text>
              </TouchableOpacity>
            </View>
          ) : rotina ? (
            <>
              {sucesso ? (
                <View style={styles.sucessoBanner}>
                  <Text style={styles.sucessoText}>✅ {sucesso}</Text>
                </View>
              ) : null}

              {erro ? <ErroBanner msg={erro} onClose={() => setErro('')} /> : null}

              {/* Rota */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>📍 Rota</Text>
                <View style={styles.rota}>
                  <Text style={styles.endereco}>{rotina.origem}</Text>
                  <Text style={styles.rotaSeta}>↓</Text>
                  <Text style={styles.endereco}>{rotina.destino}</Text>
                </View>
              </View>

              {/* Horário */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>🕐 Horário</Text>
                <Text style={styles.horario}>{rotina.horarioSaida?.substring(0, 5)} — {rotina.turno}</Text>
                <View style={styles.dias}>
                  {rotina.diasDaSemana?.sort().map(d => (
                    <View key={d} style={styles.diaTag}>
                      <Text style={styles.diaText}>{DIAS[d]}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Valor e vagas */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>💰 Valor e Vagas</Text>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Por vaga</Text>
                  <Text style={styles.infoValor}>R$ {Number(rotina.valorPorVaga).toFixed(2)}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Total de vagas</Text>
                  <Text style={styles.infoValor}>{rotina.vagasTotal}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Modo</Text>
                  <Text style={styles.infoValor}>{rotina.modoFixo ? 'Fixo' : 'Aberto'}</Text>
                </View>
              </View>

              <Btn
                label="Solicitar vaga"
                loading={loadingSolicitar}
                disabled={!!sucesso}
                onPress={() => {
                  // Para solicitar, precisamos de uma caronaId — navega para lista de caronas da rotina
                  navigation.navigate('CaronasDaRotina', { rotinaId: rotina.id, motoristaId });
                }}
              />
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: spacing.lg },
  card: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.xl, padding: spacing.md, marginBottom: 12 },
  cardTitle: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  rota: { gap: 4 },
  endereco: { color: colors.text, fontSize: 14, lineHeight: 20 },
  rotaSeta: { color: colors.muted, fontSize: 16, marginLeft: 4 },
  horario: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 10 },
  dias: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  diaTag: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  diaText: { color: colors.muted, fontSize: 12 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  infoLabel: { color: colors.muted, fontSize: 13 },
  infoValor: { color: colors.text, fontSize: 13, fontWeight: '600' },
  erroBox: { alignItems: 'center', paddingTop: 40 },
  erroTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 8 },
  erroText: { color: colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  btnAmizade: { padding: 14 },
  sucessoBanner: { backgroundColor: 'rgba(74,222,128,0.12)', borderWidth: 1, borderColor: colors.success, borderRadius: radius.md, padding: 12, marginBottom: 16 },
  sucessoText: { color: colors.success, fontSize: 13, lineHeight: 20 },
});
