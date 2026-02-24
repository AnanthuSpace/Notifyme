import { initializeApp } from 'firebase/app';
import {
    getMessaging,
    getToken,
    onMessage,
    isSupported,
} from 'firebase/messaging';

import type { Messaging } from 'firebase/messaging';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

const app = initializeApp(firebaseConfig);

// Messaging may not be supported in some browsers
let messaging: Messaging | null = null;

export const getFirebaseMessaging = async (): Promise<Messaging | null> => {
    const supported = await isSupported();
    if (!supported) {
        console.warn('Firebase messaging is not supported in this browser.');
        return null;
    }

    if (!messaging) {
        messaging = getMessaging(app);
    }

    return messaging;
};

export const requestFCMToken = async (): Promise<string | null> => {
    try {
        const messagingInstance = await getFirebaseMessaging();
        if (!messagingInstance) return null;

        const permission = await Notification.requestPermission();

        if (permission !== 'granted') {
            console.warn('Notification permission not granted.');
            return null;
        }

        const token = await getToken(messagingInstance, {
            vapidKey,
        });

        if (!token) {
            console.warn('No FCM registration token received.');
            return null;
        }

        return token;
    } catch (error) {
        console.error('Failed to get FCM token:', error);
        return null;
    }
};

export { onMessage };