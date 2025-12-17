import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Catalog } from './pages/Catalog';
import { Orders } from './pages/Orders';
import { Customers } from './pages/Customers';
import { Marketing } from './pages/Marketing';
import { Content } from './pages/Content';
import { Inventory } from './pages/Inventory';
import { Rma } from './pages/Rma';
import { SettingsPage } from './pages/Settings';
import { Reports } from './pages/Reports';
import { BulkImport } from './pages/BulkImport';
import { Files } from './pages/Files';
import { Login } from './pages/Login';

// Auth Guard
const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem('nexus_auth_token');
  const location = useLocation();
  if (!token) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
};

const PlaceholderModule: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-[50vh] text-center">
    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
       <span className="text-2xl">🚧</span>
    </div>
    <h2 className="text-xl font-bold text-gray-800">{title}</h2>
    <p className="text-gray-500 mt-2 max-w-md">This module is part of the blueprint. The backend services are ready to be connected.</p>
  </div>
);

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Main Routes */}
        <Route path="/" element={<AuthGuard><Layout><Dashboard /></Layout></AuthGuard>} />
        <Route path="/orders" element={<AuthGuard><Layout><Orders /></Layout></AuthGuard>} />
        <Route path="/catalog" element={<AuthGuard><Layout><Catalog /></Layout></AuthGuard>} />
        <Route path="/customers" element={<AuthGuard><Layout><Customers /></Layout></AuthGuard>} />
        <Route path="/files" element={<AuthGuard><Layout><Files /></Layout></AuthGuard>} />
        <Route path="/marketing" element={<AuthGuard><Layout><Marketing /></Layout></AuthGuard>} />
        <Route path="/content" element={<AuthGuard><Layout><Content /></Layout></AuthGuard>} />
        <Route path="/inventory" element={<AuthGuard><Layout><Inventory /></Layout></AuthGuard>} />
        <Route path="/rma" element={<AuthGuard><Layout><Rma /></Layout></AuthGuard>} />
        <Route path="/bulk-import" element={<AuthGuard><Layout><BulkImport /></Layout></AuthGuard>} />
        <Route path="/settings" element={<AuthGuard><Layout><SettingsPage /></Layout></AuthGuard>} />
        <Route path="/audit-logs" element={<AuthGuard><Layout><Reports /></Layout></AuthGuard>} />
        
        {/* Apps placeholder remains for external extensions */}
        <Route path="/apps" element={<AuthGuard><Layout><PlaceholderModule title="Third Party Integrations" /></Layout></AuthGuard>} />
        <Route path="/notifications" element={<AuthGuard><Layout><PlaceholderModule title="Notification Center (See Top Bar)" /></Layout></AuthGuard>} />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;