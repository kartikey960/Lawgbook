import React, { useCallback, useEffect, useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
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
  IonBackButton,
  IonSegment,
  IonSegmentButton,
  IonFab,
  IonFabButton,
  IonModal,
  IonInput,
  IonTextarea,
  IonDatetime,
  IonToast,
  IonSelect,
  IonSelectOption,
  IonAlert
} from '@ionic/react';
import {
  personOutline,
  briefcaseOutline,
  calendarOutline,
  documentTextOutline,
  cashOutline,
  addOutline,
  hammerOutline,
  callOutline,
  homeOutline,
  cardOutline,
  receiptOutline,
  peopleOutline,
  searchOutline,
  filterOutline,
  createOutline,
  trashOutline
} from 'ionicons/icons';
import { useParams } from 'react-router-dom';
import { caseService, normalizeDate } from '../services/case.service';
import { format } from 'date-fns';
import api from '../services/api';
import './CaseDetail.css';

const CaseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [caseData, setCaseData] = useState<any>(null);
  const [activeSegment, setActiveSegment] = useState('details');
  const [loading, setLoading] = useState(true);
  const [showTrialModal, setShowTrialModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [trialSearchTerm, setTrialSearchTerm] = useState('');
  const [paymentSearchTerm, setPaymentSearchTerm] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('ALL');
  const [editingTrial, setEditingTrial] = useState<any>(null);
  const [editingPayment, setEditingPayment] = useState<any>(null);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [deleteItem, setDeleteItem] = useState<{type: 'trial' | 'payment', id: string} | null>(null);
  
  const [trialForm, setTrialForm] = useState({
    trialDate: new Date().toISOString(),
    description: '',
    outcome: '',
    nextDate: '',
    judgeName: '',
    courtRoom: '',
    advocatePresent: '',
    orderPassed: ''
  });

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paidAmount: '',
    description: '',
    paymentMode: 'CASH',
    paymentDate: new Date().toISOString(),
    receiptNumber: '',
    installmentOf: ''
  });

  const loadCase = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    try {
      const data = await caseService.getCaseById(id);
      setCaseData(data);
    } catch (error) {
      console.error('Failed to load case:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id && id !== 'new') {
      loadCase();
    } else {
      setLoading(false);
    }
  }, [id, loadCase]);

  const handleAddTrial = async () => {
    try {
      const payload = {
        ...trialForm,
        trialDate: normalizeDate(trialForm.trialDate),
        nextDate: normalizeDate(trialForm.nextDate)
      };

      if (editingTrial) {
        await api.put(`/trials/${editingTrial.id}`, payload);
        setToastMessage('Trial updated successfully');
      } else {
        await api.post('/trials', {
          caseId: id,
          ...payload
        });
        setToastMessage('Trial added successfully');
      }
      setShowTrialModal(false);
      setShowToast(true);
      loadCase();
      setTrialForm({
        trialDate: new Date().toISOString(),
        description: '',
        outcome: '',
        nextDate: '',
        judgeName: '',
        courtRoom: '',
        advocatePresent: '',
        orderPassed: ''
      });
      setEditingTrial(null);
    } catch (error) {
      setToastMessage(editingTrial ? 'Failed to update trial' : 'Failed to add trial');
      setShowToast(true);
    }
  };

  const handleAddPayment = async () => {
    try {
      const paymentPayload = {
        amount: parseFloat(paymentForm.amount),
        paidAmount: parseFloat(paymentForm.paidAmount || '0'),
        description: paymentForm.description,
        paymentMode: paymentForm.paymentMode,
        paymentDate: normalizeDate(paymentForm.paymentDate),
        receiptNumber: paymentForm.receiptNumber,
        installmentOf: paymentForm.installmentOf
      };

      if (editingPayment) {
        await api.put(`/payments/${editingPayment.id}`, paymentPayload);
        setToastMessage('Payment updated successfully');
      } else {
        await api.post('/payments', { caseId: id, ...paymentPayload });
        setToastMessage('Payment added successfully');
      }
      setShowPaymentModal(false);
      setShowToast(true);
      loadCase();
      setPaymentForm({
        amount: '',
        paidAmount: '',
        description: '',
        paymentMode: 'CASH',
        paymentDate: new Date().toISOString(),
        receiptNumber: '',
        installmentOf: ''
      });
      setEditingPayment(null);
    } catch (error) {
      setToastMessage(editingPayment ? 'Failed to update payment' : 'Failed to add payment');
      setShowToast(true);
    }
  };

  const handleEditTrial = (trial: any) => {
    setTrialForm({
      trialDate: trial.trialDate,
      description: trial.description || '',
      outcome: trial.outcome || '',
      nextDate: trial.nextDate || '',
      judgeName: trial.judgeName || '',
      courtRoom: trial.courtRoom || '',
      advocatePresent: trial.advocatePresent || '',
      orderPassed: trial.orderPassed || ''
    });
    setEditingTrial(trial);
    setShowTrialModal(true);
  };

  const handleEditPayment = (payment: any) => {
    setPaymentForm({
      amount: payment.amount.toString(),
      paidAmount: payment.paidAmount.toString(),
      description: payment.description || '',
      paymentMode: payment.paymentMode || 'CASH',
      paymentDate: payment.paymentDate || payment.createdAt,
      receiptNumber: payment.receiptNumber || '',
      installmentOf: payment.installmentOf || ''
    });
    setEditingPayment(payment);
    setShowPaymentModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    
    try {
      if (deleteItem.type === 'trial') {
        await api.delete(`/trials/${deleteItem.id}`);
        setToastMessage('Trial deleted successfully');
      } else {
        await api.delete(`/payments/${deleteItem.id}`);
        setToastMessage('Payment deleted successfully');
      }
      setShowToast(true);
      loadCase();
    } catch (error) {
      setToastMessage(`Failed to delete ${deleteItem.type}`);
      setShowToast(true);
    } finally {
      setDeleteItem(null);
      setShowDeleteAlert(false);
    }
  };

  const confirmDelete = (type: 'trial' | 'payment', id: string) => {
    setDeleteItem({ type, id });
    setShowDeleteAlert(true);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    if (id) {
      formData.append('caseId', id);
    }
    formData.append('title', file.name);

    try {
      await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setToastMessage('Document uploaded successfully');
      setShowToast(true);
      loadCase();
    } catch (error) {
      setToastMessage('Failed to upload document');
      setShowToast(true);
    }
  };

  const calculatePaymentSummary = () => {
    if (!caseData?.payments) return { total: 0, paid: 0, pending: 0 };
    
    const total = caseData.payments.reduce((sum: number, p: any) => sum + p.amount, 0);
    const paid = caseData.payments.reduce((sum: number, p: any) => sum + p.paidAmount, 0);
    const pending = total - paid;
    
    return { total, paid, pending };
  };

  if (loading || !caseData) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonBackButton defaultHref="/cases" />
            </IonButtons>
            <IonTitle>Case Details</IonTitle>
          </IonToolbar>
          <IonToolbar>
            <IonSegment value={activeSegment} onIonChange={(e) => setActiveSegment(e.detail.value as string)}>
              <IonSegmentButton value="details"><IonLabel>Details</IonLabel></IonSegmentButton>
              <IonSegmentButton value="trials"><IonLabel>Trials</IonLabel></IonSegmentButton>
              <IonSegmentButton value="documents"><IonLabel>Documents</IonLabel></IonSegmentButton>
              <IonSegmentButton value="payments"><IonLabel>Payments</IonLabel></IonSegmentButton>
            </IonSegment>
          </IonToolbar>
        </IonHeader>
        <IonContent style={{ '--background': '#f1f5f9' } as any}>
          <div className="cd-skeleton">
            <div className="cd-skel-card">
              <div className="skeleton cd-skel-title" />
              <div className="skeleton cd-skel-subtitle" />
              <div className="skeleton cd-skel-row" />
              <div className="skeleton cd-skel-row" />
              <div className="skeleton cd-skel-row" />
            </div>
            <div className="cd-skel-card">
              <div className="skeleton cd-skel-title" style={{ width: '40%' }} />
              <div className="skeleton cd-skel-row" />
              <div className="skeleton cd-skel-row" />
            </div>
            <div className="cd-skel-card">
              <div className="skeleton cd-skel-title" style={{ width: '45%' }} />
              <div className="skeleton cd-skel-row" />
              <div className="skeleton cd-skel-row" />
            </div>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  const paymentSummary = calculatePaymentSummary();

  const filteredTrials = caseData.trials.filter((trial: any) => {
    if (!trialSearchTerm) return true;
    const searchLower = trialSearchTerm.toLowerCase();
    return (
      trial.description?.toLowerCase().includes(searchLower) ||
      trial.outcome?.toLowerCase().includes(searchLower) ||
      trial.judgeName?.toLowerCase().includes(searchLower) ||
      trial.courtRoom?.toLowerCase().includes(searchLower)
    );
  });

  const filteredPayments = caseData.payments.filter((payment: any) => {
    const matchesSearch = !paymentSearchTerm || 
      payment.description?.toLowerCase().includes(paymentSearchTerm.toLowerCase()) ||
      payment.receiptNumber?.toLowerCase().includes(paymentSearchTerm.toLowerCase());
    
    const matchesStatus = paymentStatusFilter === 'ALL' || payment.status === paymentStatusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/cases" />
          </IonButtons>
          <IonTitle>Case Details</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSegment value={activeSegment} onIonChange={(e) => setActiveSegment(e.detail.value as string)}>
            <IonSegmentButton value="details">
              <IonLabel>Details</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="trials">
              <IonLabel>Trials</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="documents">
              <IonLabel>Documents</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="payments">
              <IonLabel>Payments</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        {activeSegment === 'details' && (
          <>
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>
                  {caseData.partyName} vs {caseData.antiPartyName}
                </IonCardTitle>
                {caseData.caseNumber && <p>Case #: {caseData.caseNumber}</p>}
              </IonCardHeader>
              <IonCardContent>
                <IonList>
                  <IonItem>
                    <IonIcon icon={briefcaseOutline} slot="start" />
                    <IonLabel>
                      <p>Case Type</p>
                      <h2>{caseData.caseType}</h2>
                    </IonLabel>
                  </IonItem>
                  <IonItem>
                    <IonIcon icon={hammerOutline} slot="start" />
                    <IonLabel>
                      <p>Court</p>
                      <h2>{caseData.courtName}</h2>
                    </IonLabel>
                  </IonItem>
                  <IonItem>
                    <IonIcon icon={calendarOutline} slot="start" />
                    <IonLabel>
                      <p>Next Hearing</p>
                      <h2>
                        {caseData.nextHearingDate
                          ? format(new Date(caseData.nextHearingDate), 'MMM d, yyyy h:mm a')
                          : 'Not scheduled'}
                      </h2>
                    </IonLabel>
                  </IonItem>
                </IonList>
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Party Details</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonList>
                  <IonItem>
                    <IonIcon icon={personOutline} slot="start" />
                    <IonLabel>
                      <p>Party Name</p>
                      <h2>{caseData.partyName}</h2>
                    </IonLabel>
                  </IonItem>
                  {caseData.partyFatherName && (
                    <IonItem>
                      <IonLabel>
                        <p>Father's Name</p>
                        <h2>{caseData.partyFatherName}</h2>
                      </IonLabel>
                    </IonItem>
                  )}
                  {caseData.partyMobile && (
                    <IonItem>
                      <IonIcon icon={callOutline} slot="start" />
                      <IonLabel>
                        <p>Mobile</p>
                        <h2>{caseData.partyMobile}</h2>
                      </IonLabel>
                    </IonItem>
                  )}
                  {caseData.partyAddress && (
                    <IonItem>
                      <IonIcon icon={homeOutline} slot="start" />
                      <IonLabel>
                        <p>Address</p>
                        <h2>{caseData.partyAddress}</h2>
                      </IonLabel>
                    </IonItem>
                  )}
                </IonList>
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Anti-Party Details</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonList>
                  <IonItem>
                    <IonIcon icon={personOutline} slot="start" />
                    <IonLabel>
                      <p>Anti-Party Name</p>
                      <h2>{caseData.antiPartyName}</h2>
                    </IonLabel>
                  </IonItem>
                  {caseData.antiPartyAdvocate && (
                    <IonItem>
                      <IonIcon icon={briefcaseOutline} slot="start" />
                      <IonLabel>
                        <p>Advocate</p>
                        <h2>{caseData.antiPartyAdvocate}</h2>
                      </IonLabel>
                    </IonItem>
                  )}
                </IonList>
              </IonCardContent>
            </IonCard>
          </>
        )}

        {activeSegment === 'trials' && (
          <>
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Trial History</IonCardTitle>
                <IonItem lines="none">
                  <IonIcon icon={searchOutline} slot="start" />
                  <IonInput
                    placeholder="Search trials..."
                    value={trialSearchTerm}
                    onIonChange={(e) => setTrialSearchTerm(e.detail.value!)}
                  />
                </IonItem>
              </IonCardHeader>
              <IonCardContent>
                {caseData.trials.length === 0 ? (
                  <p>No trials recorded yet</p>
                ) : filteredTrials.length === 0 ? (
                  <p>No trials found matching your search</p>
                ) : (
                  <IonList>
                    {filteredTrials.map((trial: any, index: number) => (
                      <IonCard key={trial.id}>
                        <IonCardHeader style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <IonCardTitle>
                            Trial #{filteredTrials.length - index} - {format(new Date(trial.trialDate), 'MMM d, yyyy')}
                          </IonCardTitle>
                          <IonButtons style={{ flexShrink: 0 }}>
                            <IonButton fill="clear" size="small" onClick={() => handleEditTrial(trial)}>
                              <IonIcon icon={createOutline} />
                            </IonButton>
                            <IonButton fill="clear" size="small" color="danger" onClick={() => confirmDelete('trial', trial.id)}>
                              <IonIcon icon={trashOutline} />
                            </IonButton>
                          </IonButtons>
                        </IonCardHeader>
                        <IonCardContent>
                          <IonList>
                            <IonItem lines="none">
                              <IonLabel>
                                <p>Description</p>
                                <h3>{trial.description}</h3>
                              </IonLabel>
                            </IonItem>
                            {trial.judgeName && (
                              <IonItem lines="none">
                                <IonIcon icon={hammerOutline} slot="start" />
                                <IonLabel>
                                  <p>Judge</p>
                                  <h3>{trial.judgeName}</h3>
                                </IonLabel>
                              </IonItem>
                            )}
                            {trial.courtRoom && (
                              <IonItem lines="none">
                                <IonLabel>
                                  <p>Court Room</p>
                                  <h3>{trial.courtRoom}</h3>
                                </IonLabel>
                              </IonItem>
                            )}
                            {trial.advocatePresent && (
                              <IonItem lines="none">
                                <IonIcon icon={peopleOutline} slot="start" />
                                <IonLabel>
                                  <p>Advocates Present</p>
                                  <h3>{trial.advocatePresent}</h3>
                                </IonLabel>
                              </IonItem>
                            )}
                            {trial.outcome && (
                              <IonItem lines="none">
                                <IonLabel>
                                  <p>Outcome</p>
                                  <h3>{trial.outcome}</h3>
                                </IonLabel>
                              </IonItem>
                            )}
                            {trial.orderPassed && (
                              <IonItem lines="none">
                                <IonLabel>
                                  <p>Order Passed</p>
                                  <h3>{trial.orderPassed}</h3>
                                </IonLabel>
                              </IonItem>
                            )}
                            {trial.nextDate && (
                              <IonItem lines="none">
                                <IonIcon icon={calendarOutline} slot="start" />
                                <IonLabel>
                                  <p>Next Hearing Date</p>
                                  <h3>{format(new Date(trial.nextDate), 'MMM d, yyyy')}</h3>
                                </IonLabel>
                              </IonItem>
                            )}
                          </IonList>
                        </IonCardContent>
                      </IonCard>
                    ))}
                  </IonList>
                )}
              </IonCardContent>
            </IonCard>
            <IonFab vertical="bottom" horizontal="end" slot="fixed">
              <IonFabButton onClick={() => setShowTrialModal(true)}>
                <IonIcon icon={addOutline} />
              </IonFabButton>
            </IonFab>
          </>
        )}

        {activeSegment === 'documents' && (
          <>
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Case Documents</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                {caseData.documents.length === 0 ? (
                  <p>No documents uploaded yet</p>
                ) : (
                  <IonList>
                    {caseData.documents.map((doc: any) => (
                      <IonItem key={doc.id}>
                        <IonIcon icon={documentTextOutline} slot="start" />
                        <IonLabel>
                          <h2>{doc.title}</h2>
                          <p>{format(new Date(doc.uploadedAt), 'MMM d, yyyy h:mm a')}</p>
                        </IonLabel>
                      </IonItem>
                    ))}
                  </IonList>
                )}
                <input
                  type="file"
                  id="file-upload"
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
                <IonButton
                  expand="block"
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <IonIcon slot="start" icon={documentTextOutline} />
                  Upload Document
                </IonButton>
              </IonCardContent>
            </IonCard>
          </>
        )}

        {activeSegment === 'payments' && (
          <>
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Payment Summary</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonList>
                  <IonItem>
                    <IonLabel>Total Amount</IonLabel>
                    <IonLabel slot="end">₹{paymentSummary.total.toFixed(2)}</IonLabel>
                  </IonItem>
                  <IonItem>
                    <IonLabel>Paid Amount</IonLabel>
                    <IonLabel slot="end" color="success">₹{paymentSummary.paid.toFixed(2)}</IonLabel>
                  </IonItem>
                  <IonItem>
                    <IonLabel>Pending Amount</IonLabel>
                    <IonLabel slot="end" color="danger">₹{paymentSummary.pending.toFixed(2)}</IonLabel>
                  </IonItem>
                </IonList>
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Payment History</IonCardTitle>
                <IonItem lines="none">
                  <IonIcon icon={searchOutline} slot="start" />
                  <IonInput
                    placeholder="Search payments..."
                    value={paymentSearchTerm}
                    onIonChange={(e) => setPaymentSearchTerm(e.detail.value!)}
                  />
                </IonItem>
                <IonItem lines="none">
                  <IonIcon icon={filterOutline} slot="start" />
                  <IonLabel>Status</IonLabel>
                  <IonSelect
                    value={paymentStatusFilter}
                    onIonChange={(e) => setPaymentStatusFilter(e.detail.value)}
                  >
                    <IonSelectOption value="ALL">All</IonSelectOption>
                    <IonSelectOption value="PAID">Paid</IonSelectOption>
                    <IonSelectOption value="PARTIAL">Partial</IonSelectOption>
                    <IonSelectOption value="PENDING">Pending</IonSelectOption>
                  </IonSelect>
                </IonItem>
              </IonCardHeader>
              <IonCardContent>
                {caseData.payments.length === 0 ? (
                  <p>No payments recorded yet</p>
                ) : filteredPayments.length === 0 ? (
                  <p>No payments found matching your criteria</p>
                ) : (
                  <IonList>
                    {filteredPayments.map((payment: any, index: number) => (
                      <IonCard key={payment.id}>
                        <IonCardHeader style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <IonCardTitle>
                            Payment #{index + 1}
                            <IonChip color={payment.status === 'PAID' ? 'success' : payment.status === 'PARTIAL' ? 'warning' : 'danger'} style={{ marginLeft: '10px' }}>
                              {payment.status}
                            </IonChip>
                          </IonCardTitle>
                          <IonButtons style={{ flexShrink: 0 }}>
                            <IonButton fill="clear" size="small" onClick={() => handleEditPayment(payment)}>
                              <IonIcon icon={createOutline} />
                            </IonButton>
                            <IonButton fill="clear" size="small" color="danger" onClick={() => confirmDelete('payment', payment.id)}>
                              <IonIcon icon={trashOutline} />
                            </IonButton>
                          </IonButtons>
                        </IonCardHeader>
                        <IonCardContent>
                          <IonList>
                            <IonItem lines="none">
                              <IonIcon icon={cashOutline} slot="start" />
                              <IonLabel>
                                <p>Total Amount</p>
                                <h3>₹{payment.amount.toFixed(2)}</h3>
                              </IonLabel>
                            </IonItem>
                            <IonItem lines="none">
                              <IonLabel>
                                <p>Paid Amount</p>
                                <h3 style={{ color: 'var(--ion-color-success)' }}>₹{payment.paidAmount.toFixed(2)}</h3>
                              </IonLabel>
                            </IonItem>
                            <IonItem lines="none">
                              <IonLabel>
                                <p>Pending Amount</p>
                                <h3 style={{ color: 'var(--ion-color-danger)' }}>₹{(payment.amount - payment.paidAmount).toFixed(2)}</h3>
                              </IonLabel>
                            </IonItem>
                            {payment.paymentMode && (
                              <IonItem lines="none">
                                <IonIcon icon={cardOutline} slot="start" />
                                <IonLabel>
                                  <p>Payment Mode</p>
                                  <h3>{payment.paymentMode}</h3>
                                </IonLabel>
                              </IonItem>
                            )}
                            {payment.receiptNumber && (
                              <IonItem lines="none">
                                <IonIcon icon={receiptOutline} slot="start" />
                                <IonLabel>
                                  <p>Receipt Number</p>
                                  <h3>{payment.receiptNumber}</h3>
                                </IonLabel>
                              </IonItem>
                            )}
                            {payment.installmentOf && (
                              <IonItem lines="none">
                                <IonLabel>
                                  <p>Installment Of</p>
                                  <h3>{payment.installmentOf}</h3>
                                </IonLabel>
                              </IonItem>
                            )}
                            <IonItem lines="none">
                              <IonLabel>
                                <p>Description</p>
                                <h3>{payment.description}</h3>
                              </IonLabel>
                            </IonItem>
                            <IonItem lines="none">
                              <IonIcon icon={calendarOutline} slot="start" />
                              <IonLabel>
                                <p>Payment Date</p>
                                <h3>{format(new Date(payment.paymentDate || payment.createdAt), 'MMM d, yyyy')}</h3>
                              </IonLabel>
                            </IonItem>
                          </IonList>
                        </IonCardContent>
                      </IonCard>
                    ))}
                  </IonList>
                )}
              </IonCardContent>
            </IonCard>
            <IonFab vertical="bottom" horizontal="end" slot="fixed">
              <IonFabButton onClick={() => setShowPaymentModal(true)}>
                <IonIcon icon={addOutline} />
              </IonFabButton>
            </IonFab>
          </>
        )}

        <IonModal isOpen={showTrialModal} onDidDismiss={() => {
          setShowTrialModal(false);
          setEditingTrial(null);
          setTrialForm({
            trialDate: new Date().toISOString(),
            description: '',
            outcome: '',
            nextDate: '',
            judgeName: '',
            courtRoom: '',
            advocatePresent: '',
            orderPassed: ''
          });
        }}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>{editingTrial ? 'Edit Trial' : 'Add Trial'}</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => {
                  setShowTrialModal(false);
                  setEditingTrial(null);
                }}>Cancel</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <IonItem>
              <IonLabel position="stacked">Trial Date</IonLabel>
              <IonDatetime
                value={trialForm.trialDate}
                onIonChange={(e) => setTrialForm({ ...trialForm, trialDate: e.detail.value as string })}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Judge Name</IonLabel>
              <IonInput
                value={trialForm.judgeName}
                onIonChange={(e) => setTrialForm({ ...trialForm, judgeName: e.detail.value! })}
                placeholder="Enter judge name"
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Court Room</IonLabel>
              <IonInput
                value={trialForm.courtRoom}
                onIonChange={(e) => setTrialForm({ ...trialForm, courtRoom: e.detail.value! })}
                placeholder="Enter court room number"
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Advocates Present</IonLabel>
              <IonTextarea
                value={trialForm.advocatePresent}
                onIonChange={(e) => setTrialForm({ ...trialForm, advocatePresent: e.detail.value! })}
                placeholder="List advocates present"
                rows={2}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Description</IonLabel>
              <IonTextarea
                value={trialForm.description}
                onIonChange={(e) => setTrialForm({ ...trialForm, description: e.detail.value! })}
                placeholder="Trial proceedings description"
                rows={4}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Outcome</IonLabel>
              <IonTextarea
                value={trialForm.outcome}
                onIonChange={(e) => setTrialForm({ ...trialForm, outcome: e.detail.value! })}
                placeholder="Trial outcome"
                rows={3}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Order Passed</IonLabel>
              <IonTextarea
                value={trialForm.orderPassed}
                onIonChange={(e) => setTrialForm({ ...trialForm, orderPassed: e.detail.value! })}
                placeholder="Any orders passed by the court"
                rows={2}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Next Hearing Date (Optional)</IonLabel>
              <IonDatetime
                value={trialForm.nextDate}
                onIonChange={(e) => setTrialForm({ ...trialForm, nextDate: e.detail.value as string })}
              />
            </IonItem>
            <IonButton expand="block" onClick={handleAddTrial}>
              {editingTrial ? 'Update Trial' : 'Add Trial'}
            </IonButton>
          </IonContent>
        </IonModal>

        <IonModal isOpen={showPaymentModal} onDidDismiss={() => {
          setShowPaymentModal(false);
          setEditingPayment(null);
          setPaymentForm({
            amount: '',
            paidAmount: '',
            description: '',
            paymentMode: 'CASH',
            paymentDate: new Date().toISOString(),
            receiptNumber: '',
            installmentOf: ''
          });
        }}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>{editingPayment ? 'Edit Payment' : 'Add Payment'}</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => {
                  setShowPaymentModal(false);
                  setEditingPayment(null);
                }}>Cancel</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <IonItem>
              <IonLabel position="stacked">Total Amount</IonLabel>
              <IonInput
                type="number"
                value={paymentForm.amount}
                onIonChange={(e) => setPaymentForm({ ...paymentForm, amount: e.detail.value! })}
                placeholder="Enter total amount"
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Paid Amount</IonLabel>
              <IonInput
                type="number"
                value={paymentForm.paidAmount}
                onIonChange={(e) => setPaymentForm({ ...paymentForm, paidAmount: e.detail.value! })}
                placeholder="Enter paid amount"
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Payment Mode</IonLabel>
              <IonSelect
                value={paymentForm.paymentMode}
                onIonChange={(e) => setPaymentForm({ ...paymentForm, paymentMode: e.detail.value })}
              >
                <IonSelectOption value="CASH">Cash</IonSelectOption>
                <IonSelectOption value="CHEQUE">Cheque</IonSelectOption>
                <IonSelectOption value="BANK_TRANSFER">Bank Transfer</IonSelectOption>
                <IonSelectOption value="UPI">UPI</IonSelectOption>
                <IonSelectOption value="CARD">Card</IonSelectOption>
              </IonSelect>
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Payment Date</IonLabel>
              <IonDatetime
                value={paymentForm.paymentDate}
                onIonChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.detail.value as string })}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Receipt Number</IonLabel>
              <IonInput
                value={paymentForm.receiptNumber}
                onIonChange={(e) => setPaymentForm({ ...paymentForm, receiptNumber: e.detail.value! })}
                placeholder="Enter receipt number (optional)"
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Installment Of</IonLabel>
              <IonInput
                value={paymentForm.installmentOf}
                onIonChange={(e) => setPaymentForm({ ...paymentForm, installmentOf: e.detail.value! })}
                placeholder="e.g., Advance payment, Final payment (optional)"
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Description</IonLabel>
              <IonTextarea
                value={paymentForm.description}
                onIonChange={(e) => setPaymentForm({ ...paymentForm, description: e.detail.value! })}
                placeholder="Payment description"
                rows={3}
              />
            </IonItem>
            <IonButton expand="block" onClick={handleAddPayment}>
              {editingPayment ? 'Update Payment' : 'Add Payment'}
            </IonButton>
          </IonContent>
        </IonModal>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2000}
        />
        
        <IonAlert
          isOpen={showDeleteAlert}
          onDidDismiss={() => setShowDeleteAlert(false)}
          header="Confirm Delete"
          message={`Are you sure you want to delete this ${deleteItem?.type}? This action cannot be undone.`}
          buttons={[
            {
              text: 'Cancel',
              role: 'cancel',
              handler: () => {
                setDeleteItem(null);
              }
            },
            {
              text: 'Delete',
              role: 'destructive',
              handler: handleDelete
            }
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default CaseDetail;