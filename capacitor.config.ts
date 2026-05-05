import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ecotrack.app',
  appName: 'EcoTrack',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
