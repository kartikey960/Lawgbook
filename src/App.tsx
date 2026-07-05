import React, { useState, useCallback } from 'react';
import { Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Capacitor } from '@capacitor/core';
import SplashScreen from './components/SplashScreen';
import BottomNavBar from './components/BottomNavBar';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

import './theme/variables.css';
import './App.css';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Cases from './pages/Cases';
import CaseDetail from './pages/CaseDetail';
import NewCase from './pages/NewCase';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import LandingPage from './pages/LandingPage';
import MobileLanding from './pages/MobileLanding';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import ChatbotWrapper from './components/ChatbotWrapper';

setupIonicReact();

const isNative = Capacitor.isNativePlatform();

const SmartDashboard: React.FC = () => {
  const { user } = useAuth();
  return user?.role === 'ADMIN' ? <AdminDashboard /> : <Dashboard />;
};

const App: React.FC = () => {
  const [splashDone, setSplashDone] = useState(false);
  const handleSplashDone = useCallback(() => setSplashDone(true), []);

  return (
    <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID || ''}>
      {!splashDone && <SplashScreen onDone={handleSplashDone} />}
      <IonApp>
        <AuthProvider>
          <IonReactRouter>
            <IonRouterOutlet>
              {/* Native APK gets mobile onboarding; web gets the full landing page */}
              <Route exact path="/" render={() =>
                isNative ? <MobileLanding /> : <LandingPage />
              } />
              <Route exact path="/login" component={Login} />
              <Route exact path="/register" component={Register} />
              <PrivateRoute exact path="/dashboard" component={SmartDashboard} />
              <AdminRoute exact path="/admin/dashboard" component={AdminDashboard} />
              <PrivateRoute exact path="/add-case" component={NewCase} />
              <PrivateRoute exact path="/cases" component={Cases} />
              <PrivateRoute exact path="/cases/:id" component={CaseDetail} />
              <PrivateRoute exact path="/analytics" component={Analytics} />
              <PrivateRoute exact path="/profile" component={Profile} />
            </IonRouterOutlet>
            <BottomNavBar />
            <ChatbotWrapper />
          </IonReactRouter>
        </AuthProvider>
      </IonApp>
    </GoogleOAuthProvider>
  );
};

export default App;
