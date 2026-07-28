import { resolve } from 'node:path'
import { homedir } from 'node:os'
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  out: './drizzle',
  schema: './src/bun/db/schema.ts',
  dialect: 'sqlite',
  dbCredentials: {
    url: resolve(homedir(), '.lazier', 'app.db'),
  },
})
