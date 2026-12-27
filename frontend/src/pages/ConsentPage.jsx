// /DaSpCoRate/frontend/src/pages/ConsentPage.jsx (FINALE, ROBUSTE VERSION)

import React, { useEffect, useState, useRef } from 'react'; // useRef importieren
import { useSearchParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

function ConsentPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();
    
    const [status, setStatus] = useState('loading');
    const [message, setMessage] = useState('Die App überprüft Euren Link...');

    // Verhindert doppelte Ausführung im React StrictMode für denselben Token
    const processedTokenRef = useRef(null);
    const redirectTimerRef = useRef(null);

    useEffect(() => {
        if (!token) {
            setStatus('error');
            setMessage('Kein gültiger Link gefunden. Bitte überprüfe die URL.');
            return;
        }

        if (processedTokenRef.current === token) {
            return;
        }
        processedTokenRef.current = token;

        const confirmConsent = async () => {
            try {
                const verifyRes = await apiClient.get(`/consent/verify/${encodeURIComponent(token)}`);
                setMessage(`Hallo ${verifyRes.data.couple_name}, Eure Einwilligung wird verarbeitet...`);
                
                const confirmRes = await apiClient.post(`/consent/confirm/${encodeURIComponent(token)}`);
                setStatus('success');
                setMessage(confirmRes.data.message);

                redirectTimerRef.current = setTimeout(() => navigate('/login'), 10000);
            } catch (error) {
                setStatus('error');
                setMessage(error.response?.data?.detail || 'Ein Fehler ist aufgetreten. Der Link ist möglicherweise ungültig oder abgelaufen.');
            }
        };

        confirmConsent();

        return () => {
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, [token, navigate]);

    return (
        <div className="py-16 px-4 flex items-center justify-center">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm text-center border border-gray-200 dark:border-gray-700">
                {status === 'loading' && <p className="text-gray-700 dark:text-gray-200">{message}</p>}
                {status === 'success' && <p className="text-emerald-600 dark:text-emerald-400 font-semibold">{message}</p>}
                {status === 'error' && <p className="text-rose-600 dark:text-rose-400 font-semibold">{message}</p>}
                
                {status === 'success' && <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">Ihr werdet in 10 Sekunden zum Login weitergeleitet...</p>}
            </div>
        </div>
    );
}

export default ConsentPage;