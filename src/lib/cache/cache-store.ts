import fs from "node:fs/promises";
import path from "node:path";

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  etag?: string;
  updatedAt: number;
}

class MemoryCacheStore {
  private readonly store = new Map<string, CacheEntry<unknown>>();

  get<T>(key: string): { value: T; isFresh: boolean; etag?: string } | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    return {
      value: entry.value as T,
      isFresh: Date.now() < entry.expiresAt,
      etag: entry.etag,
    };
  }

  set<T>(key: string, value: T, ttlSeconds: number, etag?: string): void {
    const now = Date.now();
    this.store.set(key, {
      value,
      expiresAt: now + ttlSeconds * 1000,
      etag,
      updatedAt: now,
    });
  }

  invalidatePrefix(prefix: string): number {
    let count = 0;
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
        count++;
      }
    }
    return count;
  }

  clear(): void {
    this.store.clear();
  }
}

export const cacheStore = new MemoryCacheStore();

const SNAPSHOT_DIR = path.join(process.cwd(), "data");
const SNAPSHOT_FILE = path.join(SNAPSHOT_DIR, "portfolio-snapshot.json");

export async function readSnapshotFile<T>(): Promise<T | null> {
  try {
    const raw = await fs.readFile(SNAPSHOT_FILE, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function writeSnapshotFile<T>(data: T): Promise<void> {
  try {
    await fs.mkdir(SNAPSHOT_DIR, { recursive: true });
    await fs.writeFile(SNAPSHOT_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Non-fatal in read-only serverless environments
  }
}
