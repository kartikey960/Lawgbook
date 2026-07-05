import React, { useEffect, useState, useCallback } from 'react';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonText
} from '@ionic/react';
import {
  statsChartOutline,
  cashOutline,
  briefcaseOutline,
  trendingUpOutline,
  checkmarkCircleOutline,
  timeOutline
} from 'ionicons/icons';
import {
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import './Analytics.css';

const Analytics: React.FC = () => {
  const [period, setPeriod] = useState('monthly');
  const [reportData, setReportData] = useState<any>(null);
  const [caseTypeData, setCaseTypeData] = useState<any[]>([]);
  const [paymentData, setPaymentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const [report, payments] = await Promise.all([
        api.get(`/analytics/${period}`),
        api.get('/analytics/payments')
      ]);
      
      setReportData(report.data);
      setCaseTypeData(report.data);
      setPaymentData(payments.data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B6B'];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <PageLayout>
        <IonHeader>
          <IonToolbar className="analytics-toolbar">
            <IonButtons slot="start">
              <IonMenuButton color="light" />
            </IonButtons>
            <IonTitle>Analytics</IonTitle>
          </IonToolbar>
          <IonToolbar className="analytics-seg-toolbar">
            <IonSegment value={period} onIonChange={(e) => setPeriod(e.detail.value as string)}>
              <IonSegmentButton value="weekly">
                <IonLabel color="light">Weekly</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="monthly">
                <IonLabel color="light">Monthly</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="yearly">
                <IonLabel color="light">Yearly</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </IonToolbar>
        </IonHeader>
        <IonContent fullscreen style={{ '--background': '#f1f5f9' } as any}>
          {loading ? (
            <div className="analytics-skeleton">
              <div className="analytics-skel-kpis">
                {[0,1,2,3].map(i => <div key={i} className="skeleton analytics-skel-kpi" />)}
              </div>
              <div className="skeleton analytics-skel-chart" />
              <div className="skeleton analytics-skel-chart analytics-skel-chart-sm" />
            </div>
          ) : reportData && (
            <>
              <IonGrid>
                <IonRow>
                  <IonCol size="6">
                    <IonCard>
                      <IonCardContent className="ion-text-center">
                        <IonIcon icon={briefcaseOutline} style={{ fontSize: '32px', color: 'var(--ion-color-primary)' }} />
                        <h2>{reportData.newCases || reportData.totalCases || 0}</h2>
                        <p>{period === 'yearly' ? 'Total Cases' : 'New Cases'}</p>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>
                  <IonCol size="6">
                    <IonCard>
                      <IonCardContent className="ion-text-center">
                        <IonIcon icon={statsChartOutline} style={{ fontSize: '32px', color: 'var(--ion-color-success)' }} />
                        <h2>{reportData.trialsHeld || 0}</h2>
                        <p>Trials Held</p>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>
                </IonRow>
                <IonRow>
                  <IonCol size="6">
                    <IonCard>
                      <IonCardContent className="ion-text-center">
                        <IonIcon icon={cashOutline} style={{ fontSize: '32px', color: 'var(--ion-color-warning)' }} />
                        <h2>{formatCurrency(reportData.totalRevenue || 0)}</h2>
                        <p>Revenue</p>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>
                  <IonCol size="6">
                    <IonCard>
                      <IonCardContent className="ion-text-center">
                        <IonIcon icon={timeOutline} style={{ fontSize: '32px', color: 'var(--ion-color-danger)' }} />
                        <h2>{formatCurrency(reportData.pendingRevenue || 0)}</h2>
                        <p>Pending</p>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>
                </IonRow>
                {period === 'yearly' && (
                  <IonRow>
                    <IonCol size="6">
                      <IonCard>
                        <IonCardContent className="ion-text-center">
                          <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '32px', color: 'var(--ion-color-medium)' }} />
                          <h2>{reportData.closedCases || 0}</h2>
                          <p>Closed Cases</p>
                        </IonCardContent>
                      </IonCard>
                    </IonCol>
                    <IonCol size="6">
                      <IonCard>
                        <IonCardContent className="ion-text-center">
                          <IonIcon icon={trendingUpOutline} style={{ fontSize: '32px', color: 'var(--ion-color-tertiary)' }} />
                          <h2>{reportData.activeCases || 0}</h2>
                          <p>Active Cases</p>
                        </IonCardContent>
                      </IonCard>
                    </IonCol>
                  </IonRow>
                )}
              </IonGrid>

              {caseTypeData && caseTypeData.length > 0 && (
                <IonCard>
                  <IonCardHeader>
                    <IonCardTitle>Case Type Distribution</IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={caseTypeData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={(entry) => `${entry.type}: ${entry.count}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="count"
                        >
                          {caseTypeData.map((_entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </IonCardContent>
                </IonCard>
              )}

              {paymentData && paymentData.monthlyData && (
                <IonCard>
                  <IonCardHeader>
                    <IonCardTitle>Monthly Revenue Trend</IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={paymentData.monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => formatCurrency(value as number)} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="revenue"
                          stroke="#8884d8"
                          strokeWidth={2}
                          dot={{ fill: '#8884d8' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </IonCardContent>
                </IonCard>
              )}

              {paymentData && (
                <IonCard>
                  <IonCardHeader>
                    <IonCardTitle>Payment Summary</IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <IonGrid>
                      <IonRow>
                        <IonCol>
                          <IonText>
                            <h3>Total Billed</h3>
                            <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                              {formatCurrency(paymentData.totalAmount || 0)}
                            </p>
                          </IonText>
                        </IonCol>
                        <IonCol>
                          <IonText>
                            <h3>Collected</h3>
                            <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--ion-color-success)' }}>
                              {formatCurrency(paymentData.totalPaid || 0)}
                            </p>
                          </IonText>
                        </IonCol>
                      </IonRow>
                      <IonRow>
                        <IonCol>
                          <IonText>
                            <h3>Outstanding</h3>
                            <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--ion-color-danger)' }}>
                              {formatCurrency(paymentData.totalPending || 0)}
                            </p>
                          </IonText>
                        </IonCol>
                        <IonCol>
                          <IonText>
                            <h3>Collection Rate</h3>
                            <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                              {(paymentData.collectionRate || 0).toFixed(1)}%
                            </p>
                          </IonText>
                        </IonCol>
                      </IonRow>
                    </IonGrid>
                  </IonCardContent>
                </IonCard>
              )}
            </>
          )}
        </IonContent>
    </PageLayout>
  );
};

export default Analytics;