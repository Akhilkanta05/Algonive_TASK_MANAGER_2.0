import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Zap } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import TaskFlow from './pages/TaskFlow';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Team from './pages/Team';
import Settings from './pages/Settings';
import Sidebar from './components/Sidebar';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <div className={`app-container ${isSidebarOpen ? 'sidebar-open' : ''}`}>
                  <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
                  {isSidebarOpen && <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>}
                  <main className="main-content">
                    <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(true)}>
                      <Zap size={20} fill="currentColor" />
                    </button>
                    <Routes>
                      <Route path="/" element={<TaskFlow />} />
                      <Route path="/tasks" element={<TaskFlow />} />
                      <Route path="/overview" element={<Dashboard />} />
                      <Route path="/team" element={<Team />} />
                      <Route path="/settings" element={<Settings />} />
                    </Routes>
                  </main>
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
