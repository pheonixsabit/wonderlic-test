// Cloud connection configuration for the full 30-pack (1,500-question) bank.
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCwWPnwzjb_kiPvzBv6pFc7XQyyisGNZRo",
  authDomain: "wonderlic-test-sabit-c64a5.firebaseapp.com",
  projectId: "wonderlic-test-sabit-c64a5",
  storageBucket: "wonderlic-test-sabit-c64a5.firebasestorage.app",
  messagingSenderId: "950993404100",
  appId: "1:950993404100:web:76fc001198ce29a02c8991",
};

export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.projectId &&
    FIREBASE_CONFIG.appId
  );
}
