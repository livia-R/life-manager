import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_DIR = path.join(__dirname, '../../data');
const DB_PATH = path.join(DB_DIR, 'life-manager.db');

let db: SqlJsDatabase;

function saveDb(): void {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

// 封装类 better-sqlite3 兼容接口
class DatabaseWrapper {
  private sqlDb: SqlJsDatabase;

  constructor(sqlDb: SqlJsDatabase) {
    this.sqlDb = sqlDb;
  }

  exec(sql: string): void {
    this.sqlDb.run(sql);
  }

  prepare(sql: string) {
    const db = this.sqlDb;
    return {
      run(...params: any[]): { lastInsertRowid: number; changes: number } {
        db.run(sql, params);
        const lastId = (db.exec("SELECT last_insert_rowid()")[0]?.values[0][0] as number) || 0;
        const changes = db.getRowsModified();
        saveDb();
        return { lastInsertRowid: lastId, changes };
      },
      get(...params: any[]): any {
        const stmt = db.prepare(sql);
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
        const stmt = db.prepare(sql);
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
        saveDb();
        return result;
      } catch (e) {
        throw e;
      }
    };
  }

  save(): void {
    saveDb();
  }
}

export function getDb(): DatabaseWrapper {
  if (!db) throw new Error('Database not initialized. Call initDatabase() first.');
  return new DatabaseWrapper(db);
}

export async function initDatabase(): Promise<void> {
  // 确保 data 目录存在
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const SQL = await initSqlJs();

  // 如果数据库文件存在则加载
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  const wrapper = new DatabaseWrapper(db);

  wrapper.exec(`
    -- 用户状态（单行表）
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
  `);

  // 初始化用户数据
  const existing = wrapper.prepare('SELECT id FROM user_stats WHERE id = 1').get();
  if (!existing) {
    wrapper.prepare('INSERT INTO user_stats (id) VALUES (1)').run();
  }

  wrapper.exec(`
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
  `);

  wrapper.exec(`
    CREATE TABLE IF NOT EXISTS wishes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      fulfilled_by_task_id INTEGER,
      fulfilled_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (fulfilled_by_task_id) REFERENCES tasks(id) ON DELETE SET NULL
    );
  `);

  wrapper.exec(`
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
  `);

  wrapper.exec(`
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
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (parent_id) REFERENCES plans(id) ON DELETE CASCADE
    );
  `);

  wrapper.exec(`
    CREATE TABLE IF NOT EXISTS plan_task_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plan_id INTEGER NOT NULL,
      task_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE,
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      UNIQUE(plan_id, task_id)
    );
  `);

  wrapper.exec(`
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
  `);

  wrapper.exec(`
    CREATE TABLE IF NOT EXISTS yearly_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year INTEGER NOT NULL,
      report_data TEXT NOT NULL DEFAULT '{}',
      stats_snapshot TEXT NOT NULL DEFAULT '{}',
      mode TEXT NOT NULL DEFAULT 'ai',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 迁移：给 plans 表添加 mandala_cell_ref 列
  try {
    wrapper.exec(`ALTER TABLE plans ADD COLUMN mandala_cell_ref TEXT`);
  } catch (e) {
    // 列已存在则忽略
  }

  // 迁移：给 wishes 表添加 xp_cost 列
  try {
    wrapper.exec(`ALTER TABLE wishes ADD COLUMN xp_cost INTEGER NOT NULL DEFAULT 10`);
  } catch (e) {
    // 列已存在则忽略
  }

  // 迁移：给 user_stats 表添加 plans_completed 列
  try {
    wrapper.exec(`ALTER TABLE user_stats ADD COLUMN plans_completed INTEGER NOT NULL DEFAULT 0`);
  } catch (e) {
    // 列已存在则忽略
  }

  // 曼陀罗计划表
  wrapper.exec(`
    CREATE TABLE IF NOT EXISTS mandala_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      grids TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 小确幸独立表
  wrapper.exec(`
    CREATE TABLE IF NOT EXISTS little_happiness (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // UpUp能量独立表
  wrapper.exec(`
    CREATE TABLE IF NOT EXISTS upup_energy (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 成就表（手动添加的成就）
  wrapper.exec(`
    CREATE TABLE IF NOT EXISTS achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT DEFAULT 'personal',
      achieved_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 关键路径（人生路径）
  wrapper.exec(`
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
  `);

  // 保存数据库到文件
  saveDb();

  console.log('✅ Database initialized successfully');
}
