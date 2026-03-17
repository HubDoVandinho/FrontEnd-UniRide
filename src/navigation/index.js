import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Auth
import SplashScreen            from '../screens/auth/SplashScreen';
import LoginScreen             from '../screens/auth/LoginScreen';
import EsqueciScreen           from '../screens/auth/EsqueciScreen';
import CadastroScreen          from '../screens/auth/CadastroScreen';
import OfertaMotoristaScreen   from '../screens/auth/OfertaMotoristaScreen';
import CadastroMotoristaScreen from '../screens/auth/CadastroMotoristaScreen';
import SucessoScreen           from '../screens/auth/SucessoScreen';

// Tabs
import SolicitarScreen         from '../screens/solicitar/SolicitarScreen';
import DetalhesCaronaScreen    from '../screens/solicitar/DetalhesCaronaScreen';
import AvaliarScreen           from '../screens/solicitar/AvaliarScreen';
import OfereceScreen           from '../screens/oferecer/OfereceScreen';
import CriarRotinaScreen       from '../screens/oferecer/CriarRotinaScreen';
import MinhasRotinasScreen     from '../screens/oferecer/MinhasRotinasScreen';
import ComunidadeScreen        from '../screens/comunidade/ComunidadeScreen';
import PerfilPublicoScreen     from '../screens/comunidade/PerfilPublicoScreen';
import MeuPerfilScreen         from '../screens/perfil/MeuPerfilScreen';

import { colors } from '../theme';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const TABS = [
  { name: 'SolicitarTab',  label: 'Solicitar',  icon: '🔍' },
  { name: 'OfereceTab',    label: 'Oferecer',   icon: '🚗' },
  { name: 'ComunidadeTab', label: 'Comunidade', icon: '👥' },
  { name: 'PerfilTab',     label: 'Perfil',     icon: '👤' },
];

function TabBar({ state, navigation }) {
  return (
    <View style={tb.bar}>
      {state.routes.map((route, i) => {
        const tab = TABS[i];
        const focused = state.index === i;
        return (
          <TouchableOpacity key={route.key} style={tb.tab} onPress={() => navigation.navigate(route.name)} activeOpacity={0.7}>
            <Text style={[tb.icon, focused && tb.iconFocused]}>{tab.icon}</Text>
            <Text style={[tb.label, focused && tb.labelFocused]}>{tab.label}</Text>
            {focused && <View style={tb.dot} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const tb = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: '#1a0040', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingBottom: 8, paddingTop: 8, height: 70 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  icon: { fontSize: 22, opacity: 0.4 },
  iconFocused: { opacity: 1 },
  label: { fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: '500' },
  labelFocused: { color: colors.accent },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.accent, marginTop: 2 },
});

function SolicitarStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Solicitar"      component={SolicitarScreen} />
      <Stack.Screen name="DetalhesCarona" component={DetalhesCaronaScreen} />
      <Stack.Screen name="Avaliar"        component={AvaliarScreen} />
    </Stack.Navigator>
  );
}

function OfereceStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Oferece"       component={OfereceScreen} />
      <Stack.Screen name="CriarRotina"   component={CriarRotinaScreen} />
      <Stack.Screen name="MinhasRotinas" component={MinhasRotinasScreen} />
    </Stack.Navigator>
  );
}

function ComunidadeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Comunidade"    component={ComunidadeScreen} />
      <Stack.Screen name="PerfilPublico" component={PerfilPublicoScreen} />
    </Stack.Navigator>
  );
}

function PerfilStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MeuPerfil"         component={MeuPerfilScreen} />
      <Stack.Screen name="CadastroMotorista" component={CadastroMotoristaScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator tabBar={props => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="SolicitarTab"  component={SolicitarStack} />
      <Tab.Screen name="OfereceTab"    component={OfereceStack} />
      <Tab.Screen name="ComunidadeTab" component={ComunidadeStack} />
      <Tab.Screen name="PerfilTab"     component={PerfilStack} />
    </Tab.Navigator>
  );
}

export default function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="Splash"            component={SplashScreen} />
        <Stack.Screen name="Login"             component={LoginScreen} />
        <Stack.Screen name="Esqueci"           component={EsqueciScreen} />
        <Stack.Screen name="Cadastro"          component={CadastroScreen} />
        <Stack.Screen name="OfertaMotorista"   component={OfertaMotoristaScreen} />
        <Stack.Screen name="CadastroMotorista" component={CadastroMotoristaScreen} />
        <Stack.Screen name="Sucesso"           component={SucessoScreen} />
        <Stack.Screen name="Main"              component={MainTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
