import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonTitle,
} from '@ionic/react';
import { useAuth } from '../contexts/AuthContext';
import { useLogoutConfirm } from '../hooks/useLogoutConfirm';
import { caseService } from '../services/case.service';
import PageLayout from '../components/PageLayout';
import './Profile.css';

const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);
const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
  </svg>
);
const BuildingIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
  </svg>
);
const BadgeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/>
  </svg>
);
const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

const Profile: React.FC = () => {
  const { user } = useAuth();
  const confirmLogout = useLogoutConfirm();
  const [stats, setStats] = useState({ total: 0, today: 0, upcoming: 0 });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [all, today, upcoming] = await Promise.all([
          caseService.getCases(),
          caseService.getTodaysCases(),
          caseService.getUpcomingCases(),
        ]);
        setStats({
          total: Array.isArray(all) ? all.length : (all as any).total ?? 0,
          today: today.length,
          upcoming: upcoming.length,
        });
      } catch {}
      finally { setStatsLoading(false); }
    };
    load();
  }, []);

  const initials = user?.name
    ? user.name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()
    : 'L';
  const role = user?.role === 'ADMIN' ? 'Administrator' : 'Advocate';

  return (
    <PageLayout>
      <IonHeader>
        <IonToolbar className="prof-toolbar">
          <IonButtons slot="start">
            <IonMenuButton color="light" />
          </IonButtons>
          <IonTitle className="prof-toolbar-title">Profile</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="prof-content" fullscreen>

        {/* Hero */}
        <div className="prof-hero">
          <div className="prof-avatar-wrap">
            <div className="prof-avatar">{initials}</div>
          </div>
          <h1 className="prof-name">{user?.name ?? 'User'}</h1>
          <div className="prof-role-chip">{role}</div>
          {user?.firm?.name && (
            <div className="prof-firm-name">{user.firm.name}</div>
          )}
        </div>

        {/* Stats strip */}
        <div className="prof-stats">
          <div className="prof-stat">
            <div className="prof-stat-val">{statsLoading ? '—' : stats.total}</div>
            <div className="prof-stat-lbl">Total Cases</div>
          </div>
          <div className="prof-stat-divider" />
          <div className="prof-stat">
            <div className="prof-stat-val">{statsLoading ? '—' : stats.today}</div>
            <div className="prof-stat-lbl">Today</div>
          </div>
          <div className="prof-stat-divider" />
          <div className="prof-stat">
            <div className="prof-stat-val">{statsLoading ? '—' : stats.upcoming}</div>
            <div className="prof-stat-lbl">Upcoming</div>
          </div>
        </div>

        {/* Contact info */}
        <div className="prof-section">
          <div className="prof-section-label">Contact Information</div>
          <div className="prof-card">
            {user?.email && (
              <div className="prof-row">
                <div className="prof-row-icon"><MailIcon /></div>
                <div className="prof-row-body">
                  <div className="prof-row-label">Email Address</div>
                  <div className="prof-row-value">{user.email}</div>
                </div>
              </div>
            )}
            {user?.mobile && (
              <div className="prof-row">
                <div className="prof-row-icon"><PhoneIcon /></div>
                <div className="prof-row-body">
                  <div className="prof-row-label">Mobile Number</div>
                  <div className="prof-row-value">{user.mobile}</div>
                </div>
              </div>
            )}
            {!user?.email && !user?.mobile && (
              <div className="prof-row">
                <div className="prof-row-body">
                  <div className="prof-row-value prof-muted">No contact info on file</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Firm */}
        {user?.firm && (
          <div className="prof-section">
            <div className="prof-section-label">Law Firm</div>
            <div className="prof-card">
              <div className="prof-row">
                <div className="prof-row-icon"><BuildingIcon /></div>
                <div className="prof-row-body">
                  <div className="prof-row-label">Firm Name</div>
                  <div className="prof-row-value">{user.firm.name}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Account */}
        <div className="prof-section">
          <div className="prof-section-label">Account Details</div>
          <div className="prof-card">
            <div className="prof-row">
              <div className="prof-row-icon"><BadgeIcon /></div>
              <div className="prof-row-body">
                <div className="prof-row-label">Role</div>
                <div className="prof-row-value">{role}</div>
              </div>
            </div>
            <div className="prof-row prof-row-last">
              <div className="prof-row-icon" style={{ opacity: 0.4 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
              </div>
              <div className="prof-row-body">
                <div className="prof-row-label">Account ID</div>
                <div className="prof-row-value prof-uid">{user?.id ?? '—'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Sign out */}
        <div className="prof-signout-section">
          <button className="prof-signout-btn" onClick={confirmLogout}>
            <LogoutIcon />
            Sign Out
          </button>
        </div>

        <div className="prof-bottom-space" />
      </IonContent>
    </PageLayout>
  );
};

export default Profile;
