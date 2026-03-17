import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme';
import { Btn } from '../../components';
import { authStorage } from '../../services/api';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    authStorage.getAccess().then(token => {
      if (token) navigation.replace('Main');
    });
  }, []);

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.grad}>
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <View style={s.logoBox}><Text style={{ fontSize: 42 }}>🚗</Text></View>
          <Text style={s.title}>UniRide</Text>
          <Text style={s.sub}>Caronas entre universitários.{'\n'}Seguro, acessível e sustentável.</Text>
          <View style={s.btns}>
            <Btn label="Criar conta gratuita" variant="white" onPress={() => navigation.navigate('Cadastro')} />
            <View style={{ height: 12 }} />
            <Btn label="Já tenho conta — Entrar" variant="ghost" onPress={() => navigation.navigate('Login')} />
          </View>
          <Text style={s.terms}>
            Ao continuar você aceita os <Text style={s.link}>Termos de Uso</Text> e a <Text style={s.link}>Política de Privacidade</Text>
          </Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  grad: { flex: 1 }, safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  logoBox: { width: 88, height: 88, backgroundColor: 'rgba(204,0,255,0.2)', borderWidth: 1.5, borderColor: 'rgba(204,0,255,0.5)', borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 52, fontWeight: '800', color: colors.text, letterSpacing: -1, marginBottom: 10 },
  sub: { color: colors.muted, fontSize: 15, lineHeight: 24, textAlign: 'center', marginBottom: 52 },
  btns: { width: '100%', marginBottom: 32 },
  terms: { color: colors.muted, fontSize: 12, textAlign: 'center', lineHeight: 20 },
  link: { color: 'rgba(255,180,255,0.9)' },
});
