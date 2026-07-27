import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import BottomTabs from './BottomTabs';

export default function AppLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-game-gradient">
      {/* 桌面端侧边栏 - 仅在 md 及以上显示 */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 pb-20 md:p-6 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* 手机端底部导航 - 仅在 md 以下显示 */}
      <BottomTabs />
    </div>
  );
}
