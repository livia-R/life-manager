import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';

const DB_NAME = 'life-manager-db';
const STORE_NAME = 'sqlite';
const DB_KEY = 'database';

let db: SqlJsDatabase;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

// IndexedDB 持久化
function openIndexedDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadFromIndexedDB(): Promise<Uint8Array | undefined> {
  const idb = await openIndexedDB();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(DB_KEY);
    req.onsuccess = () => resolve(req.result as Uint8Array | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function saveToIndexedDB(data: Uint8Array): Promise<void> {
  const idb = await openIndexedDB();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(data, DB_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// 防抖保存
function debouncedSave(): void {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    if (db) {
      const data = db.export();
      await saveToIndexedDB(data);
    }
  }, 300);
}

// 封装浏览器端数据库接口（兼容 better-sqlite3 风格）
class BrowserDB {
  private sqlDb: SqlJsDatabase;

  constructor(sqlDb: SqlJsDatabase) {
    this.sqlDb = sqlDb;
  }

  exec(sql: string): void {
    this.sqlDb.run(sql);
  }

  run(sql: string, ...params: any[]): { lastInsertRowid: number; changes: number } {
    this.sqlDb.run(sql, params);
    const lastId = (this.sqlDb.exec("SELECT last_insert_rowid()")[0]?.values[0][0] as number) || 0;
    const changes = this.sqlDb.getRowsModified();
    debouncedSave();
    return { lastInsertRowid: lastId, changes };
  }

  prepare(sql: string) {
    const self = this;
    return {
      run(...params: any[]): { lastInsertRowid: number; changes: number } {
        self.sqlDb.run(sql, params);
        const lastId = (self.sqlDb.exec("SELECT last_insert_rowid()")[0]?.values[0][0] as number) || 0;
        const changes = self.sqlDb.getRowsModified();
        debouncedSave();
        return { lastInsertRowid: lastId, changes };
      },
      get(...params: any[]): any {
        const stmt = self.sqlDb.prepare(sql);
        if (params.length > 0) stmt.bind(params);
        if (stmt.step()) {
          const cols = stmt.getColumnNames();
          const vals = stmt.get();
          stmt.free();
          const obj: any = {};
          cols.forEach((c: string, i: number) => { obj[c] = vals[i]; });
          return obj;
        }
        stmt.free();
        return undefined;
      },
      all(...params: any[]): any[] {
        const stmt = self.sqlDb.prepare(sql);
        if (params.length > 0) stmt.bind(params);
        const results: any[] = [];
        while (stmt.step()) {
          const cols = stmt.getColumnNames();
          const vals = stmt.get();
          const obj: any = {};
          cols.forEach((c: string, i: number) => { obj[c] = vals[i]; });
          results.push(obj);
        }
        stmt.free();
        return results;
      },
    };
  }

  transaction(fn: () => any): () => any {
    return () => {
      try {
        const result = fn();
        debouncedSave();
        return result;
      } catch (e) {
        throw e;
      }
    };
  }
}

// 完整建表 SQL（从 server 端迁移）
const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS user_stats (
    id INTEGER PRIMARY KEY DEFAULT 1,
    level INTEGER NOT NULL DEFAULT 1,
    xp INTEGER NOT NULL DEFAULT 0,
    total_xp INTEGER NOT NULL DEFAULT 0,
    xp_to_next INTEGER NOT NULL DEFAULT 100,
    tasks_completed INTEGER NOT NULL DEFAULT 0,
    wishes_fulfilled INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    parent_id INTEGER,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    priority INTEGER NOT NULL DEFAULT 2,
    deadline TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    xp_reward INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    completed_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (parent_id) REFERENCES tasks(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS wishes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    fulfilled_by_task_id INTEGER,
    fulfilled_at TEXT,
    xp_cost INTEGER NOT NULL DEFAULT 10,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (fulfilled_by_task_id) REFERENCES tasks(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS lootbox_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    wish_id INTEGER,
    xp_gained INTEGER NOT NULL,
    is_fallback INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (wish_id) REFERENCES wishes(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    parent_id INTEGER,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    type TEXT NOT NULL CHECK(type IN ('yearly', 'monthly', 'daily')),
    status TEXT NOT NULL DEFAULT 'active',
    progress REAL DEFAULT 0,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    completed_at TEXT,
    mandala_cell_ref TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (parent_id) REFERENCES plans(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS plan_task_links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plan_id INTEGER NOT NULL,
    task_id INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    UNIQUE(plan_id, task_id)
  );

  CREATE TABLE IF NOT EXISTS diaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    content TEXT DEFAULT '',
    mood INTEGER CHECK(mood >= 1 AND mood <= 5),
    highlight TEXT DEFAULT '',
    tasks_completed_count INTEGER DEFAULT 0,
    xp_earned INTEGER DEFAULT 0,
    emotion_embrace TEXT,
    emotion_feeling TEXT,
    emotion_thoughts TEXT,
    emotion_physical TEXT,
    little_happiness TEXT,
    upup_energy TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS yearly_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year INTEGER NOT NULL,
    report_data TEXT NOT NULL DEFAULT '{}',
    stats_snapshot TEXT NOT NULL DEFAULT '{}',
    mode TEXT NOT NULL DEFAULT 'ai',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS mandala_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    grids TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS little_happiness (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    date TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS upup_energy (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    date TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT DEFAULT 'personal',
    achieved_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS life_paths (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    mandala_cell_ref TEXT,
    target_date TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    sort_order INTEGER NOT NULL DEFAULT 0,
    completed_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

export async function initDatabase(): Promise<void> {
  const SQL = await initSqlJs({
    locateFile: () => 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.11.0/sql-wasm.wasm',
  });

  // 尝试从 IndexedDB 恢复
  const savedData = await loadFromIndexedDB();
  if (savedData) {
    db = new SQL.Database(savedData);
  } else {
    db = new SQL.Database();
  }

  const wrapper = new BrowserDB(db);

  // 建表
  wrapper.exec(SCHEMA_SQL);

  // 初始化 user_stats
  const existing = wrapper.prepare('SELECT id FROM user_stats WHERE id = 1').get();
  if (!existing) {
    wrapper.prepare('INSERT INTO user_stats (id) VALUES (1)').run();
  }

  // 立即保存一次
  const data = db.export();
  await saveToIndexedDB(data);

  console.log('✅ Browser database initialized');
}

export function getDb(): BrowserDB {
  if (!db) throw new Error('Database not initialized. Call initDatabase() first.');
  return new BrowserDB(db);
}
