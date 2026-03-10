import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { LeadsTable } from './pages/LeadsTable';
import { LeadDetails } from './pages/LeadDetails';
import { LeadCapture } from './pages/LeadCapture';
import { Visits } from './pages/Visits';
import { Settings } from './pages/Settings';
import { leadService } from './services/api';
import { AuthProvider } from './context/AuthContext';

function App() {
  // Initialize agents for testing purposes
  useEffect(() => {
    leadService.setupAgents().catch(console.error);
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="leads" element={<LeadsTable />} />
            <Route path="leads/new" element={<LeadCapture />} />
            <Route path="leads/:id" element={<LeadDetails />} />
            <Route path="visits" element={<Visits />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
