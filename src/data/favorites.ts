import AsyncStorage from '@react-native-async-storage/async-storage';

const storageKey = 'wini.favorites';

export async function getFavoriteIds(): Promise<string[]> {
  try {
    const value = await AsyncStorage.getItem(storageKey);
    return value ? (JSON.parse(value) as string[]) : [];
  } catch {
    return [];
  }
}

export async function isFavorite(id: string): Promise<boolean> {
  return (await getFavoriteIds()).includes(id);
}

export async function toggleFavorite(id: string): Promise<boolean> {
  const ids = await getFavoriteIds();
  const next = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
  await AsyncStorage.setItem(storageKey, JSON.stringify(next));
  return next.includes(id);
}
