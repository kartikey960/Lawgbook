import React from 'react';
import {
  IonMenu,
  IonHeader,
  IonToolbar,
  IonContent,
  IonIcon,
  IonMenuToggle,
} from '@ionic/react';
import {
  homeOutline,
  briefcaseOutline,
  addCircleOutline,
  analyticsOutline,
  logOutOutline,
  personCircleOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLogoutConfirm } from '../hooks/useLogoutConfirm';
import './MainMenu.css';

const MainMenu: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const { user } = useAuth();
  const confirmLogout = useLogoutConfirm();

  const isAdmin = user?.role === 'ADMIN';

  const baseItems = [
    { title: 'Dashboard',    icon: homeOutline,          path: '/dashboard' },
    { title: 'All Cases',    icon: briefcaseOutline,     path: '/cases' },
    { title: 'Add Case',     icon: addCircleOutline,     path: '/add-case' },
    { title: 'Analytics',    icon: analyticsOutline,     path: '/analytics' },
    { title: 'Profile',      icon: personCircleOutline,  path: '/profile' },
  ];

  const adminItems = [
    { title: 'Admin Panel',  icon: shieldCheckmarkOutline, path: '/admin/dashboard' },
  ];

  const menuItems = isAdmin ? [...baseItems, ...adminItems] : baseItems;

  const initials = user?.name
    ? user.name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  return (
    <IonMenu contentId="main-content" type="overlay" className="main-menu">
      <IonHeader className="menu-header ion-no-border">
        <IonToolbar className="menu-toolbar">
          <img src="/assets/lawgbook-logo.png" alt="LawgBook" className="menu-brand-logo" />
        </IonToolbar>
      </IonHeader>

      <IonContent className="menu-content">
        <div className="menu-inner">

          {/* Top: user + nav */}
          <div className="menu-top">
            {user && (
              <>
                <div className="menu-user-section">
                  <div className="menu-avatar">{initials}</div>
                  <div className="menu-user-info">
                    <div className="menu-user-name">{user.name}</div>
                    <div className="menu-user-role">{user.role}</div>
                  </div>
                </div>
                <div className="menu-sep" />
              </>
            )}

            <nav className="menu-nav">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <IonMenuToggle key={item.path} autoHide={false}>
                    <button
                      className={`menu-nav-item${isActive ? ' menu-nav-active' : ''}`}
                      onClick={() => history.push(item.path)}
                    >
                      <IonIcon icon={item.icon} className="menu-nav-icon" />
                      <span className="menu-nav-label">{item.title}</span>
                    </button>
                  </IonMenuToggle>
                );
              })}
            </nav>
          </div>

          {/* Bottom: logout */}
          <div className="menu-bottom">
            <div className="menu-sep" />
            <div className="menu-nav menu-nav-bottom">
              <IonMenuToggle autoHide={false}>
                <button className="menu-nav-item menu-logout-item" onClick={confirmLogout}>
                  <IonIcon icon={logOutOutline} className="menu-nav-icon" />
                  <span className="menu-nav-label">Log Out</span>
                </button>
              </IonMenuToggle>
            </div>
          </div>

        </div>
      </IonContent>
    </IonMenu>
  );
};

export default MainMenu;
