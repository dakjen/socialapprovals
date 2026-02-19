// import { drizzle } from 'drizzle-orm/node-postgres';
// import { Pool } from 'pg';
// import * as schema from './schema';

// // Prevent database connection during build if DATABASE_URL is missing
// const connectionString = process.env.DATABASE_URL;

// const pool = new Pool({
//   connectionString: connectionString || 'postgres://localhost:5432/postgres', // Fallback to avoid crash on build
// });

// export const db = drizzle(pool, { schema });

// TEMPORARY MOCK FOR BUILD DEBUGGING
export const db = {} as any;
