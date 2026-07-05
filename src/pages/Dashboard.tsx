import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonRefresher,
  IonRefresherContent,
  RefresherEventDetail,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { caseService } from '../services/case.service';
import { format } from 'date-fns';
import PageLayout from '../components/PageLayout';
import './Dashboard.css';

interface Case {
  id: string;
  partyName: string;
  antiPartyName: string;
  courtName: string;
  caseType: string;
  nextHearingDate?: string;
}

const BADGE: Record<string, string> = {
  CIVIL: 'badge-CIVIL', CRIMINAL: 'badge-CRIMINAL', FAMILY: 'badge-FAMILY',
  CORPORATE: 'badge-CORPORATE', PROPERTY: 'badge-PROPERTY', LABOUR: 'badge-LABOUR',
  TAX: 'badge-TAX', OTHER: 'badge-OTHER',
};

/* ── Icons ── */
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const ArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

/* ── Skeleton ── */
const SkeletonLoading: React.FC = () => (
  <div className="dash-loading">
    <div className="skeleton skel-welcome" />
    <div className="skel-kpis">
      {[0,1,2,3].map(i => <div key={i} className="skeleton skel-kpi" />)}
    </div>
    <div className="skeleton skel-section-hdr" style={{ marginBottom: 14 }} />
    {[0,1,2].map(i => <div key={i} className="skeleton skel-row" />)}
    <div className="skeleton skel-section-hdr" style={{ margin: '20px 0 14px' }} />
    {[0,1,2].map(i => <div key={i} className="skeleton skel-row" />)}
  </div>
);

/* ── Case Row ── */
const CaseRow: React.FC<{
  c: Case;
  timeLabel: string;
  timeClass: string;
  onClick: () => void;
}> = ({ c, timeLabel, timeClass, onClick }) => (
  <div className="dash-case-row" onClick={onClick}>
    <div className={`dash-case-time ${timeClass}`}>{timeLabel}</div>
    <div className="dash-case-body">
      <div className="dash-case-parties">{c.partyName} vs {c.antiPartyName}</div>
      <div className="dash-case-court">{c.courtName}</div>
    </div>
    <span className={`dash-case-badge ${BADGE[c.caseType] ?? 'badge-OTHER'}`}>{c.caseType}</span>
    <div className="dash-case-arrow"><ArrowIcon /></div>
  </div>
);

/* ── Dashboard ── */
const Dashboard: React.FC = () => {
  const [todaysCases, setTodaysCases] = useState<Case[]>([]);
  const [upcomingCases, setUpcomingCases] = useState<Case[]>([]);
  const [totalCases, setTotalCases] = useState(0);
  const [loading, setLoading] = useState(true);
  const history = useHistory();
  const { user } = useAuth();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [todaysData, upcomingData, allData] = await Promise.all([
        caseService.getTodaysCases(),
        caseService.getUpcomingCases(),
        caseService.getCases(),
      ]);
      setTodaysCases(todaysData);
      setUpcomingCases(upcomingData);
      setTotalCases(Array.isArray(allData) ? allData.length : (allData.total ?? 0));
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async (e: CustomEvent<RefresherEventDetail>) => {
    await loadData();
    e.detail.complete();
  };

  const firstName = user?.name?.split(' ')[0] ?? 'Counsellor';
  const initial = (user?.name ?? 'L')[0].toUpperCase();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <PageLayout>
      {/* Sticky header — IonMenuButton here is auto-hidden on desktop by IonSplitPane */}
      <IonHeader>
        <IonToolbar className="dash-toolbar">
          <IonButtons slot="start">
            <IonMenuButton color="light" />
          </IonButtons>
          <div className="dash-toolbar-title" slot="start" style={{ marginLeft: 4 }}>LawgBook</div>
          <IonButtons slot="end">
            <button
              className="dash-profile-btn"
              onClick={() => history.push('/profile')}
              aria-label="Profile"
            >
              <div className="dash-avatar">{initial}</div>
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="dash-content" fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {loading ? <SkeletonLoading /> : (
          <>
            {/* Welcome */}
            <div className="dash-welcome">
              <div className="dash-welcome-left">
                <p className="dash-welcome-greeting">
                  {greeting}, <span>{firstName}</span>
                </p>
                <p className="dash-welcome-date">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
              </div>
              <button className="dash-welcome-add" onClick={() => history.push('/add-case')}>
                <PlusIcon /> Add Case
              </button>
            </div>

            {/* KPIs */}
            <div className="dash-kpis">
              <div className="dash-kpi kpi-blue">
                <div className="dash-kpi-value">{todaysCases.length}</div>
                <div className="dash-kpi-label">Today</div>
              </div>
              <div className="dash-kpi kpi-amber">
                <div className="dash-kpi-value">{upcomingCases.length}</div>
                <div className="dash-kpi-label">Upcoming</div>
              </div>
              <div className="dash-kpi kpi-green">
                <div className="dash-kpi-value">{totalCases}</div>
                <div className="dash-kpi-label">Total</div>
              </div>
              <div className="dash-kpi kpi-slate">
                <div className="dash-kpi-value">—</div>
                <div className="dash-kpi-label">Closed</div>
              </div>
            </div>

            {/* Today's Hearings */}
            <div className="dash-section">
              <div className="dash-section-hdr">
                <span className="dash-section-title">Today's Hearings</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="dash-section-count">{todaysCases.length}</span>
                  <button className="dash-section-link" onClick={() => history.push('/cases')}>
                    View all
                  </button>
                </div>
              </div>

              {todaysCases.length === 0 ? (
                <div className="dash-empty">
                  <div className="dash-empty-icon">📋</div>
                  <p className="dash-empty-text">No hearings scheduled for today</p>
                </div>
              ) : (
                todaysCases.map(c => (
                  <CaseRow
                    key={c.id}
                    c={c}
                    timeLabel={c.nextHearingDate ? format(new Date(c.nextHearingDate), 'h:mm a') : '—'}
                    timeClass=""
                    onClick={() => history.push(`/cases/${c.id}`)}
                  />
                ))
              )}
            </div>

            {/* Upcoming */}
            <div className="dash-section">
              <div className="dash-section-hdr">
                <span className="dash-section-title">Upcoming Cases</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="dash-section-count">{upcomingCases.length}</span>
                  {upcomingCases.length > 5 && (
                    <button className="dash-section-link" onClick={() => history.push('/cases')}>
                      View all
                    </button>
                  )}
                </div>
              </div>

              {upcomingCases.length === 0 ? (
                <div className="dash-empty">
                  <div className="dash-empty-icon">🗓️</div>
                  <p className="dash-empty-text">No upcoming cases</p>
                </div>
              ) : (
                upcomingCases.slice(0, 5).map(c => (
                  <CaseRow
                    key={c.id}
                    c={c}
                    timeLabel={c.nextHearingDate ? format(new Date(c.nextHearingDate), 'MMM d') : '—'}
                    timeClass="date-pill"
                    onClick={() => history.push(`/cases/${c.id}`)}
                  />
                ))
              )}
            </div>

            <div className="dash-bottom-space" />
          </>
        )}
      </IonContent>
    </PageLayout>
  );
};

export default Dashboard;
