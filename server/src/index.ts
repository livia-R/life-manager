import express from 'express';
import cors from 'cors';
import { initDatabase } from './config/database.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize database and start server
initDatabase().then(() => {
  // Mount all API routes
  app.use('/api', routes);

  // Error handler
  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`🚀 Life Manager Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

export default app;
