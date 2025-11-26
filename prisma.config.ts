import "dotenv/config";
import { defineConfig, env } from "@prisma/config";

const datasourceUrl =
  process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? env("DATABASE_URL");

export default defineConfig({
  schema: "./prisma/schema.prisma",
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: datasourceUrl,
  },
});
