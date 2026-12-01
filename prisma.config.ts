import "dotenv/config"
import { defineConfig } from "prisma/config"

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrations need a direct (non-pooled) connection: the Neon string without "-pooler".
  // Accepts DIRECT_URL or DATABASE_URL_UNPOOLED (the name Neon and Vercel use).
  // The app itself uses the pooled DATABASE_URL.
  // process.env (not env()) so `prisma generate` still runs on installs without a database URL.
  datasource: { url: process.env.DIRECT_URL ?? process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "" },
})
