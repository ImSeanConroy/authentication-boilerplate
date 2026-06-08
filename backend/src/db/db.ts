import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { config } from "../common/config/app.config.js";
import * as schema from "./schema.js";

const pool = new Pool({
  host: config.POSTGRES_HOST,
  port: Number(config.POSTGRES_PORT),
  user: config.POSTGRES_USER,
  password: config.POSTGRES_PASSWORD,
  database: config.POSTGRES_DB,
});

export const db = drizzle(pool, { schema });
