// /DaSpCoRate/frontend/src/pages/DashboardOverviewPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCouples, getSessions } from '../api/client';
import { toast } from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import { FaUsers, FaCalendarCheck, FaCalendarTimes, FaArrowRight } from 'react-icons/fa';

const getLocalTodayISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const StatCard = ({ icon, title, value, iconBg, iconColor, to }) => {
  const content = (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`p-3.5 rounded-xl text-2xl ${iconBg} ${iconColor}`}>{icon}</div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{value}</p>
      </div>
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
};

const DashboardOverviewPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    coupleCount: 0,
    upcomingSessionCount: 0,
    pastSessionCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [couplesData, sessionsData] = await Promise.all([
          getCouples(),
          getSessions()
        ]);

        const todayISO = getLocalTodayISO();
        const upcomingSessions = sessionsData.filter(s => s.session_date >= todayISO);
        const pastSessions = sessionsData.filter(s => s.session_date < todayISO);

        setStats({
          coupleCount: couplesData.length,
          upcomingSessionCount: upcomingSessions.length,
          pastSessionCount: pastSessions.length,
        });

      } catch (error) {
        console.error("Fehler beim Laden der Dashboard-Daten:", error);
        toast.error("Übersichtsdaten konnten nicht geladen werden.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <ClipLoader
          color={"#4f46e5"}
          loading={loading}
          size={44}
          aria-label="Loading Spinner"
          data-testid="loader"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          Willkommen zurück, {user ? user.first_name : 'Trainer'}!
        </h1>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-1">
          Hier ist eine Zusammenfassung deiner Aktivitäten in DanSCoR.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <StatCard
          icon={<FaUsers />}
          title="Verwaltete Paare"
          value={stats.coupleCount}
          iconBg="bg-indigo-50 dark:bg-indigo-900/30"
          iconColor="text-indigo-600 dark:text-indigo-400"
          to="/dashboard/couples"
        />
        <StatCard
          icon={<FaCalendarCheck />}
          title="Anstehende Trainings"
          value={stats.upcomingSessionCount}
          iconBg="bg-amber-50 dark:bg-amber-900/30"
          iconColor="text-amber-600 dark:text-amber-400"
          to="/dashboard/sessions"
        />
        <StatCard
          icon={<FaCalendarTimes />}
          title="Vergangene Trainings"
          value={stats.pastSessionCount}
          iconBg="bg-emerald-50 dark:bg-emerald-900/30"
          iconColor="text-emerald-600 dark:text-emerald-400"
          to="/dashboard/sessions"
        />
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Schnellzugriff</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/dashboard/sessions"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg shadow-sm transition-colors"
          >
            <span>Zu den Trainings</span>
            <FaArrowRight size={12} />
          </Link>
          <Link
            to="/dashboard/couples"
            className="inline-flex items-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
          >
            <span>Paare verwalten</span>
            <FaArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverviewPage;