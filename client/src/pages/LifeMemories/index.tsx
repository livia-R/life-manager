import { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import DiaryContent from './DiaryContent';
import LittleHappinessContent from './LittleHappinessContent';
import UpupEnergyContent from './UpupEnergyContent';

export default function LifeMemories() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // 根据当前路径确定激活的标签
  const getActiveTab = () => {
    if (location.pathname.includes('/little-happiness')) return 'happiness';
    if (location.pathname.includes('/upup-energy')) return 'upup';
    return 'diary';
  };

  const activeTab = getActiveTab();

  const tabs = [
    { id: 'diary', label: '日记', path: '/life-memories/diary' },
    { id: 'happiness', label: '小确幸', path: '/life-memories/little-happiness' },
    { id: 'upup', label: 'UpUp能量', path: '/life-memories/upup-energy' },
  ];

  const handleTabChange = (path: string) => {
    navigate(path);
  };

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      {/* 顶部标题和标签切换 */}
      <div className="flex flex-col gap-2 md:gap-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl md:text-2xl font-bold text-white">人生常记</h1>
        </div>
        
        {/* 标签页切换 */}
        <div>
          <div className="flex gap-2 md:gap-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.path)}
                className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg transition-all btn-bounce text-xs md:text-sm font-medium border-l-4 ${
                  activeTab === tab.id
                    ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/10'
                    : 'border-transparent text-white/70 hover:text-cyber-cyan hover:bg-cyber-cyan/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 子路由内容区域 */}
      <Routes>
        <Route path="/" element={<DiaryContent />} />
        <Route path="/diary" element={<DiaryContent />} />
        <Route path="/little-happiness" element={<LittleHappinessContent />} />
        <Route path="/upup-energy" element={<UpupEnergyContent />} />
      </Routes>
    </div>
  );
}
