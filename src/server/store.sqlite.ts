import { eq } from 'drizzle-orm'
import type { Item } from '../shared/schemas'
import type { openDb } from './db'
import { items } from './db/schema'
import type { Store } from './store'

type Db = Awaited<ReturnType<typeof openDb>>

/** Erstellt einen SQLite-basierten Store und füllt eine leere Datenbank optional mit Demodaten. */
export async function createSqliteStore(db: Db, seed: Item[] = []): Promise<Store> {
  // Demodaten nur beim allerersten Start in eine leere Tabelle einfügen
  if ((await db.select().from(items)).length === 0 && seed.length > 0) {
    await db.insert(items).values(seed)
  }

  return {
    async list() {
      return db.select().from(items)
    },
    async create(input) {
      const [row] = await db
        .insert(items)
        .values({ ...input, done: false, createdAt: new Date().toISOString() })
        .returning()
      return row
    },
    async update(id, patch) {
      if (Object.keys(patch).length === 0) {
        const [existing] = await db.select().from(items).where(eq(items.id, id))
        return existing
      }
      const [row] = await db.update(items).set(patch).where(eq(items.id, id)).returning()
      return row
    },
    async remove(id) {
      const rows = await db.delete(items).where(eq(items.id, id)).returning()
      return rows.length > 0
    },
  }
}
