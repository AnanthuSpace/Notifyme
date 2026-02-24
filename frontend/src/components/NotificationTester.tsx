import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    requestFCMToken,
    getFirebaseMessaging,
    onMessage,
} from '../firebase';
import { toast } from 'sonner';

export const NotificationTester = () => {
    const [fcmToken, setFcmToken] = useState('');
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [loading, setLoading] = useState(false);

    const [sendStatus, setSendStatus] = useState('');
    const [receiveStatus, setReceiveStatus] = useState('');
    const [tokenStatus, setTokenStatus] = useState('');

    useEffect(() => {
        let unsubscribe: (() => void) | undefined;

        const initListener = async () => {
            const messaging = await getFirebaseMessaging();
            if (!messaging) return;

            unsubscribe = onMessage(messaging, (payload) => {
                const title = payload.notification?.title ?? 'Notification';
                const body = payload.notification?.body ?? '';

                toast.success(title, {
                    description: body,
                    duration: 5000,
                });

                setReceiveStatus(`Foreground notification received: ${title}`);
            });
        };

        initListener();
        return () => unsubscribe?.();
    }, []);

    const handleGetToken = async () => {
        setTokenStatus('');
        setReceiveStatus('');
        setSendStatus('');

        const token = await requestFCMToken();

        if (token) {
            setFcmToken(token);
            setTokenStatus('Token retrieved successfully');
        } else {
            setTokenStatus('Failed to get token. Check browser permissions.');
        }
    };

    const sendNotification = async () => {
        if (!fcmToken || !title || !body) {
            setSendStatus('Fill all fields and get token first.');
            return;
        }

        setLoading(true);
        setSendStatus('');

        try {
            await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/notifications/send`,
                { token: fcmToken, title, body }
            );

            setSendStatus('Notification sent successfully');
        } catch (err) {
            console.error(err);
            setSendStatus('Failed to send notification.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="tester-wrapper">
            <div className="tester-card">
                <h2 className="tester-title">🔔 FCM Notification Tester</h2>

                <button onClick={handleGetToken} className="primary-btn">
                    Get My FCM Token
                </button>

                {tokenStatus && <p className="status-text">{tokenStatus}</p>}

                {fcmToken && (
                    <div className="token-box">
                        <strong>Device Token</strong>
                        <div>{fcmToken}</div>
                    </div>
                )}

                <div style={{ marginTop: 24 }}>
                    <input
                        placeholder="Notification Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="tester-input"
                    />
                    <input
                        placeholder="Notification Body"
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        className="tester-input"
                    />

                    <button
                        onClick={sendNotification}
                        disabled={loading}
                        className="primary-btn"
                    >
                        {loading ? "Sending..." : "Send Notification"}
                    </button>
                </div>

                {sendStatus && <p className="status-text">{sendStatus}</p>}
                {receiveStatus && <p className="status-text">{receiveStatus}</p>}
            </div>
        </div>
    );
};
