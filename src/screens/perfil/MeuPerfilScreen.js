import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { Btn, Field, GlassCard, ErroBanner } from '../../components';
import { api, authStorage, extrairErro } from '../../services/api';

export default function MeuPerfilScreen({ navigation }) {
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({ nomeSocial: '', miniBiografia: '' });
  const [erroGlobal, setErroGlobal] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => { carregarPerfil(); }, []);

  const carregarPerfil = async () => {
    try {
      const token = await authStorage.getAccess();
      const data = await api.get('/participantes/me', token);
      setPerfil(data.dados);
      setForm({ nomeSocial: data.dados.nomeSocial || '', miniBiografia: data.dados.miniBiografia || '' });
    } catch (err) {
      setErroGlobal(extrairErro(err));
    } finally {
      setLoading(false);
    }
  };

  const salvar = async () => {
    setSalvando(true);
    setErroGlobal('');
    try {
      const token = await authStorage.getAccess();
      await api.put('/participantes/me', form, token);
      setEditando(false);
      carregarPerfil();
    } catch (err) {
      setErroGlobal(extrairErro(err));
    } finally {
      setSalvando(false);
    }
  };

  const sair = async () => {
    Alert.alert('Sair', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: async () => {
        try {
          const token = await authStorage.getAccess();
          await api.post('/auth/logout', {}, token);
        } catch (e) {}
        await authStorage.limpar();
        navigation.replace('Splash');
      }},
    ]);
  };

  if (loading) return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator color={colors.accent} />
    </LinearGradient>
  );

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.gradient}>
      <SafeAreaView style={s.safe}>
        <ScrollView contentContainerStyle={s.scroll}>

          {/* Avatar e nome */}
          <View style={s.avatarBox}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{(perfil?.nome || '?')[0].toUpperCase()}</Text>
            </View>
            <Text style={s.nome}>{perfil?.nomeSocial || perfil?.nome}</Text>
            <Text style={s.email}>{perfil?.email}</Text>
            <View style={s.tipoTag}>
              <Text style={s.tipoText}>{perfil?.tipo === 'Motorista' ? '🚗 Motorista' : '👤 Passageiro'}</Text>
            </View>
          </View>

          <ErroBanner msg={erroGlobal} onClose={() => setErroGlobal('')} />

          {/* Dados pessoais */}
          <GlassCard style={{ marginBottom: 12 }}>
            <View style={s.cardHeaderRow}>
              <Text style={s.cardTitle}>Dados pessoais</Text>
              <TouchableOpacity onPress={() => setEditando(!editando)}>
                <Text style={s.btnEditar}>{editando ? 'Cancelar' : '✏️ Editar'}</Text>
              </TouchableOpacity>
            </View>

            {editando ? (
              <>
                <Field label="Nome social" placeholder="Como prefere ser chamado"
                  value={form.nomeSocial} onChangeText={v => setForm(f => ({ ...f, nomeSocial: v }))} />
                <Field label="Mini biografia" placeholder="Conte um pouco sobre você..."
                  multiline numberOfLines={3} value={form.miniBiografia}
                  onChangeText={v => setForm(f => ({ ...f, miniBiografia: v }))}
                  style={{ height: 80, textAlignVertical: 'top' }} />
                <Btn label="Salvar" loading={salvando} onPress={salvar} />
              </>
            ) : (
              <>
                {[
                  ['Nome', perfil?.nome],
                  ['Nome social', perfil?.nomeSocial],
                  ['E-mail', perfil?.email],
                  ['CPF', perfil?.cpf],
                  ['Instituição', perfil?.instituicaoId ? `ID ${perfil.instituicaoId}` : null],
                  ['Bio', perfil?.miniBiografia],
                ].filter(([, v]) => v).map(([k, v]) => (
                  <View key={k} style={s.infoRow}>
                    <Text style={s.infoKey}>{k}</Text>
                    <Text style={s.infoVal} numberOfLines={2}>{v}</Text>
                  </View>
                ))}
              </>
            )}
          </GlassCard>

          {/* Seção motorista */}
          {perfil?.tipo === 'Motorista' && (
            <GlassCard style={{ marginBottom: 12 }}>
              <Text style={s.cardTitle}>Dados do motorista</Text>
              <View style={s.infoRow}>
                <Text style={s.infoKey}>CNH</Text>
                <Text style={s.infoVal}>{perfil?.cnh}</Text>
              </View>
              <TouchableOpacity style={s.btnRotinas} onPress={() => navigation.navigate('MinhasRotinas')}>
                <Text style={s.btnRotinasText}>🗓️ Ver minhas rotinas →</Text>
              </TouchableOpacity>
            </GlassCard>
          )}

          {/* Virar motorista */}
          {perfil?.tipo !== 'Motorista' && (
            <TouchableOpacity style={s.cardMotorista} onPress={() => navigation.navigate('CadastroMotorista')} activeOpacity={0.8}>
              <Text style={{ fontSize: 28 }}>🚗</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.cardMotoristaTitle}>Quero oferecer caronas</Text>
                <Text style={s.cardMotoristaSub}>Cadastre-se como motorista</Text>
              </View>
              <Text style={{ color: colors.accent, fontSize: 20 }}>→</Text>
            </TouchableOpacity>
          )}

          {/* Sair */}
          <TouchableOpacity style={s.btnSair} onPress={sair}>
            <Text style={s.btnSairText}>Sair da conta</Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl, paddingBottom: 100 },
  avatarBox: { alignItems: 'center', marginBottom: spacing.xl },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(204,0,255,0.3)', borderWidth: 2, borderColor: colors.accent, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '700' },
  nome: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 4 },
  email: { color: colors.muted, fontSize: 13, marginBottom: 8 },
  tipoTag: { backgroundColor: 'rgba(204,0,255,0.15)', borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 4 },
  tipoText: { color: colors.accent, fontSize: 13, fontWeight: '600' },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  btnEditar: { color: colors.accent, fontSize: 13 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  infoKey: { color: colors.muted, fontSize: 13 },
  infoVal: { color: colors.text, fontSize: 13, fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
  btnRotinas: { marginTop: 12, padding: 10, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: radius.md, alignItems: 'center' },
  btnRotinasText: { color: colors.accent, fontSize: 13, fontWeight: '500' },
  cardMotorista: { backgroundColor: 'rgba(204,0,255,0.08)', borderWidth: 1, borderColor: 'rgba(204,0,255,0.3)', borderRadius: radius.xl, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  cardMotoristaTitle: { color: colors.text, fontSize: 14, fontWeight: '700', marginBottom: 2 },
  cardMotoristaSub: { color: colors.muted, fontSize: 12 },
  btnSair: { padding: 14, backgroundColor: 'rgba(255,107,138,0.1)', borderRadius: radius.md, alignItems: 'center', marginTop: 8 },
  btnSairText: { color: colors.error, fontSize: 14, fontWeight: '600' },
});
