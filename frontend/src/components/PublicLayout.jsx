import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import Footer from './Footer';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaArrowLeft, FaSun, FaMoon } from 'react-icons/fa';

function PublicLayout() {
  const { isAuthenticated, user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  let backLink = '/login';
  let backText = 'Zum Login';

  if (isAuthenticated && user) {
    backLink =
      user.role === 'admin'
        ? '/admin'
        : user.role === 'trainer'
          ? '/dashboard'
          : '/couple-dashboard';
    backText = 'Zum Dashboard';
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <header className="bg-white/95 dark:bg-gray-800/95 backdrop-blur border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400">
            <img src="/favicon.svg" alt="" className="w-7 h-7 rounded-lg shadow-sm" />
            <span>DanSCoR</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Farbschema wechseln"
            >
              {theme === 'light' ? <FaMoon size={18} /> : <FaSun size={18} />}
            </button>
            <Link
              to={backLink}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2 px-3.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
            >
              <FaArrowLeft size={12} />
              {backText}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default PublicLayout;