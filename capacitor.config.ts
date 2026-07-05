import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lawgbook.app',
  appName: 'LawgBook',
  webDir: 'build',
  plugins: {
    GoogleAuth: {
      scopes: ['profile', 'email'],
      serverClientId: '395558999596-o6h39jnlsj1g0v4uueoldo1j2g6jmjee.apps.googleusercontent.com',
      forceCodeForRefreshToken: true,
    },
  },
};

export default config;
