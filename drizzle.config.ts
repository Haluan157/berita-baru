import "dotenv/config";
import { defineConfig } from "drizzle-kit";

console.log("DB URL:", process.env.POSTGRESQL_URL);

export default defineConfig({
  out: './drizzle',
  schema: './src/lib/server/db_scheme/*',

  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.POSTGRESQL_URL!,
  },
});