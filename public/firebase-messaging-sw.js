importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  projectId: 'lawgbook-27ce2',
  messagingSenderId: '250406500703',
  apiKey: 'AIzaSyAH59ZnVGY4yNLxI1qUOyp7tmdh9DI82hU',
  appId: '1:250406500703:web:926c6c0fa04637f4ff9eea',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification || {};
  self.registration.showNotification(title || 'LawgBook', {
    body: body || '',
    icon: '/assets/lawgbook-logo.png',
  });
});
