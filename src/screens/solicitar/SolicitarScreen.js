import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, TextInput, Modal, ScrollView
} from 'react-native';
import MapView, { Marker, Circle, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { rideApi, authStorage, extrairErro } from '../../services/api';

const RAIOS = [1, 2, 5, 10, 20];
const DIAS = { SEG: 'Seg', TER: 'Ter', QUA: 'Qua', QUI: 'Qui', SEX: 'Sex', SAB: 'Sáb', DOM: 'Dom' };
const TURNOS = [
  { v: null, l: 'Todos' },
  { v: 'MANHA', l: '🌅 Manhã' },
  { v: 'TARDE', l: '☀️ Tarde' },
  { v: 'NOITE', l: '🌙 Noite' },
];

export default function SolicitarScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const [caronas, setCaronas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [raio, setRaio] = useState(5);
  const [turnoFiltro, setTurnoFiltro] = useState(null);
  const [busca, setBusca] = useState('');
  const [modoMapa, setModoMapa] = useState(false);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [erro, setErro] = useState('');
  const mapRef = useRef(null);

  useEffect(() => { pedirLocalizacao(); }, []);

  const pedirLocalizacao = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErro('Permissão de localização negada. Ative nas configurações.');
        setLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation(loc.coords);
      await buscarCaronas(loc.coords.latitude, loc.coords.longitude, raio);
    } catch (e) {
      setErro('Não foi possível obter sua localização.');
      setLoading(false);
    }
  };

  const buscarCaronas = async (lat, lng, r) => {
    setLoading(true);
    setErro('');
    try {
      const token = await authStorage.getAccess();
      const data = await rideApi.get(`/caronas/buscar?lat=${lat}&lng=${lng}&raio=${r}`, token);
      setCaronas(data.dados || []);
    } catch (err) {
      setErro(extrairErro(err));
    } finally {
      setLoading(false);
    }
  };

  const aplicarRaio = (novoRaio) => {
    setRaio(novoRaio);
    if (location) buscarCaronas(location.latitude, location.longitude, novoRaio);
  };

  const caronasFiltradas = caronas.filter(c => {
    const matchTurno = !turnoFiltro || c.turno === turnoFiltro;
    const matchBusca = !busca || c.bairroOrigem?.toLowerCase().includes(busca.toLowerCase()) ||
                       c.bairroDestino?.toLowerCase().includes(busca.toLowerCase());
    return matchTurno && matchBusca;
  });

  return (
    <LinearGradient colors={[colors.bg1, colors.bg2, colors.bg3]} style={s.gradient}>
      <SafeAreaView style={s.safe}>

        {/* Header */}
        <View style={s.header}>
          <Text style={s.title}>Solicitar Carona</Text>
          <TouchableOpacity onPress={() => setModoMapa(!modoMapa)} style={s.btnModo}>
            <Text style={s.btnModoText}>{modoMapa ? '📋 Lista' : '🗺️ Mapa'}</Text>
          </TouchableOpacity>
        </View>

        {/* Barra de busca */}
        <View style={s.searchBar}>
          <Text style={s.searchIcon}>🔍</Text>
          <TextInput
            style={s.searchInput}
            placeholder="Buscar por bairro..."
            placeholderTextColor="rgba(255,255,255,0.35)"
            value={busca}
            onChangeText={setBusca}
          />
          <TouchableOpacity onPress={() => setFiltrosAbertos(true)} style={s.btnFiltro}>
            <Text style={s.btnFiltroText}>⚙️ Filtros</Text>
          </TouchableOpacity>
        </View>

        {/* Seletor de raio */}
        <View style={s.raioBar}>
          <Text style={s.raioLabel}>📍 Raio:</Text>
          {RAIOS.map(r => (
            <TouchableOpacity
              key={r}
              style={[s.raioBtnn, raio === r && s.raioAtivo]}
              onPress={() => aplicarRaio(r)}
            >
              <Text style={[s.raioText, raio === r && s.raioTextAtivo]}>{r}km</Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator color={colors.accent} size="large" style={{ marginTop: 60 }} />
        ) : erro ? (
          <View style={s.erroBox}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>📍</Text>
            <Text style={s.erroText}>{erro}</Text>
            <TouchableOpacity onPress={pedirLocalizacao} style={{ marginTop: 16 }}>
              <Text style={{ color: colors.accent }}>Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        ) : modoMapa ? (
          // ─── Modo Mapa ───────────────────────────────────────
          location && (
            <MapView
              ref={mapRef}
              style={s.mapa}
              provider={PROVIDER_DEFAULT}
              initialRegion={{
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
            >
              {/* Posição do usuário */}
              <Marker coordinate={{ latitude: location.latitude, longitude: location.longitude }} title="Você está aqui">
                <View style={s.markerUser}><Text style={{ fontSize: 20 }}>📍</Text></View>
              </Marker>

              {/* Círculo de raio */}
              <Circle
                center={{ latitude: location.latitude, longitude: location.longitude }}
                radius={raio * 1000}
                fillColor="rgba(204,0,255,0.08)"
                strokeColor="rgba(204,0,255,0.4)"
                strokeWidth={1.5}
              />

              {/* Pins das caronas */}
              {caronasFiltradas.map((c, i) => c.latOrigem && c.lngOrigem && (
                <Marker
                  key={i}
                  coordinate={{ latitude: c.latOrigem, longitude: c.lngOrigem }}
                  onPress={() => navigation.navigate('DetalhesCarona', { motoristaId: c.motoristaId, rotinaId: c.id })}
                >
                  <View style={s.markerCarona}>
                    <Text style={{ fontSize: 16 }}>🚗</Text>
                    <Text style={s.markerPreco}>R${Number(c.valorPorVaga).toFixed(0)}</Text>
                  </View>
                </Marker>
              ))}
            </MapView>
          )
        ) : (
          // ─── Modo Lista ──────────────────────────────────────
          <FlatList
            data={caronasFiltradas}
            keyExtractor={(item, i) => String(item.id || i)}
            renderItem={({ item }) => <CardCarona item={item} onPress={() => navigation.navigate('DetalhesCarona', { motoristaId: item.motoristaId, rotinaId: item.id })} />}
            contentContainerStyle={s.lista}
            ListEmptyComponent={
              <View style={s.vazio}>
                <Text style={{ fontSize: 48, marginBottom: 16 }}>🔍</Text>
                <Text style={s.vazioText}>Nenhuma carona encontrada</Text>
                <Text style={s.vazioSub}>Tente aumentar o raio ou adicionar mais amigos motoristas</Text>
              </View>
            }
          />
        )}

        {/* Modal de filtros */}
        <Modal visible={filtrosAbertos} transparent animationType="slide">
          <View style={s.modalOverlay}>
            <View style={s.modalBox}>
              <Text style={s.modalTitle}>Filtros</Text>
              <Text style={s.modalLabel}>TURNO</Text>
              <View style={s.turnos}>
                {TURNOS.map(t => (
                  <TouchableOpacity
                    key={String(t.v)}
                    style={[s.turnoBtn, turnoFiltro === t.v && s.turnoBtnAtivo]}
                    onPress={() => setTurnoFiltro(t.v)}
                  >
                    <Text style={[s.turnoText, turnoFiltro === t.v && s.turnoTextAtivo]}>{t.l}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity style={s.btnAplicar} onPress={() => setFiltrosAbertos(false)}>
                <Text style={s.btnAplicarText}>Aplicar filtros</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

      </SafeAreaView>
    </LinearGradient>
  );
}

function CardCarona({ item, onPress }) {
  return (
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.8}>
      <View style={s.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.cardOrigem}>📍 {item.bairroOrigem}</Text>
          <Text style={s.cardSeta}>↓</Text>
          <Text style={s.cardDestino}>🏫 {item.bairroDestino}</Text>
        </View>
        <View>
          <View style={s.turnoTag}><Text style={s.turnoTagText}>{item.turno}</Text></View>
          {item.distanciaKm != null && (
            <Text style={s.distancia}>{item.distanciaKm} km de você</Text>
          )}
        </View>
      </View>
      <View style={s.cardDias}>
        {item.diasDaSemana?.sort().map(d => (
          <View key={d} style={s.diaTag}><Text style={s.diaText}>{DIAS[d]}</Text></View>
        ))}
        <Text style={s.horario}>🕐 {item.horarioSaida?.substring(0, 5)}</Text>
      </View>
      <View style={s.cardFooter}>
        <Text style={s.valor}>R$ {Number(item.valorPorVaga).toFixed(2)}/vaga</Text>
        <Text style={s.vagas}>🪑 {item.vagasTotal} vagas</Text>
        <Text style={s.raioInfo}>📡 aceita {item.raioAceito}km</Text>
        <Text style={s.verMais}>Ver →</Text>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  gradient: { flex: 1 }, safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  btnModo: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  btnModoText: { color: colors.text, fontSize: 13, fontWeight: '500' },
  searchBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: spacing.lg, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 4, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, color: colors.text, fontSize: 14, paddingVertical: 8 },
  btnFiltro: { backgroundColor: 'rgba(204,0,255,0.2)', borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 5 },
  btnFiltroText: { color: colors.accent, fontSize: 12, fontWeight: '600' },
  raioBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, gap: 8, marginBottom: 10 },
  raioLabel: { color: colors.muted, fontSize: 12 },
  raioBtnn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  raioAtivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  raioText: { color: colors.muted, fontSize: 12, fontWeight: '500' },
  raioTextAtivo: { color: '#fff' },
  mapa: { flex: 1, marginHorizontal: spacing.lg, borderRadius: radius.xl, overflow: 'hidden', marginBottom: 10 },
  markerUser: { backgroundColor: 'rgba(204,0,255,0.2)', borderRadius: 20, padding: 4, borderWidth: 1.5, borderColor: colors.accent },
  markerCarona: { backgroundColor: '#1a0040', borderRadius: 10, padding: 6, borderWidth: 1.5, borderColor: colors.accent, alignItems: 'center' },
  markerPreco: { color: colors.success, fontSize: 10, fontWeight: '700' },
  lista: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
  card: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.xl, padding: spacing.md, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  cardOrigem: { color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 2 },
  cardSeta: { color: colors.muted, fontSize: 12, marginLeft: 4, marginBottom: 2 },
  cardDestino: { color: colors.text, fontSize: 14, fontWeight: '600' },
  turnoTag: { backgroundColor: 'rgba(204,0,255,0.2)', borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 4 },
  turnoTagText: { color: colors.accent, fontSize: 11, fontWeight: '600' },
  distancia: { color: colors.success, fontSize: 11, textAlign: 'right' },
  cardDias: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 10, alignItems: 'center' },
  diaTag: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  diaText: { color: colors.muted, fontSize: 11 },
  horario: { color: colors.text, fontSize: 13, fontWeight: '500', marginLeft: 'auto' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)', paddingTop: 10 },
  valor: { color: colors.success, fontSize: 13, fontWeight: '600' },
  vagas: { color: colors.muted, fontSize: 12 },
  raioInfo: { color: colors.muted, fontSize: 12 },
  verMais: { marginLeft: 'auto', color: colors.accent, fontSize: 13, fontWeight: '600' },
  erroBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  erroText: { color: colors.error, fontSize: 14, textAlign: 'center', lineHeight: 22 },
  vazio: { alignItems: 'center', paddingTop: 60 },
  vazioText: { color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  vazioSub: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#2d0060', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: spacing.lg, paddingBottom: 40 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 20 },
  modalLabel: { fontSize: 11, color: colors.muted, letterSpacing: 1, marginBottom: 10 },
  turnos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  turnoBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  turnoBtnAtivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  turnoText: { color: colors.muted, fontSize: 13 },
  turnoTextAtivo: { color: '#fff' },
  btnAplicar: { backgroundColor: colors.accent, borderRadius: radius.pill, padding: 14, alignItems: 'center' },
  btnAplicarText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
