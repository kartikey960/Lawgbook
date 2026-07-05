import React, { useEffect } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './BottomNavBar.css';

const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const CasesIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
  </svg>
);

const AddIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const StatsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
);

const ProfileIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);

const HIDDEN_ON = ['/login', '/register', '/'];

const BottomNavBar: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const history = useHistory();

  const hidden = HIDDEN_ON.includes(location.pathname) || !isAuthenticated;

  useEffect(() => {
    if (!hidden) {
      document.body.classList.add('has-bottom-nav');
    } else {
      document.body.classList.remove('has-bottom-nav');
    }
    return () => document.body.classList.remove('has-bottom-nav');
  }, [hidden]);

  if (hidden) return null;

  const tabs = [
    { path: '/dashboard', label: 'Home',     Icon: HomeIcon  },
    { path: '/cases',     label: 'Cases',    Icon: CasesIcon },
    { path: '/add-case',  label: 'Add',      Icon: AddIcon,  special: true },
    { path: '/analytics', label: 'Analytics',Icon: StatsIcon },
    { path: '/profile',   label: 'Profile',  Icon: ProfileIcon },
  ];

  const active = location.pathname;

  return (
    <div className="bnav">
      {tabs.map(({ path, label, Icon, special }) => {
        if (special) {
          return (
            <button key={path} className="bnav-item bnav-add-wrap" onClick={() => history.push(path)}>
              <span className="bnav-add-btn"><Icon /></span>
            </button>
          );
        }
        const isActive = active === path || active.startsWith(path + '/');
        return (
          <button
            key={path}
            className={`bnav-item${isActive ? ' bnav-active' : ''}`}
            onClick={() => history.push(path)}
          >
            <span className="bnav-icon"><Icon /></span>
            <span className="bnav-label">{label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default BottomNavBar;
