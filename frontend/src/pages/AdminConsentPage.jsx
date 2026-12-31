// /DaSpCoRate/frontend/src/pages/AdminConsentPage.jsx

import React, { useState, useEffect } from 'react';
import { getPendingConsentCouples, sendConsentEmails } from '../api/client';
import { toast } from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';

function AdminConsentPage() {
  const [pendingCouples, setPendingCouples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchPendingCouples = async () => {
    setLoading(true);
    try {
      const data = await getPendingConsentCouples();
      setPendingCouples(data);
    } catch (error) {
      toast.error("Fehler beim Laden der ausstehenden Einwilligungen.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getPendingConsentCouples()
      .then((data) => {
        if (active) setPendingCouples(data);
      })
      .catch((error) => {
        toast.error("Fehler beim Laden der ausstehenden Einwilligungen.");
        console.error(error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSendEmails = async () => {
    setSending(true);
    try {
      const response = await sendConsentEmails();
      toast.success(response.message || "E-Mails wurden erfolgreich versendet.");
      // Nach dem Senden die Liste neu laden, um sie zu leeren
      fetchPendingCouples(); 
    } catch (error) {
      toast.error(error.message || "Fehler beim Versenden der E-Mails.");
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Einwilligungs-Management
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Verwalten Sie die DSGVO-Einwilligungen der Tanzpaare.
          </p>
        </div>
        <button
          onClick={handleSendEmails}
          disabled={sending || pendingCouples.length === 0}
          className="px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
        >
          {sending ? (
            <ClipLoader color={"#fff"} size={18} />
          ) : (
            'E-Mails jetzt senden'
          )}
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Paare mit ausstehender Einwilligung ({pendingCouples.length})
        </h2>
        {loading ? (
          <div className="text-center py-8">
            <ClipLoader color={"#4f46e5"} size={40} />
          </div>
        ) : pendingCouples.length > 0 ? (
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {pendingCouples.map((couple) => (
              <li key={couple.id} className="py-3.5 flex justify-between items-center gap-4">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {couple.mr_first_name} & {couple.mrs_first_name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{couple.email}</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  Ausstehend
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center py-8 text-gray-500 dark:text-gray-400">
            Alle Paare haben ihre Einwilligung gegeben.
          </p>
        )}
      </div>
    </div>
  );
}

export default AdminConsentPage;