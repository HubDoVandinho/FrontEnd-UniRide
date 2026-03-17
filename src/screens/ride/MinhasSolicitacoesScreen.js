import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { BackBtn } from '../../components';
import { rideApi, authStorage, extrairErro } from '../../services/api';

const STATUS_INFO = {
  PENDENTE:  { cor: '#fbbf24', label: 'Pendente', emoji: '⏳' },
  APROVADA:  { cor: colors.success, label: 'Aprovada', emoji: '✅' },
  EMBARCADO: { cor: '#60a5fa', label: 'Embarcado', emoji: '🚗' },
  CONCLUIDA: { cor: colors.muted, label: 'Concluída', emoji: '🏁' },
  RECUSADA:  { cor: colors.error, label: 'Recusada', emoji: '❌' },
  CANCELADA: { cor: colors.muted, label: 'Cancelada', emoji: '🚫' },
};

export default function MinhasSolicitacoesScreen({ navigation }) {
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(async () => {
    try {
      const token = await authStorage.getAccess();
      const data = await rideApi.get('/solicitacoes/minhas', token);
      setSolicitacoes(data.dados || []);
    } catch (err) {
      console.log(extrairErro(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const cancelar = (id) => {
    Alert.alert('Cancelar solicitação', 'Tem certeza?', [
      { text: 'Não', style: 'cancel' },
      { text: 'Cancelar', style: 'destructive', onPress: async () => {
        try {
          const token = await authStorage.getAccess();
          await rideApi.delete(`/solicitacoes/${id}`, token);
          carregar();
        } catch (err) {
          Alert.alert('Erro', extrairErro(err));
        }
      }},
    ]);
  };

  const avaliar = (sol) => {
    navigation.navigate('Avaliar', { caronaId: sol.caronaId, solicitacaoId: sol.id });
  };

  const renderItem = ({ item }) => {
    const info = STATUS_INFO[item.status] || STATUS_INFO.PENDENTE;
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.caronaId}>Carona #{item.caronaId}</Text>
          <View style={[styles.statusTag, { backgroundColor: `${info.cor}20` }]}>
            <Text style={[styles.statusText, { color: info.cor }]}>{info.emoji} {info.label}</Text>
          </View>
        </View>
        <Text style={styles.data}>Solicitado em: {new Date(item.criadoEm).toLocaleDateString('pt-BR')}</Text>

        {(item.status === 'PENDENTE' || item.status === 'APROVADA') && (
          <TouchableOpacity style={styles.btnCancelar} onPress={() => cancelar(item.id)}>
            <Text style={styles.btnCancelarText}>Cancelar solicitação</Text>
          </TouchableOpacity>
        )}
        {item.status === 'CONCLUIDA' && (
          <TouchableOpacity style={styles.btnAvaliar} onPress={() => avaliar(item)}>
            <Text style={styles.btnAvaliarText}>⭐ Avaliar motorista</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <BackBtn onPress={() => navigation.goBack()} />
          <Text style={styles.title}>Minhas Solicitações</Text>
        </View>
        {loading ? (
          <ActivityIndicator color={colors.accent} size="large" style={{ marginTop: 60 }} />
        ) : (
          <FlatList
            data={solicitacoes}
            keyExtractor={item => String(item.id)}
            renderItem={renderItem}
            contentContainerStyle={styles.lista}
            ListEmptyComponent={
              <View style={styles.vazio}>
                <Text style={{ fontSize: 48, marginBottom: 16 }}>📋</Text>
                <Text style={styles.vazioText}>Nenhuma solicitação ainda</Text>
                <Text style={styles.vazioSub}>Procure caronas no mural!</Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  lista: { paddingHorizontal: spacing.lg, paddingBottom: 40 },
  card: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.xl, padding: spacing.md, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  caronaId: { color: colors.text, fontSize: 15, fontWeight: '700' },
  statusTag: { borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: 12, fontWeight: '600' },
  data: { color: colors.muted, fontSize: 12, marginBottom: 12 },
  btnCancelar: { padding: 10, borderRadius: radius.md, backgroundColor: 'rgba(255,107,138,0.1)', alignItems: 'center' },
  btnCancelarText: { color: colors.error, fontSize: 13, fontWeight: '500' },
  btnAvaliar: { padding: 10, borderRadius: radius.md, backgroundColor: 'rgba(251,191,36,0.1)', alignItems: 'center' },
  btnAvaliarText: { color: '#fbbf24', fontSize: 13, fontWeight: '500' },
  vazio: { alignItems: 'center', paddingTop: 60 },
  vazioText: { color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  vazioSub: { color: colors.muted, fontSize: 14 },
});
