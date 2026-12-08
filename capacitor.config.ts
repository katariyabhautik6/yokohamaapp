import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.crownpvt.enterprisesuite',
  appName: 'Crown Pvt. Ltd.',
  webDir: 'dist',
  server: {
    // Loads the live deployed Vercel app inside the Android APK.
    // Remove or comment out `url` to bundle offline local `dist/` assets instead.
    url: 'https://yokohamaapp.vercel.app',
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#141F2E',
  },
}

export default config
