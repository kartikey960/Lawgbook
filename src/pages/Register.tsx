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

const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const history = useHistory();
  const { register, googleLogin } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await register(email, password, name, mobile || undefined);
      history.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
    onError: () => {
      setError('Google sign-in was cancelled or failed.');
    },
  });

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
      setError(err.message || 'Google sign-in failed. Please try email registration.');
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

  const isValid = name.trim() && email.trim() && password && confirmPassword;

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
              <p>Create your account to get started</p>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleRegister}>
              <div className="auth-field">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="mobile">Mobile (Optional)</label>
                <input
                  id="mobile"
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  autoComplete="tel"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>

              <LoadingBtn
                type="submit"
                loading={loading}
                disabled={!isValid}
                className="auth-btn-primary lbtn-full"
              >
                Create Account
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
              Continue with Google
            </LoadingBtn>

            <div className="auth-footer">
              Already have an account?{' '}
              <button type="button" onClick={() => history.push('/login')}>
                Sign in
              </button>
            </div>
          </div>
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Register;
