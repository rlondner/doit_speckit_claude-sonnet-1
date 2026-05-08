import type { StorageAdapter } from './types';
import { LocalStorageAdapter } from './local-storage-adapter';
import { ApiStorageAdapter } from './api-storage-adapter';

export function createStorageAdapter(): StorageAdapter {
  const mode = process.env.NEXT_PUBLIC_STORAGE_MODE ?? 'demo';
  if (mode === 'production') {
    return new ApiStorageAdapter(
      process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
    );
  }
  return new LocalStorageAdapter();
}
