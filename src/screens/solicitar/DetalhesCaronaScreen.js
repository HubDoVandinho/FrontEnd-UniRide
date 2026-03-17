import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { Btn, BackBtn, ErroBanner } from '../../components';
import { rideApi, authStorage, extrairErro } from '../../services/api';

const DIAS = { SEG: 'Segunda', TER: 'Terça', QUA: 'Quarta', QUI: 'Quinta', SEX: 'Sexta', SAB: 'Sábado', DOM: 'Domingo' };

export default function DetalhesCaronaScreen({ navigation, route }) {
  const { motoristaId, rotinaId } = route.params;
  const [rotina, setRotina] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingSolicitar, setLoadingSolicitar] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  useEffect(() => { carregarAgenda(); }, []);

  const carregarAgenda = async () => {
    try {
      const token = await authStorage.getAccess();
      const data = await rideApi.get(`/participantes/${motoristaId}/agenda`, token);
      setRotina(data.dados);
    } catch (err) {
      setErro(extrairErro(err));
    } finally {
      setLoading(false);
    }
  };

  const solicitarVaga = async () => {
    setLoadingSolicitar(true);
    setErro('');
    setSucesso('');
    try {
      const token = await authStorage.getAccess();
      // Busca a próxima carona agendada desta rotina
      const caronasData = await rideApi.get(`/caronas/buscar?lat=0&lng=0&raio=99999`, token);
      const carona = (caronasData.dados || []).find(c => c.id === rotinaId || c.motoristaId === motoristaId);
      if (!carona) throw { mensagem: 'Nenhuma carona agendada encontrada para esta rotina.' };
      await rideApi.post(`/caronas/${carona.id}/solicitacoes`, {}, token);
      setSucesso('Solicitação enviada! Aguarde a aprovação do motorista.');
    } catch (err) {
      setErro(extrairErro(err));
    } finally {
      setLoadingSolicitar(false);
    }
  };

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.gradient}>
      <SafeAreaView style={s.safe}>
        <ScrollView contentContainerStyle={s.scroll}>
          <BackBtn onPress={() => navigation.goBack()} />
          <Text style={s.title}>Detalhes da Carona</Text>

          {loading ? (
            <ActivityIndicator color={colors.accent} size="large" style={{ marginTop: 40 }} />
          ) : erro && !rotina ? (
            <View style={s.erroBox}>
              <Text style={{ fontSize: 48, marginBottom: 16 }}>🔒</Text>
              <Text style={s.erroTitle}>Acesso restrito</Text>
              <Text style={s.erroText}>Você precisa ser amigo deste motorista para ver os detalhes completos.</Text>
            </View>
          ) : rotina ? (
            <>
              {sucesso ? (
                <View style={s.sucessoBanner}>
                  <Text style={s.sucessoText}>✅ {sucesso}</Text>
                </View>
              ) : null}
              {erro ? <ErroBanner msg={erro} onClose={() => setErro('')} /> : null}

              <View style={s.card}>
                <Text style={s.cardTitle}>📍 Rota</Text>
                <Text style={s.endereco}>{rotina.origem}</Text>
                <Text style={s.seta}>↓</Text>
                <Text style={s.endereco}>{rotina.destino}</Text>
              </View>

              <View style={s.card}>
                <Text style={s.cardTitle}>🕐 Horário</Text>
                <Text style={s.horario}>{rotina.horarioSaida?.substring(0, 5)} — {rotina.turno}</Text>
                <View style={s.dias}>
                  {rotina.diasDaSemana?.sort().map(d => (
                    <View key={d} style={s.diaTag}><Text style={s.diaText}>{DIAS[d]}</Text></View>
                  ))}
                </View>
              </View>

              <View style={s.card}>
                <Text style={s.cardTitle}>💰 Valor e Vagas</Text>
                {[
                  ['Por vaga', `R$ ${Number(rotina.valorPorVaga).toFixed(2)}`],
                  ['Total de vagas', rotina.vagasTotal],
                  ['Raio aceito', `${rotina.raioAceito} km`],
                  ['Modo', rotina.modoFixo ? 'Fixo' : 'Aberto'],
                ].map(([k, v]) => (
                  <View key={k} style={s.infoRow}>
                    <Text style={s.infoKey}>{k}</Text>
                    <Text style={s.infoVal}>{v}</Text>
                  </View>
                ))}
              </View>

              {!sucesso && (
                <Btn label="Solicitar vaga" loading={loadingSolicitar} onPress={solicitarVaga} />
              )}
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: spacing.lg },
  card: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.xl, padding: spacing.md, marginBottom: 12 },
  cardTitle: { fontSize: 11, fontWeight: '600', color: colors.muted, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  endereco: { color: colors.text, fontSize: 14, lineHeight: 20 },
  seta: { color: colors.muted, fontSize: 16, marginLeft: 4, marginVertical: 2 },
  horario: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 10 },
  dias: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  diaTag: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  diaText: { color: colors.muted, fontSize: 12 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  infoKey: { color: colors.muted, fontSize: 13 },
  infoVal: { color: colors.text, fontSize: 13, fontWeight: '600' },
  erroBox: { alignItems: 'center', paddingTop: 40 },
  erroTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 8 },
  erroText: { color: colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 22 },
  sucessoBanner: { backgroundColor: 'rgba(74,222,128,0.12)', borderWidth: 1, borderColor: colors.success, borderRadius: radius.md, padding: 12, marginBottom: 16 },
  sucessoText: { color: colors.success, fontSize: 13, lineHeight: 20 },
});
