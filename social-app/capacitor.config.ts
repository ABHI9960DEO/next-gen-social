import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.acme.socialhub',
  appName: 'SocialHub',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    StatusBar: {
      style: 'Dark',
      backgroundColor: '#0A0A0F'
    }
  }
};

export default config;