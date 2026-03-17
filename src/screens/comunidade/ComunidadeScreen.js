import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { api, authStorage, extrairErro } from '../../services/api';

const ABAS = ['Amigos', 'Pendentes', 'Buscar'];

export default function ComunidadeScreen({ navigation }) {
  const [aba, setAba] = useState(0);
  const [amigos, setAmigos] = useState([]);
  const [pendentes, setPendentes] = useState([]);
  const [resultados, setResultados] = useState([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      const token = await authStorage.getAccess();
      const [amigosData, pendentesData] = await Promise.all([
        api.get('/amizades', token),
        api.get('/amizades/pendentes', token),
      ]);
      setAmigos(amigosData.dados?.filter(a => a.status === 'ACEITA') || []);
      setPendentes(pendentesData.dados || []);
    } catch (err) {
      console.log(extrairErro(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const buscarUsuarios = async (texto) => {
    setBusca(texto);
    if (texto.length < 2) { setResultados([]); return; }
    try {
      const token = await authStorage.getAccess();
      const data = await api.get(`/participantes/instituicao/sugestoes`, token);
      const filtrado = (data.dados || []).filter(u =>
        u.nome?.toLowerCase().includes(texto.toLowerCase()) ||
        u.email?.toLowerCase().includes(texto.toLowerCase())
      );
      setResultados(filtrado);
    } catch (err) {
      console.log(extrairErro(err));
    }
  };

  const aceitar = async (id) => {
    try {
      const token = await authStorage.getAccess();
      await api.put(`/amizades/${id}/aceitar`, {}, token);
      carregar();
    } catch (err) { console.log(err); }
  };

  const recusar = async (id) => {
    try {
      const token = await authStorage.getAccess();
      await api.put(`/amizades/${id}/recusar`, {}, token);
      carregar();
    } catch (err) { console.log(err); }
  };

  const enviarSolicitacao = async (destinatarioId) => {
    try {
      const token = await authStorage.getAccess();
      await api.post(`/amizades/${destinatarioId}`, {}, token);
      setBusca('');
      setResultados([]);
    } catch (err) { console.log(err); }
  };

  const renderAmigo = ({ item }) => (
    <TouchableOpacity
      style={s.card}
      onPress={() => navigation.navigate('PerfilPublico', { userId: item.outroParticipanteId || item.id })}
      activeOpacity={0.8}
    >
      <View style={s.avatar}><Text style={s.avatarText}>{(item.nomeOutro || item.nome || '?')[0].toUpperCase()}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={s.nome}>{item.nomeOutro || item.nome}</Text>
        <Text style={s.tipoText}>{item.tipoOutro === 'Motorista' ? '🚗 Motorista' : '👤 Passageiro'}</Text>
      </View>
      <Text style={s.verPerfil}>Ver →</Text>
    </TouchableOpacity>
  );

  const renderPendente = ({ item }) => (
    <View style={s.card}>
      <View style={s.avatar}><Text style={s.avatarText}>{(item.nomeSolicitante || '?')[0].toUpperCase()}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={s.nome}>{item.nomeSolicitante}</Text>
        <Text style={s.tipoText}>Quer ser seu amigo</Text>
      </View>
      <View style={s.acoesAmizade}>
        <TouchableOpacity style={s.btnAceitar} onPress={() => aceitar(item.id)}>
          <Text style={s.btnAceitarText}>✓</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.btnRecusar} onPress={() => recusar(item.id)}>
          <Text style={s.btnRecusarText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderResultado = ({ item }) => (
    <View style={s.card}>
      <View style={s.avatar}><Text style={s.avatarText}>{(item.nome || '?')[0].toUpperCase()}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={s.nome}>{item.nome}</Text>
        <Text style={s.tipoText}>{item.tipo === 'Motorista' ? '🚗 Motorista' : '👤 Passageiro'}</Text>
      </View>
      <TouchableOpacity style={s.btnAdd} onPress={() => enviarSolicitacao(item.id)}>
        <Text style={s.btnAddText}>+ Adicionar</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.gradient}>
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <Text style={s.title}>Comunidade 👥</Text>
        </View>

        {/* Abas */}
        <View style={s.abas}>
          {ABAS.map((a, i) => (
            <TouchableOpacity key={i} style={[s.aba, aba === i && s.abaAtiva]} onPress={() => setAba(i)}>
              <Text style={[s.abaText, aba === i && s.abaTextAtiva]}>
                {a}{i === 1 && pendentes.length > 0 ? ` (${pendentes.length})` : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Busca (apenas na aba Buscar) */}
        {aba === 2 && (
          <View style={s.searchBar}>
            <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
            <TextInput
              style={s.searchInput}
              placeholder="Buscar por nome ou e-mail..."
              placeholderTextColor="rgba(255,255,255,0.35)"
              value={busca}
              onChangeText={buscarUsuarios}
            />
          </View>
        )}

        {loading ? (
          <ActivityIndicator color={colors.accent} size="large" style={{ marginTop: 60 }} />
        ) : (
          <FlatList
            data={aba === 0 ? amigos : aba === 1 ? pendentes : resultados}
            keyExtractor={(item, i) => String(item.id || i)}
            renderItem={aba === 0 ? renderAmigo : aba === 1 ? renderPendente : renderResultado}
            contentContainerStyle={s.lista}
            ListEmptyComponent={
              <View style={s.vazio}>
                <Text style={{ fontSize: 48, marginBottom: 16 }}>
                  {aba === 0 ? '👥' : aba === 1 ? '📬' : '🔍'}
                </Text>
                <Text style={s.vazioText}>
                  {aba === 0 ? 'Nenhum amigo ainda' : aba === 1 ? 'Nenhuma solicitação pendente' : 'Digite para buscar'}
                </Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  abas: { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: 8, marginBottom: 12 },
  aba: { flex: 1, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  abaAtiva: { backgroundColor: colors.accent, borderColor: colors.accent },
  abaText: { color: colors.muted, fontSize: 13, fontWeight: '500' },
  abaTextAtiva: { color: '#fff' },
  searchBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: spacing.lg, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: radius.md, paddingHorizontal: 12, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  searchInput: { flex: 1, color: colors.text, fontSize: 14, paddingVertical: 10 },
  lista: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
  card: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.xl, padding: spacing.md, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(204,0,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  nome: { color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 2 },
  tipoText: { color: colors.muted, fontSize: 12 },
  verPerfil: { color: colors.accent, fontSize: 13, fontWeight: '600' },
  acoesAmizade: { flexDirection: 'row', gap: 8 },
  btnAceitar: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(74,222,128,0.2)', justifyContent: 'center', alignItems: 'center' },
  btnAceitarText: { color: colors.success, fontSize: 16, fontWeight: '700' },
  btnRecusar: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,107,138,0.2)', justifyContent: 'center', alignItems: 'center' },
  btnRecusarText: { color: colors.error, fontSize: 16, fontWeight: '700' },
  btnAdd: { backgroundColor: 'rgba(204,0,255,0.2)', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  btnAddText: { color: colors.accent, fontSize: 12, fontWeight: '600' },
  vazio: { alignItems: 'center', paddingTop: 60 },
  vazioText: { color: colors.muted, fontSize: 15 },
});
