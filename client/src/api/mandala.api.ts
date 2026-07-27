import { getDb } from '../db/database';
import type { MandalaPlan } from '../types';

export const mandalaApi = {
  get: async (): Promise<MandalaPlan> => {
    const db = getDb();
    let mandala = db.prepare('SELECT * FROM mandala_plans LIMIT 1').get() as any;

    if (!mandala) {
      const defaultGrids = JSON.stringify(
        Array.from({ length: 9 }, (_, i) => ({
          grid_id: i + 1,
          cells: Array.from({ length: 9 }, (_, j) => ({
            cell_id: j + 1,
            content: '',
            completed: false,
          })),
        }))
      );

      db.prepare(`
        INSERT INTO mandala_plans (grids, created_at, updated_at)
        VALUES (?, datetime('now'), datetime('now'))
      `).run(defaultGrids);

      mandala = db.prepare('SELECT * FROM mandala_plans LIMIT 1').get();
    }

    mandala.grids = JSON.parse(mandala.grids);
    return mandala;
  },

  update: async (data: Partial<MandalaPlan>) => {
    const db = getDb();
    const { grids } = data as any;

    let mandala = db.prepare('SELECT * FROM mandala_plans LIMIT 1').get() as any;

    if (!mandala) {
      const defaultGrids = JSON.stringify(
        grids || Array.from({ length: 9 }, (_, i) => ({
          grid_id: i + 1,
          cells: Array.from({ length: 9 }, (_, j) => ({
            cell_id: j + 1,
            content: '',
            completed: false,
          })),
        }))
      );

      db.prepare(`
        INSERT INTO mandala_plans (grids, created_at, updated_at)
        VALUES (?, datetime('now'), datetime('now'))
      `).run(defaultGrids);
    } else {
      const gridsJson = JSON.stringify(grids);
      db.prepare(`
        UPDATE mandala_plans SET grids = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(gridsJson, mandala.id);
    }

    mandala = db.prepare('SELECT * FROM mandala_plans LIMIT 1').get();
    mandala.grids = JSON.parse(mandala.grids);
    return mandala;
  },
};
