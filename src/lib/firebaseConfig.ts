// Firebase web config of the "learnjp-1ca0c" project. These values are public by design (they ship in the page);
// access is limited by the Firestore rules, which let each signed-in user read and write only their own document.
export const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'learnjp-1ca0c.firebaseapp.com',
  projectId: 'learnjp-1ca0c',
  storageBucket: 'learnjp-1ca0c.firebasestorage.app',
  messagingSenderId: '672887337753',
  appId: 'YOUR_APP_ID',
};

export const cloudConfigured = !firebaseConfig.apiKey.startsWith('YOUR_') && !firebaseConfig.appId.startsWith('YOUR_');
