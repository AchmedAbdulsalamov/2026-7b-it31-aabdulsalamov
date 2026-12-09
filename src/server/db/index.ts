import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

/** Öffnet die SQLite-/libSQL-Datenbank und wendet ausstehende Drizzle-Migrationen an. */
export async function openDb(url = `file:${process.env.DATABASE_PATH ?? './data/app.db'}`) {
  if (url.startsWith('file:')) {
    const filePath = url.slice('file:'.length)
    if (filePath && filePath !== ':memory:') {
      mkdirSync(dirname(filePath), { recursive: true })
    }
  }

  const db = drizzle(createClient({ url }))
  await migrate(db, { migrationsFolder: './drizzle' })
  return db
}
