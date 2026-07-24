import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Wishes from './pages/Wishes';
import Plans from './pages/Plans';
import LifeMemories from './pages/LifeMemories';
import Report from './pages/Report';
import Achievements from './pages/Achievements';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/wishes" element={<Wishes />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/life-memories/*" element={<LifeMemories />} />
          <Route path="/report" element={<Report />} />
          <Route path="/achievements" element={<Achievements />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
