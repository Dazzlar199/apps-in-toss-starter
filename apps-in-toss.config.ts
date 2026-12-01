import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  // Must match the app name registered in the Apps in Toss console.
  appName: 'my-mini-app',
  brand: { primaryColor: '#3182F6' },
  permissions: [],
  webBundleDir: 'dist',
  webView: {},
});
