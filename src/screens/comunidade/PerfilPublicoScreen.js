// PerfilPublicoScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { BackBtn } from '../../components';
import { api, rideApi, authStorage, extrairErro } from '../../services/api';

export default function PerfilPublicoScreen({ navigation, route }) {
  const { userId } = route.params;
  const [perfil, setPerfil] = useState(null);
  const [rotina, setRotina] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const carregar = async () => {
      try {
        const token = await authStorage.getAccess();
        const [perfilData] = await Promise.all([
          api.get(`/participantes/${userId}/perfil`, token),
        ]);
        setPerfil(perfilData.dados);

        // Tenta carregar agenda se for motorista e amigo
        if (perfilData.dados?.tipo === 'Motorista') {
          try {
            const agendaData = await rideApi.get(`/participantes/${userId}/agenda`, token);
            setRotina(agendaData.dados);
          } catch (e) { /* não é amigo ou sem rotina */ }
        }
      } catch (err) {
        console.log(extrairErro(err));
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, [userId]);

  if (loading) return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator color={colors.accent} />
    </LinearGradient>
  );

  const DIAS = { SEG: 'Seg', TER: 'Ter', QUA: 'Qua', QUI: 'Qui', SEX: 'Sex', SAB: 'Sáb', DOM: 'Dom' };

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.gradient}>
      <SafeAreaView style={s.safe}>
        <ScrollView contentContainerStyle={s.scroll}>
          <BackBtn onPress={() => navigation.goBack()} />

          <View style={s.avatarBox}>
            <View style={s.avatar}><Text style={s.avatarText}>{(perfil?.nome || '?')[0].toUpperCase()}</Text></View>
            <Text style={s.nome}>{perfil?.nomeSocial || perfil?.nome}</Text>
            <View style={s.tipoTag}><Text style={s.tipoText}>{perfil?.tipo === 'Motorista' ? '🚗 Motorista' : '👤 Passageiro'}</Text></View>
            {perfil?.miniBiografia && <Text style={s.bio}>{perfil.miniBiografia}</Text>}
          </View>

          {rotina && (
            <View style={s.card}>
              <Text style={s.cardTitle}>📅 Agenda de caronas</Text>
              <Text style={s.rota}>{rotina.bairroOrigem} → {rotina.bairroDestino}</Text>
              <Text style={s.horario}>{rotina.horarioSaida?.substring(0, 5)} · {rotina.turno}</Text>
              <View style={s.dias}>
                {rotina.diasDaSemana?.sort().map(d => (
                  <View key={d} style={s.diaTag}><Text style={s.diaText}>{DIAS[d]}</Text></View>
                ))}
              </View>
              <Text style={s.valor}>R$ {Number(rotina.valorPorVaga).toFixed(2)}/vaga</Text>
            </View>
          )}

          {!rotina && perfil?.tipo === 'Motorista' && (
            <View style={s.semAgenda}>
              <Text style={s.semAgendaText}>🔒 Adicione este motorista como amigo para ver a agenda completa</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl },
  avatarBox: { alignItems: 'center', marginBottom: spacing.xl },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(204,0,255,0.3)', borderWidth: 2, borderColor: colors.accent, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '700' },
  nome: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 8 },
  tipoTag: { backgroundColor: 'rgba(204,0,255,0.15)', borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 4, marginBottom: 10 },
  tipoText: { color: colors.accent, fontSize: 13, fontWeight: '600' },
  bio: { color: colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 22 },
  card: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.xl, padding: spacing.md, marginBottom: 12 },
  cardTitle: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  rota: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  horario: { color: colors.muted, fontSize: 14, marginBottom: 10 },
  dias: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  diaTag: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  diaText: { color: colors.muted, fontSize: 12 },
  valor: { color: colors.success, fontSize: 14, fontWeight: '600' },
  semAgenda: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: radius.xl, padding: spacing.md, alignItems: 'center' },
  semAgendaText: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 20 },
});
