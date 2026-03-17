import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { Btn } from '../../components';
import { authStorage } from '../../services/api';

export default function OfereceScreen({ navigation }) {
  const [tipo, setTipo] = useState(null);
  const [modalPassageiro, setModalPassageiro] = useState(false);

  useEffect(() => {
    authStorage.getTipo().then(t => {
      setTipo(t);
      if (t !== 'Motorista') setModalPassageiro(true);
    });
  }, []);

  if (!tipo) return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator color={colors.accent} />
    </LinearGradient>
  );

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.gradient}>
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <Text style={s.title}>Oferecer Carona 🚗</Text>
        </View>

        <ScrollView contentContainerStyle={s.scroll}>
          {tipo === 'Motorista' ? (
            <>
              {/* Card — Criar nova rotina */}
              <TouchableOpacity style={s.cardAcao} onPress={() => navigation.navigate('CriarRotina')} activeOpacity={0.8}>
                <Text style={s.cardAcaoIcon}>🗓️</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardAcaoTitle}>Criar rotina semanal</Text>
                  <Text style={s.cardAcaoSub}>Ofereça caronas recorrentes toda semana</Text>
                </View>
                <Text style={s.cardAcaoArrow}>→</Text>
              </TouchableOpacity>

              {/* Card — Minhas rotinas */}
              <TouchableOpacity style={s.cardAcao} onPress={() => navigation.navigate('MinhasRotinas')} activeOpacity={0.8}>
                <Text style={s.cardAcaoIcon}>📋</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardAcaoTitle}>Minhas rotinas</Text>
                  <Text style={s.cardAcaoSub}>Gerencie suas rotinas ativas e pausadas</Text>
                </View>
                <Text style={s.cardAcaoArrow}>→</Text>
              </TouchableOpacity>

              {/* Dicas */}
              <View style={s.dicasBox}>
                <Text style={s.dicasTitle}>💡 Dicas para motoristas</Text>
                {[
                  'Defina um raio maior para aparecer em mais buscas',
                  'Rotinas fixas garantem passageiros recorrentes',
                  'Mantenha sua agenda atualizada',
                ].map((d, i) => (
                  <View key={i} style={s.dica}>
                    <Text style={s.dicaPonto}>•</Text>
                    <Text style={s.dicaText}>{d}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}
        </ScrollView>

        {/* Modal — passageiro tentando acessar */}
        <Modal visible={modalPassageiro} transparent animationType="fade">
          <View style={s.modalOverlay}>
            <View style={s.modalBox}>
              <Text style={{ fontSize: 64, textAlign: 'center', marginBottom: 16 }}>🚗</Text>
              <Text style={s.modalTitle}>Quer oferecer caronas?</Text>
              <Text style={s.modalSub}>
                Cadastre-se como motorista para criar rotinas e oferecer caronas para seus colegas.
              </Text>
              <View style={s.modalBtns}>
                <Btn
                  label="Quero ser motorista!"
                  onPress={() => { setModalPassageiro(false); navigation.navigate('CadastroMotorista'); }}
                />
                <View style={{ height: 10 }} />
                <Btn
                  label="Agora não"
                  variant="ghost"
                  onPress={() => setModalPassageiro(false)}
                />
              </View>
            </View>
          </View>
        </Modal>

      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  scroll: { padding: spacing.lg, paddingBottom: 100 },
  cardAcao: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.xl, padding: spacing.md, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 14 },
  cardAcaoIcon: { fontSize: 32 },
  cardAcaoTitle: { color: colors.text, fontSize: 15, fontWeight: '700', marginBottom: 3 },
  cardAcaoSub: { color: colors.muted, fontSize: 13 },
  cardAcaoArrow: { color: colors.accent, fontSize: 20 },
  dicasBox: { backgroundColor: 'rgba(204,0,255,0.08)', borderWidth: 1, borderColor: 'rgba(204,0,255,0.2)', borderRadius: radius.xl, padding: spacing.md, marginTop: 8 },
  dicasTitle: { color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 12 },
  dica: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  dicaPonto: { color: colors.accent, fontSize: 16, marginTop: -2 },
  dicaText: { color: colors.muted, fontSize: 13, lineHeight: 20, flex: 1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  modalBox: { backgroundColor: '#2d0060', borderRadius: 24, padding: spacing.xl, width: '100%', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  modalTitle: { fontSize: 22, fontWeight: '800', color: colors.text, textAlign: 'center', marginBottom: 12 },
  modalSub: { color: colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  modalBtns: { width: '100%' },
});
