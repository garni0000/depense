import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ecotrack.app',
  appName: 'EcoTrack',
  webDir: 'dist',
  server: {
    androidScheme: 'capacitor'
  }
};

export default config;
