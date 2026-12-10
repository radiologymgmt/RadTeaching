import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: process.env.CAP_APP_ID || 'org.radteaching.app',
  appName: process.env.CAP_APP_NAME || 'RadTeaching',
  webDir: 'dist-mobile',
  server: {
    androidScheme: 'https',
    hostname: process.env.CAP_SERVER_HOSTNAME || 'radteaching.org',
  },
  android: {
    backgroundColor: '#041434',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#041434',
      androidSplashResourceName: 'splash_brand',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    StatusBar: {
      overlaysWebView: false,
      style: 'DARK',
      backgroundColor: '#041434',
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ['google.com'],
    },
  },
};

export default config;
