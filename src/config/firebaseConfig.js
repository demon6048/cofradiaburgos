import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDtqqnJiDNdjSPaxKXmq-oABZllDQoJDBg',
  authDomain: 'cuadrillaburgos.firebaseapp.com',
  projectId: 'cuadrillaburgos',
  storageBucket: 'cuadrillaburgos.firebasestorage.app',
  messagingSenderId: '520265970301',
  appId: '1:520265970301:web:5ee0fbe16e60a7a93db714',
};

// Cambia este ID cuando clones el proyecto para otra cuadrilla usando la misma BD
export const PORTAL_ID = 'senor-de-burgos';

export const IS_FIREBASE_READY = Boolean(
  FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId
);

const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
export const db = getFirestore(app);
