import React from 'react';
import ReactDOM from 'react-dom/client';
import { initDatabase } from './db/database';
import App from './App';
import './index.css';

async function bootstrap() {
  try {
    await initDatabase();
    console.log('✅ Database ready');
  } catch (err) {
    console.error('❌ Database init failed:', err);
  }

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

bootstrap();
