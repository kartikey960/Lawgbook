import React, { useEffect, useState } from 'react';
import { IonContent, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonRefresher, IonRefresherContent, RefresherEventDetail } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { caseService } from '../services/case.service';
import { format } from 'date-fns';
import PageLayout from '../components/PageLayout';
import './Cases.css';

interface Case {
  id: string;
  partyName: string;
  antiPartyName: string;
  caseNumber?: string;
  courtName: string;
  caseType: string;
  status: string;
  nextHearingDate?: string;
}

const TYPE_CLASS: Record<string, string> = {
  CIVIL: 'badge-CIVIL', CRIMINAL: 'badge-CRIMINAL', FAMILY: 'badge-FAMILY',
  CORPORATE: 'badge-CORPORATE', PROPERTY: 'badge-PROPERTY', LABOUR: 'badge-LABOUR',
  TAX: 'badge-TAX', OTHER: 'badge-OTHER',
};
const STATUS_CLASS: Record<string, string> = {
  ACTIVE: 'status-badge-ACTIVE', PENDING: 'status-badge-PENDING',
  CLOSED: 'status-badge-CLOSED', ARCHIVED: 'status-badge-ARCHIVED',
};

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const PlusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const CourtIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
  </svg>
);

const CalIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Closed', value: 'CLOSED' },
];

const Cases: React.FC = () => {
  const [cases, setCases] = useState<Case[]>([]);
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const history = useHistory();

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      const data = await caseService.getCases();
      setCases(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load cases:', error);
    }
  };

  const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
    await loadCases();
    event.detail.complete();
  };

  const filtered = cases.filter((c) => {
    const matchesSearch =
      !searchText ||
      c.partyName.toLowerCase().includes(searchText.toLowerCase()) ||
      c.antiPartyName.toLowerCase().includes(searchText.toLowerCase()) ||
      (c.caseNumber ?? '').toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <PageLayout>
      <IonHeader className="cases-menu-header">
        <IonToolbar style={{ '--background': '#0f172a', '--color': 'white', '--border-color': 'transparent' } as React.CSSProperties}>
          <IonButtons slot="start">
            <IonMenuButton color="light" />
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="cases-content" fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {/* Header */}
        <div className="cases-header">
          <div className="cases-header-top">
            <div className="cases-header-title">All Cases</div>
            <button className="cases-add-btn" onClick={() => history.push('/add-case')} title="Add case">
              <PlusIcon />
            </button>
          </div>
          <div className="cases-search">
            <span className="cases-search-icon"><SearchIcon /></span>
            <input
              type="text"
              placeholder="Search by party, opponent, or case #"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
        </div>

        {/* Status Filters */}
        <div className="cases-filters">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`cases-filter-btn${filterStatus === f.value ? ' active' : ''}`}
              onClick={() => setFilterStatus(f.value)}
            >
              {f.label}
              {f.value !== 'all' && cases.filter((c) => c.status === f.value).length > 0 && (
                <> ({cases.filter((c) => c.status === f.value).length})</>
              )}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="cases-list">
          <div className="cases-count">{filtered.length} case{filtered.length !== 1 ? 's' : ''}</div>

          {filtered.length === 0 ? (
            <div className="cases-empty">
              <div className="cases-empty-icon">⚖️</div>
              <p className="cases-empty-title">No cases found</p>
              <p className="cases-empty-sub">
                {searchText || filterStatus !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Start by adding your first case'}
              </p>
              {!searchText && filterStatus === 'all' && (
                <button className="cases-empty-btn" onClick={() => history.push('/add-case')}>
                  <PlusIcon /> Add First Case
                </button>
              )}
            </div>
          ) : (
            filtered.map((c) => (
              <div
                key={c.id}
                className={`case-row status-${c.status}`}
                onClick={() => history.push(`/cases/${c.id}`)}
              >
                <div className="case-row-top">
                  <div className="case-row-title">{c.partyName} vs {c.antiPartyName}</div>
                  <div className="case-row-badges">
                    <span className={`case-type-badge ${TYPE_CLASS[c.caseType] ?? 'badge-OTHER'}`}>{c.caseType}</span>
                    <span className={`case-status-badge ${STATUS_CLASS[c.status] ?? 'status-badge-CLOSED'}`}>{c.status}</span>
                  </div>
                </div>
                <div className="case-row-meta">
                  <span className="case-meta-item"><CourtIcon /> {c.courtName}</span>
                  {c.caseNumber && <span className="case-meta-item">#{c.caseNumber}</span>}
                  {c.nextHearingDate && (
                    <span className="case-meta-item">
                      <CalIcon /> {format(new Date(c.nextHearingDate), 'MMM d, yyyy')}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* FAB */}
        <button className="cases-fab" onClick={() => history.push('/add-case')} title="Add case">
          <PlusIcon />
        </button>
      </IonContent>
    </PageLayout>
  );
};

export default Cases;
