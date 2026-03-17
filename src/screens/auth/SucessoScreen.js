import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme';
import { Btn } from '../../components';

export default function SucessoScreen({ navigation, route }) {
  const tipo = route.params?.tipo || 'passageiro';
  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.grad}>
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <View style={s.checkBox}>
            <Text style={{ fontSize: 40, color: colors.success }}>✓</Text>
          </View>
          <Text style={s.title}>{tipo === 'motorista' ? 'Tudo pronto, motorista!' : 'Bem-vindo ao UniRide!'}</Text>
          <Text style={s.sub}>
            {tipo === 'motorista'
              ? 'Seu perfil de motorista foi ativado. Agora você pode criar rotinas e oferecer caronas!'
              : 'Sua conta foi criada com sucesso. Agora você pode buscar caronas para a faculdade!'}
          </Text>
          <Btn label={tipo === 'motorista' ? 'Criar minha primeira rotina →' : 'Buscar caronas →'} variant="white" onPress={() => navigation.replace('Splash')} />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  grad: { flex: 1 }, safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  checkBox: { width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(74,222,128,0.12)', borderWidth: 2, borderColor: colors.success, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center', marginBottom: 12 },
  sub: { color: colors.muted, fontSize: 15, lineHeight: 24, textAlign: 'center', marginBottom: 40 },
});
