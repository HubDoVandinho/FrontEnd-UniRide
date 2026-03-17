import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚠️ Troque pelo IP da sua máquina na rede Wi-Fi
// Ex: http://192.168.1.10:8081/api/v1
// No emulador Android use: http://10.0.2.2:8081/api/v1
const BASE_URL = 'http://192.168.1.8:8081/api/v1';

async function request(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${path}`, config);
  const data = await res.json();
  if (!res.ok) throw data;
  return data;
}

export const api = {
  post: (path, body, token) => request('POST', path, body, token),
  put:  (path, body, token) => request('PUT',  path, body, token),
  get:  (path, token)       => request('GET',  path, null, token),
};

export const authStorage = {
  async salvar(access, refresh) {
    await AsyncStorage.setItem('uniride_access', access);
    await AsyncStorage.setItem('uniride_refresh', refresh);
  },
  async getAccess()  { return AsyncStorage.getItem('uniride_access'); },
  async getRefresh() { return AsyncStorage.getItem('uniride_refresh'); },
  async limpar() {
    await AsyncStorage.removeItem('uniride_access');
    await AsyncStorage.removeItem('uniride_refresh');
  },
};

export function extrairErro(err) {
  if (err?.dados && typeof err.dados === 'object') return Object.values(err.dados).join(', ');
  if (err?.mensagem) return err.mensagem;
  return 'Erro inesperado. Tente novamente.';
}

export const mascaraCPF = (v = '') =>
  v.replace(/\D/g, '').slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');

export const mascaraTelefone = (v = '') =>
  v.replace(/\D/g, '').slice(0, 11)
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
