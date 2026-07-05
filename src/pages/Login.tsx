import React, { useState } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import { useGoogleLogin } from '@react-oauth/google';
import { useHistory } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import { useAuth } from '../contexts/AuthContext';
import LoadingBtn from '../components/LoadingBtn';
import './Auth.css';

const GOOGLE_LOGO = 'https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg';

const Login: React.FC = () => {
  const [emailOrMobile, setEmailOrMobile] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const history = useHistory();
  const { login, googleLogin } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(emailOrMobile, password);
      history.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Web: use @react-oauth/google popup
  const handleWebGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setError('');
      setGoogleLoading(true);
      try {
        await googleLogin(tokenResponse.access_token);
        history.push('/dashboard');
      } catch (err: any) {
        setError(err.response?.data?.error || 'Google sign-in failed.');
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: () => setError('Google sign-in was cancelled or failed.'),
  });

  // Native APK: use Capacitor Google Auth plugin (bypasses WebView restriction)
  const handleNativeGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await GoogleAuth.initialize({
        clientId: '395558999596-o6h39jnlsj1g0v4uueoldo1j2g6jmjee.apps.googleusercontent.com',
        scopes: ['profile', 'email'],
        grantOfflineAccess: true,
      });
      const googleUser = await GoogleAuth.signIn();
      const idToken = googleUser.authentication.idToken;
      const accessToken = googleUser.authentication.accessToken;
      await googleLogin(accessToken || undefined, idToken || undefined);
      history.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed. Please try email login.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const triggerGoogleLogin = () => {
    if (Capacitor.isNativePlatform()) {
      handleNativeGoogleLogin();
    } else {
      handleWebGoogleLogin();
    }
  };

  const isValid = emailOrMobile.trim() && password;

  return (
    <IonPage>
      <IonContent>
        <div className="auth-bg">
          <button className="auth-back" onClick={() => history.push('/')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            Home
          </button>
          <div className="auth-card">
            <div className="auth-logo">
              <img src="/assets/lawgbook-logo.png" alt="LawgBook" className="auth-logo-img" />
              <p>Sign in to manage your cases</p>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleLogin}>
              <div className="auth-field">
                <label htmlFor="emailOrMobile">Email or Mobile</label>
                <input
                  id="emailOrMobile"
                  type="text"
                  placeholder="Enter email or mobile"
                  value={emailOrMobile}
                  onChange={(e) => setEmailOrMobile(e.target.value)}
                  autoComplete="username"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              <LoadingBtn
                type="submit"
                loading={loading}
                disabled={!isValid}
                className="auth-btn-primary lbtn-full"
              >
                Sign In
              </LoadingBtn>
            </form>

            <div className="auth-divider"><span>or continue with</span></div>
            <LoadingBtn
              type="button"
              loading={googleLoading}
              className="auth-btn-google lbtn-full"
              onClick={triggerGoogleLogin}
            >
              {!googleLoading && <img src={GOOGLE_LOGO} alt="Google" />}
              Sign in with Google
            </LoadingBtn>

            <div className="auth-footer">
              Don't have an account?{' '}
              <button type="button" onClick={() => history.push('/register')}>
                Create account
              </button>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;
