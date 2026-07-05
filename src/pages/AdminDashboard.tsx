import React, { useEffect, useState, useCallback } from 'react';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonChip,
  IonIcon,
  IonButton,
  IonButtons,
  IonGrid,
  IonRow,
  IonCol,
  IonRefresher,
  IonRefresherContent,
  RefresherEventDetail,
  IonText,
  IonProgressBar,
  IonSegment,
  IonSegmentButton,
  IonModal,
  IonInput,
  IonAlert,
  IonSpinner,
  IonBadge,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
} from '@ionic/react';
import {
  peopleOutline,
  briefcaseOutline,
  cashOutline,
  logOutOutline,
  addOutline,
  shieldCheckmarkOutline,
  documentTextOutline,
  personAddOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  trashOutline,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import PageLayout from '../components/PageLayout';
import api from '../services/api';

interface SystemStats {
  users: {
    total: number;
    active: number;
    inactive: number;
  };
  cases: {
    total: number;
    active: number;
    closed: number;
    recentlyAdded: number;
    byType: { caseType: string; _count: number }[];
  };
  payments: {
    total: number;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
  };
  trials: {
    total: number;
  };
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  _count: { cases: number };
}

interface AdminCase {
  id: string;
  partyName: string;
  antiPartyName: string;
  caseNumber?: string;
  caseType: string;
  status: string;
  priority: string;
  nextHearingDate?: string;
  courtName?: string;
  user: { name: string; email: string };
  _count: { trials: number; documents: number; payments: number };
}

interface NewUserForm {
  name: string;
  email: string;
  mobile: string;
  password: string;
}

const getRoleColor = (role: string) => {
  const colors: Record<string, string> = {
    ADMIN: 'warning',
    LAWYER: 'primary',
  };
  return colors[role] || 'medium';
};

const getPriorityColor = (priority: string) => {
  const colors: Record<string, string> = {
    HIGH: 'danger',
    MEDIUM: 'warning',
    LOW: 'success',
  };
  return colors[priority] || 'medium';
};

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    ACTIVE: 'success',
    CLOSED: 'medium',
    PENDING: 'warning',
  };
  return colors[status] || 'medium';
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [cases, setCases] = useState<AdminCase[]>([]);
  const [activeSegment, setActiveSegment] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Users tab state
  const [userSearch, setUserSearch] = useState('');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState<NewUserForm>({ name: '', email: '', mobile: '', password: '' });
  const [addUserError, setAddUserError] = useState('');
  const [deactivateTarget, setDeactivateTarget] = useState<AdminUser | null>(null);

  // Cases tab state
  const [caseStatusFilter, setCaseStatusFilter] = useState('');
  const [casePriorityFilter, setCasePriorityFilter] = useState('');

  const history = useHistory();
  const { user, logout } = useAuth();

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  }, []);

  const loadCases = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (caseStatusFilter) params.set('status', caseStatusFilter);
      if (casePriorityFilter) params.set('priority', casePriorityFilter);
      const { data } = await api.get(`/admin/cases?${params.toString()}`);
      setCases(data.cases);
    } catch (err) {
      console.error('Failed to load cases:', err);
    }
  }, [caseStatusFilter, casePriorityFilter]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => {
    if (activeSegment === 'users') loadUsers();
    if (activeSegment === 'cases') loadCases();
  }, [activeSegment, loadUsers, loadCases]);
  useEffect(() => {
    if (activeSegment === 'cases') loadCases();
  }, [caseStatusFilter, casePriorityFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
    await loadStats();
    if (activeSegment === 'users') await loadUsers();
    if (activeSegment === 'cases') await loadCases();
    event.detail.complete();
  };

  const handleAddUser = async () => {
    setAddUserError('');
    if (!newUser.name || !newUser.email || !newUser.password) {
      setAddUserError('Name, email, and password are required.');
      return;
    }
    try {
      await api.post('/admin/users', newUser);
      setShowAddUserModal(false);
      setNewUser({ name: '', email: '', mobile: '', password: '' });
      await loadUsers();
    } catch (err: any) {
      setAddUserError(err.response?.data?.error || 'Failed to create user.');
    }
  };

  const handleDeactivate = async (targetUser: AdminUser) => {
    try {
      await api.delete(`/admin/users/${targetUser.id}`);
      setDeactivateTarget(null);
      await loadUsers();
    } catch (err: any) {
      console.error('Deactivate failed:', err);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <PageLayout>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Admin Dashboard</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={logout}>
              <IonIcon icon={logOutOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
        <IonToolbar>
          <IonSegment value={activeSegment} onIonChange={(e) => setActiveSegment(e.detail.value as string)}>
            <IonSegmentButton value="overview">
              <IonLabel>Overview</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="users">
              <IonLabel>Users</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="cases">
              <IonLabel>All Cases</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {/* ── OVERVIEW TAB ── */}
        {activeSegment === 'overview' && (
          <>
            <IonCard>
              <IonCardContent>
                <IonText>
                  <p style={{ margin: 0 }}>
                    <IonIcon icon={shieldCheckmarkOutline} style={{ marginRight: 6 }} />
                    Welcome, <strong>{user?.name}</strong> &nbsp;
                    <IonChip color="warning" style={{ height: 20, fontSize: 11 }}>ADMIN</IonChip>
                  </p>
                  <p style={{ margin: '4px 0 0', color: 'var(--ion-color-medium)', fontSize: 13 }}>
                    {format(new Date(), 'EEEE, MMMM d, yyyy')}
                  </p>
                </IonText>
              </IonCardContent>
            </IonCard>

            {loading ? (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <IonSpinner />
              </div>
            ) : stats ? (
              <>
                <IonGrid>
                  <IonRow>
                    <IonCol size="6">
                      <IonCard>
                        <IonCardContent>
                          <IonIcon icon={peopleOutline} style={{ fontSize: '1.8rem', color: 'var(--ion-color-warning)' }} />
                          <h2 style={{ margin: '8px 0 2px', fontSize: '1.6rem', fontWeight: 700 }}>{stats.users.total}</h2>
                          <p style={{ margin: 0, fontSize: 13 }}>Total Users</p>
                          <IonProgressBar value={stats.users.total > 0 ? stats.users.active / stats.users.total : 0} color="warning" style={{ marginTop: 8 }} />
                          <small>{stats.users.active} Active · {stats.users.inactive} Inactive</small>
                        </IonCardContent>
                      </IonCard>
                    </IonCol>
                    <IonCol size="6">
                      <IonCard>
                        <IonCardContent>
                          <IonIcon icon={briefcaseOutline} style={{ fontSize: '1.8rem', color: 'var(--ion-color-primary)' }} />
                          <h2 style={{ margin: '8px 0 2px', fontSize: '1.6rem', fontWeight: 700 }}>{stats.cases.total}</h2>
                          <p style={{ margin: 0, fontSize: 13 }}>Total Cases</p>
                          <IonProgressBar value={stats.cases.total > 0 ? stats.cases.active / stats.cases.total : 0} color="primary" style={{ marginTop: 8 }} />
                          <small>{stats.cases.active} Active · {stats.cases.closed} Closed</small>
                        </IonCardContent>
                      </IonCard>
                    </IonCol>
                  </IonRow>
                  <IonRow>
                    <IonCol size="6">
                      <IonCard>
                        <IonCardContent>
                          <IonIcon icon={cashOutline} style={{ fontSize: '1.8rem', color: 'var(--ion-color-success)' }} />
                          <h2 style={{ margin: '8px 0 2px', fontSize: '1.4rem', fontWeight: 700 }}>{formatCurrency(stats.payments.totalAmount)}</h2>
                          <p style={{ margin: 0, fontSize: 13 }}>Total Revenue</p>
                          <IonProgressBar value={stats.payments.totalAmount > 0 ? stats.payments.paidAmount / stats.payments.totalAmount : 0} color="success" style={{ marginTop: 8 }} />
                          <small>{formatCurrency(stats.payments.paidAmount)} Collected</small>
                        </IonCardContent>
                      </IonCard>
                    </IonCol>
                    <IonCol size="6">
                      <IonCard>
                        <IonCardContent>
                          <IonIcon icon={documentTextOutline} style={{ fontSize: '1.8rem', color: 'var(--ion-color-tertiary)' }} />
                          <h2 style={{ margin: '8px 0 2px', fontSize: '1.6rem', fontWeight: 700 }}>{stats.trials.total}</h2>
                          <p style={{ margin: 0, fontSize: 13 }}>Total Hearings</p>
                          <div style={{ marginTop: 8 }}>
                            <small>+{stats.cases.recentlyAdded} cases this week</small>
                          </div>
                        </IonCardContent>
                      </IonCard>
                    </IonCol>
                  </IonRow>
                </IonGrid>

                {stats.cases.byType.length > 0 && (
                  <IonCard>
                    <IonCardHeader>
                      <IonCardTitle style={{ fontSize: '1rem' }}>Cases by Type</IonCardTitle>
                    </IonCardHeader>
                    <IonCardContent>
                      {stats.cases.byType.map((t) => (
                        <div key={t.caseType} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                          <span style={{ fontSize: 14 }}>{t.caseType}</span>
                          <IonBadge color="primary">{t._count}</IonBadge>
                        </div>
                      ))}
                    </IonCardContent>
                  </IonCard>
                )}

                <IonCard>
                  <IonCardContent>
                    <IonButton expand="block" onClick={() => { setActiveSegment('users'); setShowAddUserModal(true); }}>
                      <IonIcon slot="start" icon={personAddOutline} />
                      Add New Lawyer
                    </IonButton>
                  </IonCardContent>
                </IonCard>
              </>
            ) : (
              <IonCard>
                <IonCardContent>
                  <IonText color="danger">Failed to load stats. Pull down to refresh.</IonText>
                </IonCardContent>
              </IonCard>
            )}
          </>
        )}

        {/* ── USERS TAB ── */}
        {activeSegment === 'users' && (
          <>
            <div style={{ padding: '8px 16px', display: 'flex', gap: 8, alignItems: 'center' }}>
              <IonSearchbar
                value={userSearch}
                onIonInput={(e) => setUserSearch(e.detail.value!)}
                placeholder="Search by name or email"
                style={{ flex: 1, padding: 0 }}
              />
              <IonButton onClick={() => setShowAddUserModal(true)}>
                <IonIcon icon={addOutline} />
              </IonButton>
            </div>

            <IonList>
              {filteredUsers.map((u) => (
                <IonItem key={u.id}>
                  <IonLabel>
                    <h2>{u.name}</h2>
                    <p>{u.email}{u.mobile ? ` · ${u.mobile}` : ''}</p>
                    <p style={{ fontSize: 12 }}>{u._count.cases} case{u._count.cases !== 1 ? 's' : ''} · Joined {format(new Date(u.createdAt), 'MMM yyyy')}</p>
                  </IonLabel>
                  <IonChip color={getRoleColor(u.role)} style={{ fontSize: 11 }}>{u.role}</IonChip>
                  <IonIcon
                    icon={u.isActive ? checkmarkCircleOutline : closeCircleOutline}
                    color={u.isActive ? 'success' : 'danger'}
                    style={{ fontSize: '1.4rem', marginLeft: 4 }}
                  />
                  {u.isActive && u.role !== 'ADMIN' && (
                    <IonButton fill="clear" color="danger" onClick={() => setDeactivateTarget(u)}>
                      <IonIcon icon={trashOutline} />
                    </IonButton>
                  )}
                </IonItem>
              ))}
              {filteredUsers.length === 0 && (
                <IonItem>
                  <IonLabel color="medium">No users found.</IonLabel>
                </IonItem>
              )}
            </IonList>
          </>
        )}

        {/* ── CASES TAB ── */}
        {activeSegment === 'cases' && (
          <>
            <div style={{ padding: '8px 16px', display: 'flex', gap: 8 }}>
              <IonSelect
                placeholder="Status"
                value={caseStatusFilter}
                onIonChange={(e) => setCaseStatusFilter(e.detail.value)}
                style={{ flex: 1, border: '1px solid var(--ion-color-light-shade)', borderRadius: 8, padding: '4px 8px' }}
              >
                <IonSelectOption value="">All Status</IonSelectOption>
                <IonSelectOption value="ACTIVE">Active</IonSelectOption>
                <IonSelectOption value="CLOSED">Closed</IonSelectOption>
                <IonSelectOption value="PENDING">Pending</IonSelectOption>
              </IonSelect>
              <IonSelect
                placeholder="Priority"
                value={casePriorityFilter}
                onIonChange={(e) => setCasePriorityFilter(e.detail.value)}
                style={{ flex: 1, border: '1px solid var(--ion-color-light-shade)', borderRadius: 8, padding: '4px 8px' }}
              >
                <IonSelectOption value="">All Priority</IonSelectOption>
                <IonSelectOption value="HIGH">High</IonSelectOption>
                <IonSelectOption value="MEDIUM">Medium</IonSelectOption>
                <IonSelectOption value="LOW">Low</IonSelectOption>
              </IonSelect>
            </div>

            <IonList>
              {cases.map((c) => (
                <IonItem key={c.id} button onClick={() => history.push(`/cases/${c.id}`)}>
                  <IonLabel>
                    <h2>{c.partyName} vs {c.antiPartyName}</h2>
                    <p>{c.caseType}{c.courtName ? ` · ${c.courtName}` : ''}{c.caseNumber ? ` · #${c.caseNumber}` : ''}</p>
                    <p style={{ fontSize: 12 }}>
                      Lawyer: {c.user.name} · {c._count.trials} hearings
                      {c.nextHearingDate ? ` · Next: ${format(new Date(c.nextHearingDate), 'dd MMM yyyy')}` : ''}
                    </p>
                  </IonLabel>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                    <IonChip color={getStatusColor(c.status)} style={{ fontSize: 11, margin: 0 }}>{c.status}</IonChip>
                    <IonChip color={getPriorityColor(c.priority)} style={{ fontSize: 11, margin: 0 }}>{c.priority}</IonChip>
                  </div>
                </IonItem>
              ))}
              {cases.length === 0 && (
                <IonItem>
                  <IonLabel color="medium">No cases found.</IonLabel>
                </IonItem>
              )}
            </IonList>
          </>
        )}

        {/* ── ADD USER MODAL ── */}
        <IonModal isOpen={showAddUserModal} onDidDismiss={() => { setShowAddUserModal(false); setAddUserError(''); }}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Add New Lawyer</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowAddUserModal(false)}>Cancel</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <IonItem>
              <IonLabel position="stacked">Full Name *</IonLabel>
              <IonInput value={newUser.name} onIonInput={(e) => setNewUser({ ...newUser, name: e.detail.value! })} placeholder="e.g. Rajesh Kumar" />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Email *</IonLabel>
              <IonInput type="email" value={newUser.email} onIonInput={(e) => setNewUser({ ...newUser, email: e.detail.value! })} placeholder="lawyer@example.com" />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Mobile</IonLabel>
              <IonInput type="tel" value={newUser.mobile} onIonInput={(e) => setNewUser({ ...newUser, mobile: e.detail.value! })} placeholder="10-digit number" />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Password *</IonLabel>
              <IonInput type="password" value={newUser.password} onIonInput={(e) => setNewUser({ ...newUser, password: e.detail.value! })} placeholder="Minimum 8 characters" />
            </IonItem>

            {addUserError && (
              <IonText color="danger">
                <p style={{ padding: '8px 16px', margin: 0 }}>{addUserError}</p>
              </IonText>
            )}

            <div style={{ padding: 16 }}>
              <IonButton expand="block" onClick={handleAddUser}>
                <IonIcon slot="start" icon={personAddOutline} />
                Create Lawyer Account
              </IonButton>
            </div>

            <IonText color="medium">
              <p style={{ padding: '0 16px', fontSize: 13 }}>
                The new user will be created as a <strong>LAWYER</strong>. They can log in immediately with the email and password you set. To promote someone to ADMIN, update their role directly in the database.
              </p>
            </IonText>
          </IonContent>
        </IonModal>

        {/* ── DEACTIVATE CONFIRM ── */}
        <IonAlert
          isOpen={!!deactivateTarget}
          header="Deactivate User"
          message={`Are you sure you want to deactivate ${deactivateTarget?.name}? They will no longer be able to log in.`}
          buttons={[
            { text: 'Cancel', role: 'cancel', handler: () => setDeactivateTarget(null) },
            { text: 'Deactivate', role: 'destructive', handler: () => { if (deactivateTarget) handleDeactivate(deactivateTarget); } },
          ]}
          onDidDismiss={() => setDeactivateTarget(null)}
        />
      </IonContent>
    </PageLayout>
  );
};

export default AdminDashboard;
