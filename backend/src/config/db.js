const { Pool } = require('pg');

const connectionString = (process.env.DATABASE_URL || '').trim();
const isPlaceholderUrl =
  !connectionString ||
  connectionString.includes('<SIFRENIZ>') ||
  connectionString.includes('<PASSWORD>');

const isLocalHost =
  connectionString.includes('localhost') ||
  connectionString.includes('127.0.0.1');

const useSsl =
  process.env.DB_SSL === 'true' ||
  (!isLocalHost && process.env.DB_SSL !== 'false');

const pool = !isPlaceholderUrl
  ? new Pool({
      connectionString,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: Number(process.env.PG_POOL_MAX || 10),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    })
  : null;

if (pool) {
  pool.on('error', (err) => {
    console.error('❌ PostgreSQL Pool hatasi:', err.message);
  });
}

let schemaCache = null;
let schemaCacheExpiresAt = 0;
const SCHEMA_CACHE_TTL_MS = 60 * 1000;

/**
 * Ensures a configured PostgreSQL pool is available before querying.
 */
function getPool() {
  if (!pool) {
    const err = new Error(
      'DATABASE_URL tanimli degil veya icerisinde <SIFRENIZ> yer tutucusu bulunuyor. Lutfen backend/.env dosyasini guncelleyin.'
    );
    err.statusCode = 503;
    throw err;
  }
  return pool;
}

/**
 * Executes a parameterized SQL query against Supabase PostgreSQL.
 */
async function query(text, params = []) {
  return getPool().query(text, params);
}

/**
 * Runs a callback inside a PostgreSQL transaction (BEGIN / COMMIT / ROLLBACK).
 */
async function withTransaction(callback) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch (_) {
      // Ignore rollback errors after failed connection/query
    }
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Read-only introspection of public schema tables and columns (never runs DDL).
 */
async function getSchemaMeta(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && schemaCache && now < schemaCacheExpiresAt) {
    return schemaCache;
  }

  const { rows } = await query(`
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
    ORDER BY table_name, ordinal_position
  `);

  const tables = new Map();
  for (const row of rows) {
    if (!tables.has(row.table_name)) {
      tables.set(row.table_name, new Set());
    }
    tables.get(row.table_name).add(row.column_name);
  }

  schemaCache = tables;
  schemaCacheExpiresAt = now + SCHEMA_CACHE_TTL_MS;
  return tables;
}

function hasTable(schemaMeta, tableName) {
  return Boolean(schemaMeta && schemaMeta.has(tableName));
}

function hasColumn(schemaMeta, tableName, columnName) {
  return Boolean(
    schemaMeta &&
      schemaMeta.has(tableName) &&
      schemaMeta.get(tableName).has(columnName)
  );
}

function pickColumn(schemaMeta, tableName, candidates, fallback = null) {
  const cols = schemaMeta ? schemaMeta.get(tableName) : null;
  if (!cols) return fallback;
  for (const name of candidates) {
    if (cols.has(name)) return name;
  }
  return fallback;
}

module.exports = {
  pool,
  isConfigured: () => Boolean(pool),
  query,
  withTransaction,
  getSchemaMeta,
  hasTable,
  hasColumn,
  pickColumn,
};
