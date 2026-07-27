import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from './Modal';
import type { MandalaPlan } from '@/types';

interface MandalaGridProps {
  mandala: MandalaPlan | null;
  onUpdate: (data: Partial<MandalaPlan>) => void;
}

// 自定义 Tooltip 组件
function CellTooltip({ text, children }: { text: string; children: React.ReactNode }) {
  const [show, setShow] = useState(false);
  if (!text) return <>{children}</>;
  return (
    <div
      className="relative"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-900/95 border border-cyber-cyan/40 rounded-lg text-xs text-white whitespace-nowrap shadow-lg shadow-cyber-cyan/10 pointer-events-none">
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-gray-900/95" />
        </div>
      )}
    </div>
  );
}

export default function MandalaGrid({ mandala, onUpdate }: MandalaGridProps) {
  const [editingCell, setEditingCell] = useState<{ gridId: number; cellId: number } | null>(null);
  const [editContent, setEditContent] = useState('');
  const navigate = useNavigate();

  // 初始化默认数据
  const initializeMandala = () => {
    const defaultData: Partial<MandalaPlan> = {
      grids: Array.from({ length: 9 }, (_, i) => ({
        grid_id: i + 1,
        cells: Array.from({ length: 9 }, (_, j) => ({
          cell_id: j + 1,
          content: '',
          completed: false,
          priority: false,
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

  const handleDeleteCell = () => {
    if (!mandala || !editingCell) return;

    const updatedGrids = mandala.grids.map((grid) =>
      grid.grid_id === editingCell.gridId
        ? {
            ...grid,
            cells: grid.cells.map((cell) =>
              cell.cell_id === editingCell.cellId
                ? { ...cell, content: '', completed: false, priority: false }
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

  const togglePriority = (gridId: number, cellId: number) => {
    if (!mandala) return;

    const updatedGrids = mandala.grids.map((grid) =>
      grid.grid_id === gridId
        ? {
            ...grid,
            cells: grid.cells.map((cell) =>
              cell.cell_id === cellId ? { ...cell, priority: !cell.priority } : cell
            ),
          }
        : grid
    );

    onUpdate({ grids: updatedGrids });
  };

  const handleNavigateToPlans = () => {
    if (!editingCell || !mandala) return;
    const cell = mandala.grids.find(g => g.grid_id === editingCell.gridId)?.cells.find(c => c.cell_id === editingCell.cellId);
    if (!cell?.content) return;
    const cellRef = `${editingCell.gridId}-${editingCell.cellId}`;
    navigate(`/plans?mandala_ref=${cellRef}&title=${encodeURIComponent(cell.content)}`);
  };

  const currentCell = editingCell
    ? mandala?.grids.find(g => g.grid_id === editingCell.gridId)?.cells.find(c => c.cell_id === editingCell.cellId)
    : null;
  const hasContent = currentCell?.content?.trim();
  const isCenterCell = editingCell?.cellId === 5;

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
      <h3 className="text-lg md:text-xl font-bold text-glow-cyan mb-3 md:mb-4 text-center"> 曼陀罗计划表</h3>

      {/* 9个九宫格 */}
      <div className="grid grid-cols-3 gap-1.5 md:gap-4">
        {mandala.grids.map((grid) => (
          <div key={grid.grid_id} className="glass-card p-0.5 md:p-2">
            <div className="grid grid-cols-3 gap-0.5 md:gap-1">
              {grid.cells.map((cell) => {
                const isCompleted = cell.completed;
                const isPriority = cell.priority;
                const isCenterGrid = grid.grid_id === 5;
                const isCenter = cell.cell_id === 5;

                return (
                  <CellTooltip key={cell.cell_id} text={cell.content}>
                    <div
                      onClick={() => {
                        setEditingCell({ gridId: grid.grid_id, cellId: cell.cell_id });
                        setEditContent(cell.content);
                      }}
                      className={`
                        aspect-square rounded cursor-pointer transition-all duration-300 relative flex items-center justify-center p-1
                        ${isCenter
                          ? 'bg-cyber-cyan/20 border-2 border-cyber-cyan shadow-[0_0_10px_rgba(0,243,255,0.3)]'
                          : isPriority
                            ? 'bg-orange-500/20 border-2 border-orange-400 shadow-[0_0_15px_rgba(251,146,60,0.5)]'
                            : isCompleted
                              ? 'bg-cyber-cyan/30 border border-cyber-cyan shadow-[0_0_15px_rgba(0,243,255,0.5)]'
                              : 'hover:bg-cyber-cyan/10 border border-cyber-cyan/20'}
                      `}
                      >
                      {/* 优先标记 */}
                      {isPriority && !isCenter && (
                        <div className="absolute top-0 left-0 text-orange-400 text-[8px] md:text-xs animate-pulse">
                          🔥
                        </div>
                      )}
                      {/* 完成标记 */}
                      {isCompleted && !isCenter && (
                        <div className={`absolute top-0 right-0 text-[8px] md:text-xs animate-pulse ${isPriority ? 'text-orange-300' : 'text-cyber-cyan'}`}>
                          ✨
                        </div>
                      )}

                      {/* 内容显示 */}
                      {cell.content && (
                        <div className={`text-center line-clamp-2 md:line-clamp-3 ${
                          isCenter 
                            ? 'text-[11px] md:text-sm font-bold text-cyber-cyan' 
                            : isCenterGrid
                              ? 'text-[10px] md:text-[14px] font-bold text-white/90'
                              : isPriority
                                ? 'text-[10px] md:text-[13px] font-bold text-orange-300'
                                : isCompleted 
                                  ? 'text-[10px] md:text-[13px] font-bold text-cyber-cyan' 
                                  : 'text-[10px] md:text-[13px] font-bold text-white/70'
                        }`}>
                          {cell.content}
                        </div>
                      )}
                    </div>
                  </CellTooltip>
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
        title={hasContent ? '编辑计划' : '添加计划'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-cyber-cyan/70 mb-2">计划内容</label>
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 glass border border-cyber-cyan/30 rounded focus:border-cyber-cyan focus:outline-none text-white resize-none"
              placeholder="输入你的计划、目标或任务..."
              autoFocus
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            {/* 保存按钮 */}
            <button
              onClick={handleSaveCell}
              className="flex-1 btn-primary py-2"
            >
              {hasContent ? '保存修改' : '添加'}
            </button>
            {/* 删除按钮（仅有内容时显示） */}
            {hasContent && (
              <button
                onClick={handleDeleteCell}
                className="px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors rounded"
              >
                删除
              </button>
            )}
          </div>
          {/* 第二行操作按钮 */}
          <div className="flex flex-wrap gap-2">
            {/* 标记完成/取消完成 */}
            <button
              onClick={() => {
                if (editingCell) {
                  toggleComplete(editingCell.gridId, editingCell.cellId);
                }
              }}
              className="flex-1 px-4 py-2 glass border border-cyber-cyan/30 text-cyber-cyan hover:bg-cyber-cyan/20 transition-colors rounded"
            >
              {currentCell?.completed ? '取消完成' : '标记完成'}
            </button>
            {/* 标记优先/取消优先 */}
            {hasContent && (
              <button
                onClick={() => {
                  if (editingCell) {
                    togglePriority(editingCell.gridId, editingCell.cellId);
                  }
                }}
                className={`flex-1 px-4 py-2 border transition-colors rounded ${
                  currentCell?.priority
                    ? 'bg-orange-500/20 border-orange-400/50 text-orange-300 hover:bg-orange-500/30'
                    : 'bg-orange-500/10 border-orange-400/30 text-orange-400 hover:bg-orange-500/20'
                }`}
              >
                {currentCell?.priority ? '取消优先 🔥' : '标记优先 🔥'}
              </button>
            )}
          </div>
          {/* 第三行：跳转计划拆解 */}
          {hasContent && !isCenterCell && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleNavigateToPlans}
                className="flex-1 px-4 py-2 bg-accent-gold/10 border border-accent-gold/30 text-accent-gold hover:bg-accent-gold/20 transition-colors rounded"
              >
                拆解计划 →
              </button>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
