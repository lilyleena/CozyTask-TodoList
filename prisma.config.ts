import "dotenv/config"
import { defineConfig } from "prisma/config"

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrations need a direct (non-pooled) connection. On Neon, set DIRECT_URL to the
  // connection string without "-pooler"; the app itself uses the pooled DATABASE_URL.
  // process.env (not env()) so `prisma generate` still runs on installs without a database URL.
  datasource: { url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "" },
})
