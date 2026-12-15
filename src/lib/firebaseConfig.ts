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

// Google Cloud Translation API key for the Home lookup box (same learnjp project). Restricted in Google Cloud
// to the Cloud Translation API and to requests from hieungoctran.github.io, so it is safe to ship in the page.
// Empty: the box falls back to the free translation services.
export const translateApiKey = '';
