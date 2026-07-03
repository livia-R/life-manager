import { useState } from 'react';
import Modal from './Modal';
import type { MandalaPlan } from '@/types';

interface MandalaGridProps {
  mandala: MandalaPlan | null;
  onUpdate: (data: Partial<MandalaPlan>) => void;
}

export default function MandalaGrid({ mandala, onUpdate }: MandalaGridProps) {
  const [editingCell, setEditingCell] = useState<{ gridId: number; cellId: number } | null>(null);
  const [editContent, setEditContent] = useState('');

  // 初始化默认数据
  const initializeMandala = () => {
    const defaultData: Partial<MandalaPlan> = {
      grids: Array.from({ length: 9 }, (_, i) => ({
        grid_id: i + 1,
        cells: Array.from({ length: 9 }, (_, j) => ({
          cell_id: j + 1,
          content: '',
          completed: false,
        })),
      })),
    };
    onUpdate(defaultData);
  };

  const handleSaveCell = () => {
    if (!mandala || !editingCell) return;

    const updatedGrids = mandala.grids.map((grid) =>
      grid.grid_id === editingCell.gridId
        ? {
            ...grid,
            cells: grid.cells.map((cell) =>
              cell.cell_id === editingCell.cellId
                ? { ...cell, content: editContent }
                : cell
            ),
          }
        : grid
    );

    onUpdate({ grids: updatedGrids });
    setEditingCell(null);
    setEditContent('');
  };

  const toggleComplete = (gridId: number, cellId: number) => {
    if (!mandala) return;

    const updatedGrids = mandala.grids.map((grid) =>
      grid.grid_id === gridId
        ? {
            ...grid,
            cells: grid.cells.map((cell) =>
              cell.cell_id === cellId ? { ...cell, completed: !cell.completed } : cell
            ),
          }
        : grid
    );

    onUpdate({ grids: updatedGrids });
  };

  if (!mandala) {
    return (
      <div className="text-center py-8">
        <button onClick={initializeMandala} className="btn-primary px-6 py-3">
          创建曼陀罗计划表
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* 标题 */}
      <h3 className="text-xl font-bold text-glow-cyan mb-4 text-center"> 曼陀罗计划表</h3>

      {/* 9个九宫格 */}
      <div className="grid grid-cols-3 gap-4">
        {mandala.grids.map((grid) => (
          <div key={grid.grid_id} className="glass-card p-2 border border-cyber-cyan/30">
            {/* 3x3 小格子 */}
            <div className="grid grid-cols-3 gap-1">
              {grid.cells.map((cell) => {
                const isCompleted = cell.completed;

                return (
                  <div
                    key={cell.cell_id}
                    onClick={() => {
                      setEditingCell({ gridId: grid.grid_id, cellId: cell.cell_id });
                      setEditContent(cell.content);
                    }}
                    className={`
                      aspect-square rounded cursor-pointer transition-all duration-300 relative
                      ${isCompleted
                        ? 'bg-cyber-cyan/30 border border-cyber-cyan shadow-[0_0_15px_rgba(0,243,255,0.5)]'
                        : 'hover:bg-cyber-cyan/10 border border-cyber-cyan/20'}
                    `}
                  >
                    {/* 完成标记 */}
                    {isCompleted && (
                      <div className="absolute top-0 right-0 text-cyber-cyan text-xs animate-pulse">
                        ✨
                      </div>
                    )}

                    {/* 内容显示 */}
                    <div className="h-full flex items-center justify-center p-1 overflow-hidden">
                      {cell.content && (
                        <div className={`text-[10px] text-center line-clamp-3 ${isCompleted ? 'text-cyber-cyan' : 'text-white/70'}`}>
                          {cell.content}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 编辑弹窗 */}
      <Modal
        isOpen={editingCell !== null}
        onClose={() => setEditingCell(null)}
        title="编辑内容"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-cyber-cyan/70 mb-2">填写内容</label>
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 glass border border-cyber-cyan/30 rounded focus:border-cyber-cyan focus:outline-none text-white resize-none"
              placeholder="输入你的计划、目标或任务..."
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button
              onClick={handleSaveCell}
              className="flex-1 btn-primary py-2"
            >
              保存
            </button>
            <button
              onClick={() => {
                if (editingCell) {
                  toggleComplete(editingCell.gridId, editingCell.cellId);
                  setEditingCell(null);
                }
              }}
              className="flex-1 px-4 py-2 glass border border-cyber-cyan/30 text-cyber-cyan hover:bg-cyber-cyan/20 transition-colors"
            >
              {mandala?.grids.find(g => g.grid_id === editingCell?.gridId)?.cells.find(c => c.cell_id === editingCell?.cellId)?.completed ? '取消完成' : '标记完成'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
