// /DaSpCoRate/frontend/src/pages/ForgotPasswordPage.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
// WICHTIG: Hier importieren wir deinen konfigurierten Client!
import apiClient from '../api/client'; 
import { toast } from 'react-hot-toast';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await apiClient.post(`/auth/password-recovery/${encodeURIComponent(email.trim())}`);
      
      setEmailSent(true);
      toast.success('Falls die E-Mail existiert, haben wir einen Link gesendet!');
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.detail || 'Etwas ist schiefgelaufen. Bitte versuche es später erneut.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full space-y-6 bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div>
          <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
            Passwort vergessen?
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
            Gib deine E-Mail-Adresse ein und wir senden dir einen Link zum Zurücksetzen.
          </p>
        </div>

        {!emailSent ? (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email-address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                E-Mail-Adresse
              </label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="name@beispiel.de"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-sm font-semibold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Sende...' : 'Link senden'}
            </button>
          </form>
        ) : (
          <div className="text-center">
            <div className="bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 px-4 py-3 rounded-lg mb-4 text-sm">
              <strong className="font-semibold">E-Mail gesendet! </strong>
              <span className="block sm:inline">Bitte prüfe deinen Posteingang (und Spam-Ordner).</span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              Keine E-Mail erhalten? Warte ein paar Minuten oder versuche es erneut.
            </p>
          </div>
        )}

        <div className="text-center pt-2">
          <Link to="/login" className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 hover:underline">
            Zurück zum Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;