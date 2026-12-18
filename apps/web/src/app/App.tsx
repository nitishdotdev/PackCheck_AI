import React, { useState, useEffect } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate, useLocation } from 'react-router-dom';
import { DashboardScreen } from '../screens/DashboardScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { NewInspectionScreen } from '../screens/NewInspectionScreen';
import { InspectionDetailScreen } from '../screens/InspectionDetailScreen';
import { RegulatoryAdminScreen } from '../screens/RegulatoryAdminScreen';
import { getStoredUser, apiLogout, type User } from '../lib/api';

/* Inline, decorative icons. Each is aria-hidden; the text label carries the meaning. */
function IconGrid() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function IconCamera() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

function IconList() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4 6h.01M4 12h.01M4 18h.01" />
    </svg>
  );
}

function IconRules() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h16v14H4z" />
      <path d="M8 9h8M8 13h8M8 17h5" />
    </svg>
  );
}

function BrandMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  );
}

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: <IconGrid /> },
  { to: '/inspections/new', label: 'New inspection', icon: <IconCamera /> },
  { to: '/history', label: 'Inspections', icon: <IconList /> },
  { to: '/regulatory', label: 'Rules', icon: <IconRules /> },
];

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(getStoredUser());

  useEffect(() => {
    setUser(getStoredUser());
  }, [location.pathname]);

  const handleLogout = async () => {
    await apiLogout();
    setUser(null);
    navigate('/login');
  };

  const isLoginPage = location.pathname === '/login';

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {!isLoginPage && (
        <header className="sidebar">
          <div className="sidebar-brand">
            <div className="brand-icon">
              <BrandMark />
            </div>
            <div>
              <div className="brand-title">PackCheck AI</div>
              <div className="brand-subtitle">Legal Metrology inspection</div>
            </div>
          </div>

          <nav className="nav-links" aria-label="Main">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-user">
            <div className="user-info">
              <span className="user-name">{user?.displayName || 'Officer'}</span>
              <span className="user-role">{user?.role || 'Inspector'}</span>
            </div>
            <button type="button" className="btn-logout" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </header>
      )}

      <main id="main" className="main-content" tabIndex={-1} style={isLoginPage ? { padding: 0, maxWidth: 'none' } : undefined}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginScreen />} />
          <Route path="/dashboard" element={<DashboardScreen />} />
          <Route path="/inspections/new" element={<NewInspectionScreen />} />
          <Route path="/inspections/:id" element={<InspectionDetailScreen />} />
          <Route path="/history" element={<HistoryScreen />} />
          <Route path="/regulatory" element={<RegulatoryAdminScreen />} />
        </Routes>
      </main>
    </div>
  );
}
