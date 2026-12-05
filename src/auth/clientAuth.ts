import AsyncStorage from '@react-native-async-storage/async-storage';

export type SsoProvider = 'google' | 'apple' | 'facebook';

export type ClientProfile = {
  id: string;
  name: string;
  email?: string;
  photoUrl?: string;
  provider: SsoProvider;
};

const clientSessionStorageKey = 'wini.clientSession';

export async function saveClientSession(profile: ClientProfile) {
  await AsyncStorage.setItem(clientSessionStorageKey, JSON.stringify(profile));
}

export async function getClientSession(): Promise<ClientProfile | null> {
  try {
    const value = await AsyncStorage.getItem(clientSessionStorageKey);
    return value ? (JSON.parse(value) as ClientProfile) : null;
  } catch {
    return null;
  }
}

export async function clearClientSession() {
  await AsyncStorage.removeItem(clientSessionStorageKey);
}
