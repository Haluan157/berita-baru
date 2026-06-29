import { drizzle } from 'drizzle-orm/bun-sql';
import { POSTGRESQL_URL } from '$env/static/private';

export const db = drizzle(POSTGRESQL_URL);