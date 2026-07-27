import { getDb } from '../db/database';
import type { LifePath } from '../types';

function getMandalaContent(cellRef: string | null): string {
  if (!cellRef) return '';
  const db = getDb();
  const mandala = db.prepare('SELECT grids FROM mandala_plans ORDER BY id DESC LIMIT 1').get() as any;
  if (!mandala || !mandala.grids) return '';
  try {
    const grids = JSON.parse(mandala.grids);
    const [gridIdStr, cellIdStr] = cellRef.split('-');
    const gridId = parseInt(gridIdStr);
    const cellId = parseInt(cellIdStr);
    const grid = grids.find((g: any) => g.grid_id === gridId);
    if (!grid) return '';
    const cell = grid.cells.find((c: any) => c.cell_id === cellId);
    return cell?.content || '';
  } catch {
    return '';
  }
}

function getPathPlanStats(cellRef: string | null): { total: number; completed: number } {
  if (!cellRef) return { total: 0, completed: 0 };
  const db = getDb();
  const total = db.prepare("SELECT COUNT(*) as count FROM plans WHERE mandala_cell_ref = ?").get(cellRef) as any;
  const completed = db.prepare("SELECT COUNT(*) as count FROM plans WHERE mandala_cell_ref = ? AND status = 'completed'").get(cellRef) as any;
  return { total: total?.count || 0, completed: completed?.count || 0 };
}

function enrichPath(path: any): LifePath {
  return {
    ...path,
    mandala_content: getMandalaContent(path.mandala_cell_ref),
    plan_stats: getPathPlanStats(path.mandala_cell_ref),
  };
}

export const lifePathsApi = {
  getAll: async () => {
    const db = getDb();
    const paths = db.prepare('SELECT * FROM life_paths ORDER BY sort_order, id').all();
    return paths.map(enrichPath);
  },

  getById: async (id: number) => {
    const db = getDb();
    const path = db.prepare('SELECT * FROM life_paths WHERE id = ?').get(id);
    if (!path) throw new Error('路径不存在');
    return enrichPath(path);
  },

  create: async (data: { title: string; description?: string; mandala_cell_ref?: string; target_date?: string; sort_order?: number }) => {
    const db = getDb();
    const maxOrder = db.prepare('SELECT MAX(sort_order) as max_order FROM life_paths').get() as any;
    const sortOrder = data.sort_order ?? ((maxOrder?.max_order ?? 0) + 1);
    const result = db.prepare(`
      INSERT INTO life_paths (title, description, mandala_cell_ref, target_date, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `).run(data.title, data.description || '', data.mandala_cell_ref || null, data.target_date || null, sortOrder);
    const path = db.prepare('SELECT * FROM life_paths WHERE id = ?').get(result.lastInsertRowid);
    return enrichPath(path);
  },

  update: async (id: number, data: Partial<LifePath>) => {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM life_paths WHERE id = ?').get(id) as any;
    if (!existing) throw new Error('路径不存在');

    const completedAt = data.status === 'completed' && existing.status !== 'completed'
      ? new Date().toISOString()
      : data.status === 'active' ? null : existing.completed_at;

    db.prepare(`
      UPDATE life_paths SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        mandala_cell_ref = ?,
        target_date = ?,
        status = COALESCE(?, status),
        sort_order = COALESCE(?, sort_order),
        completed_at = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(
      data.title ?? null,
      data.description ?? null,
      data.mandala_cell_ref !== undefined ? data.mandala_cell_ref : existing.mandala_cell_ref,
      data.target_date !== undefined ? data.target_date : existing.target_date,
      data.status ?? null,
      data.sort_order ?? null,
      completedAt,
      id
    );

    const path = db.prepare('SELECT * FROM life_paths WHERE id = ?').get(id);
    return enrichPath(path);
  },

  delete: async (id: number) => {
    const db = getDb();
    db.prepare('DELETE FROM life_paths WHERE id = ?').run(id);
    return { message: '删除成功' };
  },
};
