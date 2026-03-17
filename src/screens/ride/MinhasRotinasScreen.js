import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { BackBtn } from '../../components';
import { rideApi, authStorage, extrairErro } from '../../services/api';

const DIAS = { SEG: 'Seg', TER: 'Ter', QUA: 'Qua', QUI: 'Qui', SEX: 'Sex', SAB: 'Sáb', DOM: 'Dom' };
const STATUS_COR = { ATIVA: colors.success, PAUSADA: '#fbbf24', ENCERRADA: colors.error };

export default function MinhasRotinasScreen({ navigation }) {
  const [rotinas, setRotinas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      const token = await authStorage.getAccess();
      const data = await rideApi.get('/rotinas/minhas', token);
      setRotinas(data.dados || []);
    } catch (err) {
      setErro(extrairErro(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const pausar = async (id) => {
    try {
      const token = await authStorage.getAccess();
      await rideApi.put(`/rotinas/${id}/pausar`, {}, token);
      carregar();
    } catch (err) {
      Alert.alert('Erro', extrairErro(err));
    }
  };

  const retomar = async (id) => {
    try {
      const token = await authStorage.getAccess();
      await rideApi.put(`/rotinas/${id}/retomar`, {}, token);
      carregar();
    } catch (err) {
      Alert.alert('Erro', extrairErro(err));
    }
  };

  const encerrar = (id) => {
    Alert.alert('Encerrar rotina', 'Tem certeza? Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Encerrar', style: 'destructive', onPress: async () => {
        try {
          const token = await authStorage.getAccess();
          await rideApi.delete(`/rotinas/${id}`, token);
          carregar();
        } catch (err) {
          Alert.alert('Erro', extrairErro(err));
        }
      }},
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bairro}>{item.bairroOrigem} → {item.bairroDestino}</Text>
          <Text style={styles.horario}>{item.horarioSaida?.substring(0, 5)} · {item.turno}</Text>
        </View>
        <View style={[styles.statusTag, { backgroundColor: `${STATUS_COR[item.status]}20` }]}>
          <Text style={[styles.statusText, { color: STATUS_COR[item.status] }]}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.dias}>
        {item.diasDaSemana?.sort().map(d => (
          <View key={d} style={styles.diaTag}>
            <Text style={styles.diaText}>{DIAS[d]}</Text>
          </View>
        ))}
      </View>

      <View style={styles.info}>
        <Text style={styles.infoText}>R$ {Number(item.valorPorVaga).toFixed(2)}/vaga</Text>
        <Text style={styles.infoText}>🪑 {item.vagasTotal} vagas</Text>
        {item.modoFixo && <Text style={styles.infoText}>🔒 Fixo</Text>}
      </View>

      <View style={styles.acoes}>
        {item.status === 'ATIVA' && (
          <TouchableOpacity style={styles.btnAcao} onPress={() => pausar(item.id)}>
            <Text style={styles.btnAcaoText}>⏸ Pausar</Text>
          </TouchableOpacity>
        )}
        {item.status === 'PAUSADA' && (
          <TouchableOpacity style={[styles.btnAcao, styles.btnRetomar]} onPress={() => retomar(item.id)}>
            <Text style={[styles.btnAcaoText, { color: colors.success }]}>▶ Retomar</Text>
          </TouchableOpacity>
        )}
        {item.status !== 'ENCERRADA' && (
          <TouchableOpacity style={[styles.btnAcao, styles.btnEncerrar]} onPress={() => encerrar(item.id)}>
            <Text style={[styles.btnAcaoText, { color: colors.error }]}>✕ Encerrar</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <BackBtn onPress={() => navigation.goBack()} />
          <Text style={styles.title}>Minhas Rotinas</Text>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.accent} size="large" style={{ marginTop: 60 }} />
        ) : (
          <FlatList
            data={rotinas}
            keyExtractor={item => String(item.id)}
            renderItem={renderItem}
            contentContainerStyle={styles.lista}
            ListEmptyComponent={
              <View style={styles.vazio}>
                <Text style={{ fontSize: 48, marginBottom: 16 }}>🗓️</Text>
                <Text style={styles.vazioText}>Nenhuma rotina cadastrada</Text>
              </View>
            }
          />
        )}

        <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CriarRotina')}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  lista: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
  card: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.xl, padding: spacing.md, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  bairro: { color: colors.text, fontSize: 15, fontWeight: '700', marginBottom: 2 },
  horario: { color: colors.muted, fontSize: 13 },
  statusTag: { borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 11, fontWeight: '600' },
  dias: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  diaTag: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  diaText: { color: colors.muted, fontSize: 11 },
  info: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  infoText: { color: colors.muted, fontSize: 13 },
  acoes: { flexDirection: 'row', gap: 8, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)', paddingTop: 10 },
  btnAcao: { flex: 1, paddingVertical: 8, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center' },
  btnRetomar: { backgroundColor: 'rgba(74,222,128,0.1)' },
  btnEncerrar: { backgroundColor: 'rgba(255,107,138,0.1)' },
  btnAcaoText: { color: colors.muted, fontSize: 13, fontWeight: '500' },
  vazio: { alignItems: 'center', paddingTop: 60 },
  vazioText: { color: colors.muted, fontSize: 15 },
  fab: { position: 'absolute', bottom: 30, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300', marginTop: -2 },
});
