import { useState, useRef, useCallback, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/', label: '仪表盘' },
  { path: '/plans', label: '计划' },
  { path: '/life-memories', label: '人生常记' },
  { path: '/wishes', label: '许愿池' },
  { path: '/report', label: '年度报告' },
  { path: '/achievements', label: '成就殿堂' },
];

export default function Sidebar() {
  const [width, setWidth] = useState(220);
  const isResizing = useRef(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isResizing.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing.current) return;
    const newWidth = Math.max(120, Math.min(400, e.clientX));
    setWidth(newWidth);
  }, []);

  const handleMouseUp = useCallback(() => {
    isResizing.current = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, []);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <aside
      ref={sidebarRef}
      className="glass border-r border-cyber-cyan/20 flex flex-col relative"
      style={{ width: `${width}px`, minWidth: '120px', maxWidth: '400px' }}
    >
      <div className="p-5 border-b border-cyber-cyan/20">
        <h1 className="text-lg font-semibold text-glow-cyan mb-1">人生管理器</h1>
        <p className="text-xs text-cyber-cyan/60">升级打怪，掌控人生</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center px-4 py-2.5 rounded-lg transition-all btn-bounce text-sm ${
                isActive
                  ? 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/50 shadow-[0_0_15px_rgba(0,243,255,0.3)]'
                  : 'text-cyber-cyan/70 hover:bg-cyber-cyan/10 hover:text-cyber-cyan'
              }`
            }
          >
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      {/* 拖拽手柄 */}
      <div
        onMouseDown={handleMouseDown}
        className="absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-cyber-cyan/40 transition-colors z-10"
        style={{ transform: 'translateX(50%)' }}
      />
    </aside>
  );
}
