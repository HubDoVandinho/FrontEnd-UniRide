import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme';
import { Btn, GlassCard } from '../../components';

export default function OfertaMotoristaScreen({ navigation }) {
  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.grad}>
      <SafeAreaView style={s.safe}>
        <ScrollView contentContainerStyle={s.scroll}>
          <View style={s.logoBox}><Text style={{ fontSize: 36 }}>🚗</Text></View>
          <Text style={s.title}>Você também quer oferecer caronas?</Text>
          <Text style={s.sub}>Cadastre seu veículo agora ou depois nas configurações.</Text>
          <GlassCard style={{ marginBottom: 20 }}>
            {[['💰', 'Divida os custos do combustível'], ['🤝', 'Ajude colegas da sua instituição'], ['🌱', 'Reduza emissões de CO₂']].map(([icon, text]) => (
              <View key={text} style={s.row}>
                <Text style={{ fontSize: 20 }}>{icon}</Text>
                <Text style={{ color: colors.muted, fontSize: 14 }}>{text}</Text>
              </View>
            ))}
          </GlassCard>
          <Btn label="Sim, quero ser motorista! 🚗" onPress={() => navigation.navigate('CadastroMotorista')} />
          <View style={{ height: 12 }} />
          <Btn label="Agora não, só como passageiro" variant="ghost" onPress={() => navigation.navigate('Sucesso', { tipo: 'passageiro' })} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  grad: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xxl, alignItems: 'center' },
  logoBox: { width: 80, height: 80, backgroundColor: 'rgba(204,0,255,0.2)', borderWidth: 1.5, borderColor: 'rgba(204,0,255,0.4)', borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, textAlign: 'center', marginBottom: 12, lineHeight: 32 },
  sub: { color: colors.muted, fontSize: 14, lineHeight: 22, textAlign: 'center', marginBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)' },
});
