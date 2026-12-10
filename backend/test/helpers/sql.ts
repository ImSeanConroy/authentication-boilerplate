import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";

const dialect = new PgDialect();

export const renderSql = (condition: unknown): { sql: string; params: unknown[] } =>
  dialect.sqlToQuery(condition as SQL);
