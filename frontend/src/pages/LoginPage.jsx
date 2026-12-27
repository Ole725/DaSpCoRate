// /DaSpCoRate/frontend/src/pages/LoginPage.jsx

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaSun, FaMoon, FaEye, FaEyeSlash } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import dancesportCoupleImg from '../assets/dancesport-couple.jpg';

function LoginPage() {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
    } catch {
      setError('E-Mail oder Passwort ist ungültig. Bitte versuche es erneut.');
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <header className="bg-white/95 dark:bg-gray-800/95 backdrop-blur border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <span className="text-xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400">
            DanSCoR
          </span>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Farbschema wechseln"
          >
            {theme === 'light' ? <FaMoon size={18} /> : <FaSun size={18} />}
          </button>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200/80 dark:border-gray-700/80 max-w-4xl w-full flex flex-col md:flex-row overflow-hidden">
          <div className="w-full md:w-1/2 bg-gradient-to-br from-[#3836b5] via-[#2b2d7a] to-[#172038] text-white p-8 md:p-10 flex flex-col justify-center items-center text-center">
            <div className="w-56 h-56 sm:w-64 sm:h-64 mb-5 rounded-2xl overflow-hidden shadow-lg ring-1 ring-white/15">
              <img
                src={dancesportCoupleImg}
                alt="Tanzsport-Paar bereit für die Fläche"
                className="w-full h-full object-cover object-center select-none"
              />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2.5">Willkommen bei DanSCoR</h1>
            <p className="text-indigo-100/90 text-sm leading-relaxed max-w-xs">
              Eure moderne Web-App für strukturierte Trainings-Bewertungen und Leistungsentwicklung im Tanzsport.
            </p>
          </div>
          <div className="w-full md:w-1/2 p-8 md:p-10">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Anmelden</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Melde dich mit deinen Zugangsdaten an.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 dark:text-gray-300 text-sm font-medium mb-1.5" htmlFor="email">
                  E-Mail
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-300 text-sm font-medium mb-1.5" htmlFor="password">
                  Passwort
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 px-3.5 py-2.5 pr-10 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    aria-label="Passwort anzeigen"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-60 transition-colors"
              >
                {loading ? 'Anmelden...' : 'Anmelden'}
              </button>

              <div className="flex justify-center pt-2">
                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 hover:underline transition-colors"
                >
                  Passwort vergessen?
                </Link>
              </div>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default LoginPage;