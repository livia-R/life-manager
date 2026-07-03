// 用户状态
export interface UserStats {
  id: number;
  level: number;
  xp: number;
  total_xp: number;
  xp_to_next: number;
  tasks_completed: number;
  wishes_fulfilled: number;
  created_at: string;
  updated_at: string;
}

// 任务
export interface Task {
  id: number;
  parent_id: number | null;
  title: string;
  description: string;
  priority: 1 | 2 | 3 | 4; // 1=紧急 2=重要 3=普通 4=低
  deadline: string | null;
  status: 'pending' | 'in_progress' | 'completed';
  xp_reward: number;
  sort_order: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  children?: Task[];
}

// 许愿池
export interface Wish {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'fulfilled';
  fulfilled_by_task_id: number | null;
  fulfilled_at: string | null;
  created_at: string;
  updated_at: string;
}

// 宝箱记录
export interface LootboxRecord {
  id: number;
  task_id: number;
  wish_id: number | null;
  xp_gained: number;
  is_fallback: number;
  created_at: string;
  wish?: Wish;
  task?: Task;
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
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  children?: Plan[];
  tasks?: Task[];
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

// 完成任务响应
export interface CompleteTaskResponse {
  task: Task;
  xp_gained: number;
  leveled_up: boolean;
  new_level?: number;
  lootbox: {
    wish?: Wish;
    xp_gained: number;
    is_fallback: boolean;
  };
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
    }>;
  }>;
  created_at: string;
  updated_at: string;
}
