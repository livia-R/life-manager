// 用户状态
export interface UserStats {
  id: number;
  level: number;
  xp: number;
  total_xp: number;
  xp_to_next: number;
  tasks_completed: number;
  plans_completed: number;
  wishes_fulfilled: number;
  created_at: string;
  updated_at: string;
}

// 许愿池
export interface Wish {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'fulfilled';
  xp_cost: number;
  fulfilled_at: string | null;
  created_at: string;
  updated_at: string;
}

// 计划
export interface Plan {
  id: number;
  parent_id: number | null;
  title: string;
  description: string;
  type: 'yearly' | 'monthly' | 'daily';
  status: 'active' | 'completed' | 'archived';
  progress: number;
  start_date: string;
  end_date: string;
  sort_order: number;
  mandala_cell_ref?: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  children?: Plan[];
}

// 日记
export interface Diary {
  id: number;
  date: string; // YYYY-MM-DD
  content: string;
  mood: number | null; // 1~5
  highlight: string;
  tasks_completed_count: number;
  xp_earned: number;
  // 情绪拥抱记录
  emotion_embrace?: string; // 发生了什么事情
  emotion_feeling?: string; // 产生了什么样的情绪
  emotion_thoughts?: string; // 我有什么想法
  emotion_physical?: string; // 是否有生理上的反应
  // 小确幸记录
  little_happiness?: string; // 生活中的小惊喜
  // UpUp 能量记录
  upup_energy?: string; // 提升能量的事物和人
  created_at: string;
  updated_at: string;
}

// 年度报告
export interface YearlyReport {
  id: number;
  year: number;
  report_data: {
    keywords?: string[];
    highlights?: string[];
    emotion_analysis?: string;
    message?: string;
  };
  stats_snapshot: {
    total_tasks: number;
    total_xp: number;
    level_start: number;
    level_end: number;
    wishes_fulfilled: number;
    diary_entries: number;
    avg_mood: number;
    monthly_mood: { month: number; avg: number }[];
  };
  mode: 'ai' | 'data_only';
  created_at: string;
  updated_at: string;
}

// 曼陀罗计划表
export interface MandalaPlan {
  id: number;
  grids: Array<{
    grid_id: number; // 1-9，九宫格编号
    cells: Array<{
      cell_id: number; // 1-9，每个九宫格内的格子编号
      content: string; // 用户填写的内容
      completed: boolean; // 是否完成
      priority: boolean; // 是否优先
    }>;
  }>;
  created_at: string;
  updated_at: string;
}

// 手动成就
export interface Achievement {
  id: number;
  title: string;
  description: string;
  category: string;
  achieved_at: string;
  created_at: string;
  updated_at: string;
}

// 关键路径
export interface LifePath {
  id: number;
  title: string;
  description: string;
  mandala_cell_ref: string | null;
  target_date: string | null;
  status: 'active' | 'completed' | 'archived';
  sort_order: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  mandala_content?: string;
  plan_stats?: {
    total: number;
    completed: number;
  };
}
