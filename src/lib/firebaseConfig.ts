// Firebase web config of the "learnjp-1ca0c" project. These values are public by design (they ship in the page);
// access is limited by the Firestore rules, which let each signed-in user read and write only their own document.
export const firebaseConfig = {
  apiKey: 'AIzaSyBuOuLB3Bu_04gC6Hct-dtsSm2mPqnEMDw',
  authDomain: 'learnjp-1ca0c.firebaseapp.com',
  projectId: 'learnjp-1ca0c',
  storageBucket: 'learnjp-1ca0c.firebasestorage.app',
  messagingSenderId: '672887337753',
  appId: '1:672887337753:web:7a4ff7862add0b98e54b88',
};

export const cloudConfigured = !firebaseConfig.apiKey.startsWith('YOUR_') && !firebaseConfig.appId.startsWith('YOUR_');
