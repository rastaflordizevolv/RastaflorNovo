import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'rasflor.app.versao.code.app',
  appName: 'RastaFlor',
  webDir: 'dist',
  server: {
    url: 'https://rastaflor-dize.vercel.app',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      androidScaleType: "CENTER_CROP",
      splashFullScreen: true,
      splashImmersive: true,
      backgroundColor: "#0F3D26"
    }
  }
};

export default config;
