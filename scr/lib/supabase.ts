import { AppState, Platform } from 'react-native'
import 'react-native-url-polyfill/auto'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient, processLock } from '@supabase/supabase-js'
import { anonkey, supaUrl } from '../../constants/supabase'

const supabaseUrl = supaUrl
const supabaseAnonKey = anonkey

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export async function fetchAvioes() {
  try {
    const { data, error } = await supabase
      .from('avioes')
      .select('id, matricula')
      .order('matricula', { ascending: true });

    if (error) throw error;
    if (!data) return [];

    return data.map(item => ({
      id: Number(item.id),
      matricula: item.matricula,
    }));
  } catch (error) {
    console.error('Erro ao buscar aviões:', error);
    return [];
  }
}

export async function fetchInvas() {
  try {
    const { data, error } = await supabase
      .from('invas')
      .select('id, nome')
      .order('nome', { ascending: true });

    if (error) throw error;
    if (!data) return [];

    return data.map(item => ({
      id: Number(item.id),
      nome: item.nome,
    }));
  } catch (error) {
    console.error('Erro ao buscar instrutores:', error);
    return [];
  }
}

if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}