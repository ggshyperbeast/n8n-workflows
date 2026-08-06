import path from "node:path";
import { defineConfig } from "prisma/config";

/**
 * Prisma 7 liest die Verbindungs-URL für Migrationen hier, nicht mehr aus
 * schema.prisma. Zur Laufzeit läuft die Verbindung über den Driver-Adapter
 * in src/lib/db.ts.
 */
export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  migrations: {
    path: path.join("prisma", "migrations"),
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
});
