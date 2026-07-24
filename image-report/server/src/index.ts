import express from 'express';
import cors from 'cors';
import path from 'path';
import reportRoutes from './routes/report.routes';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// 静态文件 - 上传的图片
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API 路由
app.use('/api/report', reportRoutes);

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 形象管理报告服务运行在 http://localhost:${PORT}`);
});
