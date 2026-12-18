import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import CreateIncidentPage from './pages/CreateIncidentPage';
import EditIncidentPage from './pages/EditIncidentPage';
import IncidentDetailsPage from './pages/IncidentDetailsPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const openMenu = () => setSidebarOpen(true);
  const closeMenu = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={closeMenu} />

      <div className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage key="dashboard" onMenuClick={openMenu} showSummary />
            }
          />
          <Route
            path="/incidents"
            element={
              <DashboardPage
                key="all-incidents"
                onMenuClick={openMenu}
                showSummary={false}
                pageTitle="All Incidents"
                pageSubtitle="Search, filter, and manage every reported CloudOps incident"
              />
            }
          />
          <Route
            path="/incidents/new"
            element={<CreateIncidentPage onMenuClick={openMenu} />}
          />
          <Route
            path="/incidents/:id"
            element={<IncidentDetailsPage onMenuClick={openMenu} />}
          />
          <Route
            path="/incidents/:id/edit"
            element={<EditIncidentPage onMenuClick={openMenu} />}
          />
          <Route path="*" element={<NotFoundPage onMenuClick={openMenu} />} />
        </Routes>
      </div>
    </div>
  );
}
