import { openDB } from 'idb';
import type { CarListItem } from '@/types';

const DB_NAME = 'autovault-v2';
const STORE = 'favorites';

async function db() {
  return openDB(DB_NAME, 1, {
    upgrade(database) {
      if (!database.objectStoreNames.contains(STORE)) {
        const store = database.createObjectStore(STORE, { keyPath: 'id' });
        store.createIndex('brand', 'brand_name');
      }
    },
  });
}

export async function getFavorites(): Promise<CarListItem[]> {
  const d = await db();
  return d.getAll(STORE);
}

export async function addFavorite(car: CarListItem): Promise<void> {
  const d = await db();
  await d.put(STORE, car);
}

export async function removeFavorite(id: number): Promise<void> {
  const d = await db();
  await d.delete(STORE, id);
}

export async function isFavorite(id: number): Promise<boolean> {
  const d = await db();
  return !!(await d.get(STORE, id));
}

export async function toggleFavorite(car: CarListItem): Promise<boolean> {
  const fav = await isFavorite(car.id);
  if (fav) { await removeFavorite(car.id); return false; }
  await addFavorite(car); return true;
}
