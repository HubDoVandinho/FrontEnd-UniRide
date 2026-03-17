import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { rideApi, authStorage, extrairErro } from '../../services/api';

const TURNOS = [
  { v: null, l: 'Todos' },
  { v: 'MANHA', l: '🌅 Manhã' },
  { v: 'TARDE', l: '☀️ Tarde' },
  { v: 'NOITE', l: '🌙 Noite' },
];

const DIAS = { SEG: 'Seg', TER: 'Ter', QUA: 'Qua', QUI: 'Qui', SEX: 'Sex', SAB: 'Sáb', DOM: 'Dom' };

export default function MuralScreen({ navigation }) {
  const [caronas, setCaronas] = useState([]);
  const [turnoFiltro, setTurnoFiltro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [erro, setErro] = useState('');
  const [tipo, setTipo] = useState(null);

  const carregar = useCallback(async () => {
    try {
      const token = await authStorage.getAccess();
      const t = await authStorage.getTipo();
      setTipo(t);
      const path = turnoFiltro ? `/caronas/mural?turno=${turnoFiltro}` : '/caronas/mural';
      const data = await rideApi.get(path, token);
      setCaronas(data.dados || []);
      setErro('');
    } catch (err) {
      setErro(extrairErro(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [turnoFiltro]);

  useEffect(() => { carregar(); }, [carregar]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('DetalhesCarona', { rotinaId: item.rotinaId, motoristaId: item.motoristaId })}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bairroOrigem}>📍 {item.bairroOrigem}</Text>
          <Text style={styles.seta}>↓</Text>
          <Text style={styles.bairroDestino}>🏫 {item.bairroDestino}</Text>
        </View>
        <View style={styles.turnoTag}>
          <Text style={styles.turnoText}>{item.turno}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.dias}>
          {item.diasDaSemana?.sort().map(d => (
            <View key={d} style={styles.diaTag}>
              <Text style={styles.diaText}>{DIAS[d]}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.horario}>🕐 {item.horarioSaida?.substring(0, 5)}</Text>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.valor}>R$ {Number(item.valorPorVaga).toFixed(2)}/vaga</Text>
        <Text style={styles.vagas}>🪑 {item.vagasDisponiveis}</Text>
        {item.avaliacaoMedia && <Text style={styles.avaliacao}>⭐ {Number(item.avaliacaoMedia).toFixed(1)}</Text>}
        <Text style={styles.verMais}>Ver →</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>Mural de Caronas 🚗</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {tipo === 'Motorista' && (
              <TouchableOpacity onPress={() => navigation.navigate('MinhasRotinas')}>
                <Text style={styles.btnHeader}>Rotinas</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => navigation.navigate('MinhasSolicitacoes')}>
              <Text style={styles.btnHeader}>Pedidos</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.filtros}>
          {TURNOS.map(t => (
            <TouchableOpacity key={String(t.v)} style={[styles.filtroBtn, turnoFiltro === t.v && styles.filtroBtnAtivo]} onPress={() => setTurnoFiltro(t.v)}>
              <Text style={[styles.filtroText, turnoFiltro === t.v && styles.filtroTextAtivo]}>{t.l}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator color={colors.accent} size="large" style={{ marginTop: 60 }} />
        ) : erro ? (
          <View style={styles.erroBox}>
            <Text style={styles.erroText}>⚠️ {erro}</Text>
            <TouchableOpacity onPress={carregar}><Text style={{ color: colors.accent, marginTop: 12 }}>Tentar novamente</Text></TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={caronas}
            keyExtractor={(item, i) => String(item.rotinaId || i)}
            renderItem={renderItem}
            contentContainerStyle={styles.lista}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
            ListEmptyComponent={
              <View style={styles.vazio}>
                <Text style={{ fontSize: 48, marginBottom: 16 }}>🔍</Text>
                <Text style={styles.vazioText}>Nenhuma carona disponível</Text>
                <Text style={styles.vazioSub}>Tente outro turno ou volte mais tarde</Text>
              </View>
            }
          />
        )}

        {tipo === 'Motorista' && (
          <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CriarRotina')}>
            <Text style={styles.fabText}>+</Text>
          </TouchableOpacity>
        )}
      </SafeAreaView>
    </LinearGradient>
  );

  function onRefresh() { setRefreshing(true); carregar(); }
}

const styles = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  btnHeader: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  filtros: { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: 8, marginBottom: spacing.md },
  filtroBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  filtroBtnAtivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  filtroText: { color: colors.muted, fontSize: 13, fontWeight: '500' },
  filtroTextAtivo: { color: '#fff' },
  lista: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
  card: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.xl, padding: spacing.md, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  bairroOrigem: { color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 2 },
  seta: { color: colors.muted, fontSize: 12, marginLeft: 4, marginBottom: 2 },
  bairroDestino: { color: colors.text, fontSize: 14, fontWeight: '600' },
  turnoTag: { backgroundColor: 'rgba(204,0,255,0.2)', borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3, height: 24 },
  turnoText: { color: colors.accent, fontSize: 11, fontWeight: '600' },
  cardBody: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  dias: { flexDirection: 'row', gap: 4, flexWrap: 'wrap', flex: 1 },
  diaTag: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  diaText: { color: colors.muted, fontSize: 11 },
  horario: { color: colors.text, fontSize: 13, fontWeight: '500' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)', paddingTop: 10 },
  valor: { color: colors.success, fontSize: 13, fontWeight: '600' },
  vagas: { color: colors.muted, fontSize: 13 },
  avaliacao: { color: '#fbbf24', fontSize: 13 },
  verMais: { marginLeft: 'auto', color: colors.accent, fontSize: 13, fontWeight: '600' },
  erroBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  erroText: { color: colors.error, fontSize: 14, textAlign: 'center' },
  vazio: { alignItems: 'center', paddingTop: 60 },
  vazioText: { color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  vazioSub: { color: colors.muted, fontSize: 14 },
  fab: { position: 'absolute', bottom: 30, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300', marginTop: -2 },
});
