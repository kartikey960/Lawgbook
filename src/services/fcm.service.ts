import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import api from './api';

const firebaseConfig = {
  projectId: 'lawgbook-27ce2',
  messagingSenderId: '250406500703',
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || '',
  authDomain: 'lawgbook-27ce2.firebaseapp.com',
  storageBucket: 'lawgbook-27ce2.appspot.com',
  appId: process.env.REACT_APP_FIREBASE_APP_ID || '',
};

const VAPID_KEY = 'BP6H5IpH4Lsgf0YU0LaSr0fqboQHX1Nf84L-ztMlgyffwqv564Q-pxNblgp5BxM5sPj3qOQbq3mGnNW6hnJ1Kl4';

const getFirebaseApp = () => {
  if (getApps().length) return getApps()[0];
  return initializeApp(firebaseConfig);
};

export const registerFCMToken = async (): Promise<void> => {
  try {
    if (!('Notification' in window)) return;

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return;

    const app = getFirebaseApp();
    const messaging = getMessaging(app);

    const token = await getToken(messaging, { vapidKey: VAPID_KEY });
    if (!token) return;

    await api.post('/notifications/register-token', { token, platform: 'web' });

    // Handle foreground messages — show a browser notification
    onMessage(messaging, (payload) => {
      const { title, body } = payload.notification || {};
      if (title && Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/assets/lawgbook-logo.png' });
      }
    });
  } catch (err) {
    // Non-fatal — app works fine without push notifications
    console.warn('FCM registration skipped:', err);
  }
};
