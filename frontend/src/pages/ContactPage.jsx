// DaSpCoRate/frontend/src/pages/ContactPage.jsx
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { sendContactForm } from '../api/client';
import toast from 'react-hot-toast';

function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendContactForm(formData);
      toast.success('Vielen Dank! Deine Nachricht wurde versendet.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast.error(error.message || 'Senden fehlgeschlagen. Bitte versuche es später erneut.');
    } finally {
      setLoading(false);
    }
  };

  const inputClasses =
    'w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors';

  return (
    <>
      <Helmet>
        <title>Kontakt - DanSCoR</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Kontakt & Feedback
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
            Hast du Fragen, Anregungen oder Feedback zur DanSCoR App? Ich freue mich auf deine Nachricht!
          </p>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="email" className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                E-Mail
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="subject" className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                Betreff
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="message" className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                Nachricht
              </label>
              <textarea
                id="message"
                name="message"
                rows="4"
                value={formData.message}
                onChange={handleChange}
                required
                className={inputClasses}
              ></textarea>
            </div>
            <div className="pt-1">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm disabled:opacity-60 transition-colors"
              >
                {loading ? 'Sende...' : 'Nachricht senden'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default ContactPage;