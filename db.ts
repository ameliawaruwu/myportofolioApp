/**
 * MySQL storage for the portfolio CMS (database: myportofolio_db by default).
 *
 * Every collection is its own table with one row per item. The item itself is
 * kept in a JSON column so multilingual fields ({ id, en }) and nested data
 * (custom sections) need no extra tables; `seq` keeps insertion order.
 *
 * Route handlers work on a whole snapshot: `loadDB()` reads everything and
 * `saveDB(data)` writes back only the rows that changed since that load, inside
 * one transaction, so two admins editing different items never overwrite each
 * other.
 */

import fs from "fs";
import path from "path";
import mysql, { Pool, PoolConnection, RowDataPacket } from "mysql2/promise";
import { translateDeep } from "./translate";

export interface DBData {
  users: Array<any>;
  profileSettings: Record<string, any>;
  skills: Array<any>;
  experiences: Array<any>;
  educations: Array<any>;
  certifications: Array<any>;
  projects: Array<any>;
  contacts: Array<any>;
  customSections: Array<any>;
}

/** Collection name in DBData -> MySQL table name. */
const COLLECTION_TABLES = {
  skills: "skills",
  experiences: "experiences",
  educations: "educations",
  certifications: "certifications",
  projects: "projects",
  contacts: "contacts",
  customSections: "custom_sections",
} as const;

type CollectionKey = keyof typeof COLLECTION_TABLES;
const COLLECTIONS = Object.keys(COLLECTION_TABLES) as CollectionKey[];

export const DB_NAME = process.env.DB_NAME || "myportofolio_db";

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: DB_NAME,
      charset: "utf8mb4",
      // Never allow "a; DROP TABLE ..." style stacked queries.
      multipleStatements: false,
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
  return pool;
}

/** Creates the database (if the account may) and all tables. */
export async function initDatabase(): Promise<void> {
  // Create the database itself first, without selecting it.
  const bootstrap = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  });
  try {
    await bootstrap.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME.replace(/`/g, "")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await bootstrap.end();
  }

  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(64) NOT NULL PRIMARY KEY,
      email VARCHAR(191) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  await db.query(`
    CREATE TABLE IF NOT EXISTS profile_settings (
      setting_key VARCHAR(64) NOT NULL PRIMARY KEY,
      data JSON NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  for (const table of Object.values(COLLECTION_TABLES)) {
    await db.query(`
      CREATE TABLE IF NOT EXISTS \`${table}\` (
        id VARCHAR(64) NOT NULL PRIMARY KEY,
        seq BIGINT NOT NULL AUTO_INCREMENT UNIQUE,
        data JSON NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  }
}

// ---- snapshot bookkeeping (what each loaded object looked like in MySQL) ----

interface Snapshot {
  users: Map<string, string>;
  profileSettings: Map<string, string>;
  collections: Record<CollectionKey, Map<string, string>>;
}

const snapshots = new WeakMap<DBData, Snapshot>();

const parseJson = (v: unknown) => (typeof v === "string" ? JSON.parse(v) : v);

/** Reads the whole CMS state from MySQL. */
export async function loadDB(): Promise<DBData> {
  const db = getPool();
  const snap: Snapshot = {
    users: new Map(),
    profileSettings: new Map(),
    collections: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) as Snapshot["collections"],
  };

  const [userRows] = await db.query<RowDataPacket[]>("SELECT id, email, password_hash FROM users ORDER BY created_at, id");
  const users = userRows.map((r) => ({ id: r.id, email: r.email, password: r.password_hash }));
  for (const u of users) snap.users.set(u.id, JSON.stringify(u));

  const [profileRows] = await db.query<RowDataPacket[]>("SELECT setting_key, data FROM profile_settings");
  const profileSettings: Record<string, any> = {};
  for (const r of profileRows) {
    profileSettings[r.setting_key] = parseJson(r.data);
    snap.profileSettings.set(r.setting_key, JSON.stringify(profileSettings[r.setting_key]));
  }

  const data: any = { users, profileSettings };
  for (const key of COLLECTIONS) {
    const [rows] = await db.query<RowDataPacket[]>(`SELECT id, data FROM \`${COLLECTION_TABLES[key]}\` ORDER BY seq`);
    data[key] = rows.map((r) => {
      const item = { ...parseJson(r.data), id: r.id };
      snap.collections[key].set(r.id, JSON.stringify(item));
      return item;
    });
  }

  snapshots.set(data, snap);
  return data as DBData;
}

// Writes are serialised so the read-diff-write of one request can't interleave
// with another's.
let writeQueue: Promise<unknown> = Promise.resolve();

/** Persists every change made to `data` since it came out of `loadDB()`. */
export function saveDB(data: DBData, opts: { translate?: boolean } = {}): Promise<void> {
  const run = writeQueue.then(() => writeChanges(data, opts.translate !== false));
  writeQueue = run.catch(() => undefined);
  return run;
}

async function writeChanges(data: DBData, translate: boolean): Promise<void> {
  const snap = snapshots.get(data);
  if (!snap) throw new Error("saveDB() needs an object returned by loadDB()");

  if (translate) await autoTranslateChanged(data, snap);

  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    await writeUsers(conn, data.users, snap.users);
    await writeProfile(conn, data.profileSettings, snap.profileSettings);
    for (const key of COLLECTIONS) {
      await writeCollection(conn, COLLECTION_TABLES[key], data[key] || [], snap.collections[key]);
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  // The object now matches MySQL; a second save of it should write nothing.
  snapshots.set(data, snapshotOf(data));
}

/**
 * The admin writes Indonesian only: before saving, the English side of every
 * { id, en } field in each changed row is (re)generated from the Indonesian.
 */
async function autoTranslateChanged(data: DBData, snap: Snapshot) {
  for (const [key, value] of Object.entries(data.profileSettings)) {
    if (snap.profileSettings.get(key) !== JSON.stringify(value)) await translateDeep(value);
  }
  for (const key of COLLECTIONS) {
    if (key === "contacts") continue;
    for (const item of data[key] || []) {
      if (snap.collections[key].get(String(item.id)) !== JSON.stringify(item)) await translateDeep(item);
    }
  }
}

function snapshotOf(data: DBData): Snapshot {
  return {
    users: new Map(data.users.map((u) => [u.id, JSON.stringify(u)])),
    profileSettings: new Map(Object.entries(data.profileSettings).map(([k, v]) => [k, JSON.stringify(v)])),
    collections: Object.fromEntries(
      COLLECTIONS.map((c) => [c, new Map((data[c] || []).map((it: any) => [it.id, JSON.stringify(it)]))])
    ) as Snapshot["collections"],
  };
}

async function writeUsers(conn: PoolConnection, users: any[], before: Map<string, string>) {
  const seen = new Set<string>();
  for (const u of users) {
    seen.add(u.id);
    if (before.get(u.id) === JSON.stringify(u)) continue;
    await conn.query(
      `INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE email = VALUES(email), password_hash = VALUES(password_hash)`,
      [u.id, u.email, u.password]
    );
  }
  for (const id of before.keys()) {
    if (!seen.has(id)) await conn.query("DELETE FROM users WHERE id = ?", [id]);
  }
}

async function writeProfile(conn: PoolConnection, settings: Record<string, any>, before: Map<string, string>) {
  for (const [key, value] of Object.entries(settings)) {
    const json = JSON.stringify(value);
    if (before.get(key) === json) continue;
    await conn.query(
      "INSERT INTO profile_settings (setting_key, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)",
      [key, json]
    );
  }
  for (const key of before.keys()) {
    if (!(key in settings)) await conn.query("DELETE FROM profile_settings WHERE setting_key = ?", [key]);
  }
}

async function writeCollection(conn: PoolConnection, table: string, items: any[], before: Map<string, string>) {
  const seen = new Set<string>();
  for (const item of items) {
    const id = String(item.id);
    seen.add(id);
    const json = JSON.stringify(item);
    if (before.get(id) === json) continue;
    await conn.query(
      `INSERT INTO \`${table}\` (id, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)`,
      [id, json]
    );
  }
  for (const id of before.keys()) {
    if (!seen.has(id)) await conn.query(`DELETE FROM \`${table}\` WHERE id = ?`, [id]);
  }
}

/**
 * One-time import of the old data/database.json when MySQL is still empty.
 * The JSON file is left in place (renamed to *.migrated.json) as a backup.
 */
export async function migrateFromJsonIfEmpty(jsonPath = path.join(process.cwd(), "data", "database.json")) {
  if (!fs.existsSync(jsonPath)) return false;

  const db = getPool();
  let total = 0;
  for (const table of ["users", "profile_settings", ...Object.values(COLLECTION_TABLES)]) {
    const [rows] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS n FROM \`${table}\``);
    total += Number(rows[0].n);
  }
  if (total > 0) return false;

  const legacy = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const data = await loadDB(); // empty, but carries a snapshot
  data.users = Array.isArray(legacy.users) ? legacy.users : [];
  data.profileSettings = legacy.profileSettings && typeof legacy.profileSettings === "object" ? legacy.profileSettings : {};
  for (const key of COLLECTIONS) {
    const list = Array.isArray(legacy[key]) ? legacy[key] : [];
    (data as any)[key] = list.map((it: any) => ({
      ...it,
      id: String(it.id ?? Date.now() + "-" + Math.round(Math.random() * 1e9)),
    }));
  }
  await saveDB(data);

  fs.renameSync(jsonPath, jsonPath.replace(/\.json$/, ".migrated.json"));
  console.log(`Migrated data/database.json into MySQL database "${DB_NAME}".`);
  return true;
}
