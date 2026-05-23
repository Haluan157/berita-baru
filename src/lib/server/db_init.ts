import { drizzle } from 'drizzle-orm/postgres-js';
import { POSTGRESQL_URL } from '$env/static/private';

export const db = drizzle(POSTGRESQL_URL);