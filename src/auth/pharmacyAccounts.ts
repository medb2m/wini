import AsyncStorage from '@react-native-async-storage/async-storage';

import { clearClientSession, getClientSession } from './clientAuth';
import {
  defaultWeeklySchedule,
  normalizeSchedule,
  type GeoPoint,
  type PharmacyStatus,
  type WeeklySchedule,
} from '../data/pharmacies';

export type PharmacyAccount = {
  id: string;
  pharmacyName: string;
  identifier: string;
  password: string;
  createdAt: string;
  address?: string;
  city?: string;
  phone?: string;
  location?: GeoPoint;
  status: PharmacyStatus;
  schedule: WeeklySchedule;
};

export type PharmacyAccountInput = {
  pharmacyName: string;
  identifier: string;
  password: string;
  address?: string;
  city?: string;
  phone?: string;
  location?: GeoPoint;
};

const storageKey = 'wini.pharmacyAccounts';
const sessionStorageKey = 'wini.pharmacySession';
const adminSessionStorageKey = 'wini.adminSession';

function normalizeAccount(account: Partial<PharmacyAccount> & { id: string }): PharmacyAccount {
  return {
    pharmacyName: '',
    identifier: '',
    password: '',
    createdAt: new Date().toISOString(),
    ...account,
    status:
      account.status === 'open' || account.status === 'closed' || account.status === 'onDuty'
        ? account.status
        : 'open',
    schedule: normalizeSchedule(account.schedule),
  };
}

export async function getPharmacyAccounts(): Promise<PharmacyAccount[]> {
  try {
    const value = await AsyncStorage.getItem(storageKey);
    const accounts = value ? (JSON.parse(value) as (Partial<PharmacyAccount> & { id: string })[]) : [];
    return accounts.map(normalizeAccount);
  } catch {
    return [];
  }
}

export async function createPharmacyAccount(input: PharmacyAccountInput) {
  const accounts = await getPharmacyAccounts();
  const identifier = input.identifier.trim().toLowerCase();

  if (accounts.some((account) => account.identifier.toLowerCase() === identifier)) {
    return { error: 'duplicate' as const };
  }

  const account: PharmacyAccount = {
    pharmacyName: input.pharmacyName,
    identifier,
    password: input.password,
    address: input.address,
    city: input.city,
    phone: input.phone,
    location: input.location,
    status: 'open',
    schedule: defaultWeeklySchedule(),
    id: `${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  await AsyncStorage.setItem(storageKey, JSON.stringify([account, ...accounts]));
  return { account };
}

export async function updatePharmacyAccount(id: string, patch: Partial<PharmacyAccount>) {
  const accounts = await getPharmacyAccounts();
  const index = accounts.findIndex((account) => account.id === id);

  if (index === -1) {
    return null;
  }

  const updated = normalizeAccount({ ...accounts[index], ...patch, id });
  accounts[index] = updated;
  await AsyncStorage.setItem(storageKey, JSON.stringify(accounts));
  return updated;
}

export async function findPharmacyAccount(identifier: string, password: string) {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const accounts = await getPharmacyAccounts();

  return accounts.find(
    (account) => account.identifier.toLowerCase() === normalizedIdentifier && account.password === password,
  );
}

export async function savePharmacySession(accountId: string) {
  await AsyncStorage.setItem(sessionStorageKey, accountId);
}

export async function getPharmacySession(): Promise<PharmacyAccount | null> {
  try {
    const accountId = await AsyncStorage.getItem(sessionStorageKey);

    if (!accountId) {
      return null;
    }

    const accounts = await getPharmacyAccounts();
    return accounts.find((account) => account.id === accountId) ?? null;
  } catch {
    return null;
  }
}

export async function clearPharmacySession() {
  await AsyncStorage.removeItem(sessionStorageKey);
}

export async function saveAdminSession() {
  await AsyncStorage.setItem(adminSessionStorageKey, '1');
}

export async function getAdminSession(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(adminSessionStorageKey)) === '1';
  } catch {
    return false;
  }
}

export async function clearAdminSession() {
  await AsyncStorage.removeItem(adminSessionStorageKey);
}

export type SessionRole = 'admin' | 'pharmacy' | 'client' | null;

export async function getSessionRole(): Promise<SessionRole> {
  if (await getAdminSession()) {
    return 'admin';
  }

  if (await getPharmacySession()) {
    return 'pharmacy';
  }

  return (await getClientSession()) ? 'client' : null;
}

export async function clearAllSessions() {
  await Promise.all([clearPharmacySession(), clearAdminSession(), clearClientSession()]);
}
