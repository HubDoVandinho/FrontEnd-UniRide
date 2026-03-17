import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { Btn, Field, GlassCard, BackBtn, ErroBanner } from '../../components';
import { rideApi, authStorage, extrairErro } from '../../services/api';

export default function AvaliarScreen({ navigation, route }) {
  const { caronaId, avaliadoId } = route.params;
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);

  const enviar = async () => {
    if (nota === 0) return setErro('Selecione uma nota de 1 a 5.');
    setLoading(true);
    setErro('');
    try {
      const token = await authStorage.getAccess();
      await rideApi.post('/avaliacoes', { avaliadoId, caronaId, nota, comentario: comentario || null }, token);
      setSucesso(true);
    } catch (err) {
      setErro(extrairErro(err));
    } finally {
      setLoading(false);
    }
  };

  if (sucesso) {
    return (
      <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.gradient}>
        <SafeAreaView style={s.safe}>
          <View style={s.sucessoBox}>
            <Text style={{ fontSize: 64, marginBottom: 20 }}>⭐</Text>
            <Text style={s.sucessoTitle}>Avaliação enviada!</Text>
            <Text style={s.sucessoSub}>Obrigado pelo feedback.</Text>
            <Btn label="Voltar" variant="white" onPress={() => navigation.navigate('Solicitar')} />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.gradient}>
      <SafeAreaView style={s.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
            <BackBtn onPress={() => navigation.goBack()} />
            <Text style={s.title}>Avaliar ⭐</Text>
            <Text style={s.sub}>Como foi a experiência?</Text>
            <GlassCard style={{ marginTop: 20 }}>
              <ErroBanner msg={erro} onClose={() => setErro('')} />
              <Text style={s.notaLabel}>NOTA</Text>
              <View style={s.estrelas}>
                {[1, 2, 3, 4, 5].map(n => (
                  <TouchableOpacity key={n} onPress={() => setNota(n)}>
                    <Text style={[s.estrela, n <= nota && s.estrelaAtiva]}>★</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Field label="Comentário (opcional)" placeholder="Conte como foi a viagem..."
                multiline numberOfLines={4} value={comentario} onChangeText={setComentario}
                style={{ height: 100, textAlignVertical: 'top' }} />
              <View style={{ marginTop: 10 }}>
                <Btn label="Enviar avaliação" loading={loading} onPress={enviar} />
              </View>
            </GlassCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 4 },
  sub: { color: colors.muted, fontSize: 14 },
  notaLabel: { fontSize: 11, fontWeight: '600', color: colors.muted, letterSpacing: 1, marginBottom: 12 },
  estrelas: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  estrela: { fontSize: 40, color: 'rgba(255,255,255,0.2)' },
  estrelaAtiva: { color: '#fbbf24' },
  sucessoBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  sucessoTitle: { fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 8 },
  sucessoSub: { color: colors.muted, fontSize: 15, marginBottom: 40 },
});
