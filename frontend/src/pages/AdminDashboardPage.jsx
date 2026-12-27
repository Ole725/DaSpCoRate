import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAdminStats } from '../api/client';
import { toast } from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import { FaUsers, FaChalkboardTeacher, FaCalendarCheck, FaCalendarTimes } from 'react-icons/fa';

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

function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const statsData = await getAdminStats();
        setStats(statsData);
      } catch (error) {
        console.error("Fehler beim Laden der Admin-Dashboard-Daten:", error);
        toast.error("Übersichtsdaten konnten nicht geladen werden.");
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  if (loading || !stats) {
    return (
      <div className="flex justify-center items-center h-64">
        <ClipLoader color={"#4f46e5"} loading={true} size={44} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          Willkommen, {user?.email || 'Admin'}!
        </h1>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-1">
          Globale Übersicht aller Aktivitäten in DanSCoR.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon={<FaUsers />}
          title="Gesamtzahl Paare"
          value={stats.couple_count}
          iconBg="bg-indigo-50 dark:bg-indigo-900/30"
          iconColor="text-indigo-600 dark:text-indigo-400"
          to="/admin/couples"
        />
        <StatCard
          icon={<FaChalkboardTeacher />}
          title="Anzahl Trainer"
          value={stats.trainer_count}
          iconBg="bg-emerald-50 dark:bg-emerald-900/30"
          iconColor="text-emerald-600 dark:text-emerald-400"
          to="/admin/trainers"
        />
        <StatCard
          icon={<FaCalendarCheck />}
          title="Anstehende Trainings"
          value={stats.upcoming_session_count}
          iconBg="bg-amber-50 dark:bg-amber-900/30"
          iconColor="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          icon={<FaCalendarTimes />}
          title="Vergangene Trainings"
          value={stats.past_session_count}
          iconBg="bg-rose-50 dark:bg-rose-900/30"
          iconColor="text-rose-600 dark:text-rose-400"
        />
      </div>
    </div>
  );
}

export default AdminDashboardPage;