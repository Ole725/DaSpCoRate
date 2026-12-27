// /DaSpCoRate/frontend/src/components/DashboardLayout.jsx

import React, { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { AiOutlineMenu, AiOutlineClose } from 'react-icons/ai';
import { useTheme } from '../context/ThemeContext';
import { FaSun, FaMoon, FaTachometerAlt, FaUsers, FaCalendarAlt, FaUserCircle, FaSignOutAlt } from 'react-icons/fa';
import Footer from './Footer';

const DashboardLayout = () => {
  const { logout, user } = useAuth();
  const [nav, setNav] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const handleNav = () => setNav(!nav);

  const handleLogout = () => {
    if (nav) setNav(false);
    logout();
    toast.success('Erfolgreich ausgeloggt.');
  };

  const navItems = [
    { id: 1, text: 'Übersicht', to: '/dashboard', icon: <FaTachometerAlt /> },
    { id: 2, text: 'Paare', to: '/dashboard/couples', icon: <FaUsers /> },
    { id: 3, text: 'Trainings', to: '/dashboard/sessions', icon: <FaCalendarAlt /> },
    { id: 4, text: 'Profil', to: '/dashboard/profile', icon: <FaUserCircle /> },
  ];

  if (!user) {
    return <div className="flex items-center justify-center min-h-screen text-gray-600 dark:text-gray-300">Lade Trainer-Profil...</div>;
  }

  const trainerName = `${user.first_name} ${user.last_name}`;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <header className="bg-white/95 dark:bg-gray-800/95 backdrop-blur border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link to="/dashboard" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400">
              <img src="/favicon.svg" alt="" className="w-7 h-7 rounded-lg shadow-sm" />
              <span>DanSCoR</span>
            </Link>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-700/60">
              Trainer
            </span>
            <span className="hidden sm:inline text-sm text-gray-500 dark:text-gray-400 truncate">
              {trainerName}
            </span>
          </div>

          <nav className="hidden md:flex items-center">
            <ul className="flex items-center space-x-2">
              {navItems.map(item => (
                <li key={item.id}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/dashboard'}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/70'
                      }`
                    }
                  >
                    <span>{item.icon}</span>
                    {item.text}
                  </NavLink>
                </li>
              ))}
              <li className="pl-2 ml-2 border-l border-gray-200 dark:border-gray-700 flex items-center gap-2">
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  aria-label="Farbschema wechseln"
                >
                  {theme === 'light' ? <FaMoon size={18} /> : <FaSun size={18} />}
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-lg text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 hover:bg-rose-100 dark:hover:bg-rose-900/40 border border-rose-200/70 dark:border-rose-800/50 transition-colors"
                >
                  <FaSignOutAlt size={14} />
                  <span>Logout</span>
                </button>
              </li>
            </ul>
          </nav>

          <div className="block md:hidden">
            <button onClick={handleNav} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" aria-label="Menü öffnen">
              {nav ? <AiOutlineClose size={24} /> : <AiOutlineMenu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobiles Dropdown-Menü */}
      <div
        className={`
          fixed top-16 right-4 w-60 mt-1 origin-top-right bg-white dark:bg-gray-800 
          rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50
          transition ease-out duration-150 md:hidden
          ${nav ? 'transform opacity-100 scale-100' : 'transform opacity-0 scale-95 pointer-events-none'}
        `}
      >
        <div className="py-2">
          <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <span className="font-semibold text-sm text-indigo-600 dark:text-indigo-400 truncate">{trainerName}</span>
            <button onClick={toggleTheme} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" aria-label="Farbschema wechseln">
              {theme === 'light' ? <FaMoon size={16} /> : <FaSun size={16} />}
            </button>
          </div>
          <nav className="p-1.5 space-y-0.5">
            {navItems.map(item => (
              <NavLink
                key={item.id}
                to={item.to}
                onClick={handleNav}
                end={item.to === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-indigo-600 text-white' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`
                }
              >
                <span>{item.icon}</span>
                {item.text}
              </NavLink>
            ))}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-1.5 mt-1.5">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30"
              >
                <FaSignOutAlt size={14} />
                Logout
              </button>
            </div>
          </nav>
        </div>
      </div>

      <main className="container mx-auto px-4 py-6 flex-grow">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default DashboardLayout;