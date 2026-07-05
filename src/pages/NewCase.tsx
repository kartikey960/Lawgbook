import React, { useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonButton,
  IonButtons,
  IonBackButton,
  IonDatetime,
  IonToast,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonIcon,
  IonLoading,
  IonChip,
  IonAlert
} from '@ionic/react';
import { saveOutline, cloudUploadOutline, documentTextOutline, sparklesOutline, checkmarkCircleOutline, alertCircleOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { caseService } from '../services/case.service';
import api from '../services/api';

const NewCase: React.FC = () => {
  const history = useHistory();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionResult, setExtractionResult] = useState<any>(null);
  const [showExtractionAlert, setShowExtractionAlert] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    caseNumber: '',
    caseType: 'CIVIL',
    partyName: '',
    partyFatherName: '',
    partyAddress: '',
    partyMobile: '',
    antiPartyName: '',
    antiPartyAdvocate: '',
    courtName: '',
    nextHearingDate: ''
  });

  const handleSubmit = async () => {
    if (!formData.partyName || !formData.antiPartyName || !formData.courtName || !formData.caseType) {
      setToastMessage('Please fill all required fields');
      setShowToast(true);
      return;
    }

    try {
      const caseData = {
        ...formData,
        nextHearingDate: formData.nextHearingDate || null
      };
      
      await caseService.createCase(caseData);
      setToastMessage('Case created successfully');
      setShowToast(true);
      setTimeout(() => {
        history.push('/cases');
      }, 1500);
    } catch (error) {
      setToastMessage('Failed to create case');
      setShowToast(true);
    }
  };

  const updateForm = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['application/pdf', 'text/plain', 'text/html', 'text/rtf', 'application/rtf'];
    if (!allowedTypes.includes(file.type)) {
      setToastMessage('Please upload a PDF or text file');
      setShowToast(true);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setToastMessage('File size must be less than 10MB');
      setShowToast(true);
      return;
    }

    setSelectedFile(file);
    setToastMessage(`Selected: ${file.name}`);
    setShowToast(true);
  };

  const handleExtractFromFile = async () => {
    if (!selectedFile) {
      setToastMessage('Please select a file first');
      setShowToast(true);
      return;
    }

    setIsExtracting(true);
    const formData = new FormData();
    formData.append('document', selectedFile);

    try {
      const response = await api.post('/extraction/extract-case', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        setExtractionResult(response.data);
        
        // Auto-fill the form with extracted data
        const extractedData = response.data.data;
        setFormData(prevData => ({
          ...prevData,
          caseNumber: extractedData.caseNumber || prevData.caseNumber,
          caseType: extractedData.caseType || prevData.caseType,
          partyName: extractedData.partyName || prevData.partyName,
          partyFatherName: extractedData.partyFatherName || prevData.partyFatherName,
          partyAddress: extractedData.partyAddress || prevData.partyAddress,
          partyMobile: extractedData.partyMobile || prevData.partyMobile,
          antiPartyName: extractedData.antiPartyName || prevData.antiPartyName,
          antiPartyAdvocate: extractedData.antiPartyAdvocate || prevData.antiPartyAdvocate,
          courtName: extractedData.courtName || prevData.courtName,
          nextHearingDate: extractedData.nextHearingDate || prevData.nextHearingDate
        }));

        if (response.data.missingFields && response.data.missingFields.length > 0) {
          setShowExtractionAlert(true);
        } else {
          setToastMessage('All case details extracted successfully!');
          setShowToast(true);
        }
      }
    } catch (error: any) {
      setToastMessage(error.response?.data?.error || 'Failed to extract case details');
      setShowToast(true);
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/cases" />
          </IonButtons>
          <IonTitle>New Case</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleSubmit}>
              <IonIcon icon={saveOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        {/* AI Document Extraction Card */}
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>
              <IonIcon icon={sparklesOutline} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              AI-Powered Case Extraction
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ marginBottom: '16px' }}>
              Upload a case document (PDF or text) to automatically extract case details using AI.
            </p>
            
            <input
              type="file"
              id="case-file-upload"
              style={{ display: 'none' }}
              accept=".pdf,.txt,.rtf,.html"
              onChange={handleFileSelect}
            />
            
            <IonButton
              expand="block"
              fill="outline"
              onClick={() => document.getElementById('case-file-upload')?.click()}
            >
              <IonIcon slot="start" icon={documentTextOutline} />
              {selectedFile ? `Selected: ${selectedFile.name}` : 'Select Document'}
            </IonButton>
            
            {selectedFile && (
              <IonButton
                expand="block"
                style={{ marginTop: '8px' }}
                onClick={handleExtractFromFile}
                disabled={isExtracting}
              >
                <IonIcon slot="start" icon={cloudUploadOutline} />
                Extract Case Details
              </IonButton>
            )}
            
            {extractionResult && (
              <div style={{ marginTop: '16px' }}>
                <IonChip color={extractionResult.confidence >= 80 ? 'success' : extractionResult.confidence >= 50 ? 'warning' : 'danger'}>
                  <IonIcon icon={extractionResult.confidence >= 80 ? checkmarkCircleOutline : alertCircleOutline} />
                  <IonLabel>{extractionResult.confidence}% Confidence</IonLabel>
                </IonChip>
                
                {extractionResult.missingFields && extractionResult.missingFields.length > 0 && (
                  <p style={{ marginTop: '8px', fontSize: '0.9em', color: 'var(--ion-color-warning)' }}>
                    Missing fields: {extractionResult.missingFields.join(', ')}
                  </p>
                )}
              </div>
            )}
          </IonCardContent>
        </IonCard>
        
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Case Information</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <IonItem>
              <IonLabel position="stacked">Case Number (Optional)</IonLabel>
              <IonInput
                value={formData.caseNumber}
                onIonChange={(e) => updateForm('caseNumber', e.detail.value!)}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Case Type *</IonLabel>
              <IonSelect
                value={formData.caseType}
                onIonChange={(e) => updateForm('caseType', e.detail.value)}
              >
                <IonSelectOption value="CIVIL">Civil</IonSelectOption>
                <IonSelectOption value="CRIMINAL">Criminal</IonSelectOption>
                <IonSelectOption value="FAMILY">Family</IonSelectOption>
                <IonSelectOption value="CORPORATE">Corporate</IonSelectOption>
                <IonSelectOption value="PROPERTY">Property</IonSelectOption>
                <IonSelectOption value="LABOUR">Labour</IonSelectOption>
                <IonSelectOption value="TAX">Tax</IonSelectOption>
                <IonSelectOption value="OTHER">Other</IonSelectOption>
              </IonSelect>
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Court Name *</IonLabel>
              <IonInput
                value={formData.courtName}
                onIonChange={(e) => updateForm('courtName', e.detail.value!)}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Next Hearing Date (Optional)</IonLabel>
              <IonDatetime
                value={formData.nextHearingDate}
                onIonChange={(e) => updateForm('nextHearingDate', e.detail.value!)}
              />
            </IonItem>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Party Details</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <IonItem>
              <IonLabel position="stacked">Party Name *</IonLabel>
              <IonInput
                value={formData.partyName}
                onIonChange={(e) => updateForm('partyName', e.detail.value!)}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Father's Name</IonLabel>
              <IonInput
                value={formData.partyFatherName}
                onIonChange={(e) => updateForm('partyFatherName', e.detail.value!)}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Mobile Number</IonLabel>
              <IonInput
                type="tel"
                value={formData.partyMobile}
                onIonChange={(e) => updateForm('partyMobile', e.detail.value!)}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Address</IonLabel>
              <IonTextarea
                value={formData.partyAddress}
                onIonChange={(e) => updateForm('partyAddress', e.detail.value!)}
                rows={3}
              />
            </IonItem>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Anti-Party Details</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <IonItem>
              <IonLabel position="stacked">Anti-Party Name *</IonLabel>
              <IonInput
                value={formData.antiPartyName}
                onIonChange={(e) => updateForm('antiPartyName', e.detail.value!)}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Anti-Party Advocate</IonLabel>
              <IonInput
                value={formData.antiPartyAdvocate}
                onIonChange={(e) => updateForm('antiPartyAdvocate', e.detail.value!)}
              />
            </IonItem>
          </IonCardContent>
        </IonCard>

        <div className="ion-padding">
          <IonButton expand="block" onClick={handleSubmit}>
            <IonIcon slot="start" icon={saveOutline} />
            Create Case
          </IonButton>
        </div>

        <IonLoading
          isOpen={isExtracting}
          message="Extracting case details from document..."
        />
        
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2000}
        />
        
        <IonAlert
          isOpen={showExtractionAlert}
          onDidDismiss={() => setShowExtractionAlert(false)}
          header="Extraction Complete"
          subHeader={`${extractionResult?.confidence}% Confidence`}
          message={`Successfully extracted case details. Please review and fill in the following missing fields: ${extractionResult?.missingFields?.join(', ')}`}
          buttons={[
            {
              text: 'OK',
              handler: () => {
                setShowExtractionAlert(false);
              }
            }
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default NewCase;