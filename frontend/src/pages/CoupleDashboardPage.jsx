// /frontend/src/pages/CoupleDashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyRatingSummary, getMyRatingSessions, getSessions } from '../api/client';
import { toast } from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import { useAuth } from '../context/AuthContext';
import { formatPoints } from '../lib/criteria';
import {
  FaBars,
  FaLock,
  FaHistory,
  FaMoon,
  FaApple,
  FaAndroid,
  FaShareSquare,
  FaEllipsisV,
  FaCalendarCheck,
  FaTrophy,
  FaChartBar,
  FaCalendarAlt,
  FaVideo,
} from 'react-icons/fa';

const getLocalTodayISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const CoupleDashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    attendedSessionsCount: 0,
    totalPoints: 0,
    recentAvgCriterion: null,
    nextSession: null,
    latestVideoSession: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatsData = async () => {
      try {
        const [summary, recentPage, allSessions] = await Promise.all([
          getMyRatingSummary(),
          getMyRatingSessions({ limit: 5, offset: 0 }).catch(() => ({ items: [] })),
          getSessions().catch(() => []),
        ]);

        const recentRatings = (recentPage.items || []).flatMap((item) => item.ratings || []);
        const recentAvgCriterion =
          recentRatings.length > 0
            ? recentRatings.reduce((acc, r) => acc + Number(r.points), 0) / recentRatings.length
            : null;

        const todayISO = getLocalTodayISO();
        const upcoming = (allSessions || [])
          .filter((s) => s.session_date >= todayISO)
          .sort((a, b) => a.session_date.localeCompare(b.session_date));

        const latestWithVideo =
          (recentPage.items || []).find((item) => item.session?.video_url)?.session || null;

        setStats({
          attendedSessionsCount: summary.attended_sessions_count,
          totalPoints: summary.total_points,
          recentAvgCriterion,
          nextSession: upcoming[0] || null,
          latestVideoSession: latestWithVideo,
        });
      } catch (error) {
        console.error("Fehler beim Laden der Dashboard-Daten:", error);
        toast.error("Übersichtsdaten konnten nicht geladen werden.");
      } finally {
        setLoading(false);
      }
    };

    fetchStatsData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <ClipLoader color={"#4f46e5"} loading={loading} size={44} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          Willkommen, {user ? `${user.mrs_first_name} & ${user.mr_first_name}` : 'Paar'}!
        </h1>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-1">
          Hier ist eine Zusammenfassung eurer gemeinsamen Entwicklung.
        </p>
      </div>

      {/* 1. SEKTION: STATISTIKEN im einheitlichen StatCard-Stil */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          to="/couple-dashboard/history"
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 flex items-center gap-4 hover:shadow-md transition-shadow"
        >
          <div className="p-3.5 rounded-xl text-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
            <FaCalendarCheck />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Teilgenommene Trainings</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{stats.attendedSessionsCount}</p>
          </div>
        </Link>

        <Link
          to="/couple-dashboard/history"
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 flex items-center gap-4 hover:shadow-md transition-shadow"
        >
          <div className="p-3.5 rounded-xl text-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
            <FaTrophy />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Gesammelte Punkte</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{formatPoints(stats.totalPoints)}</p>
          </div>
        </Link>

        <Link
          to="/couple-dashboard/history"
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 flex items-center gap-4 hover:shadow-md transition-shadow"
        >
          <div className="p-3.5 rounded-xl text-2xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
            <FaChartBar />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Ø pro Kriterium (aktuell)</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">
              {stats.recentAvgCriterion !== null
                ? `${stats.recentAvgCriterion.toFixed(2).replace('.', ',')} / 3`
                : '—'}
            </p>
          </div>
        </Link>
      </div>

      {/* Nächstes Training & aktuelles Trainingsvideo */}
      {(stats.nextSession || stats.latestVideoSession) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {stats.nextSession && (
            <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 flex items-center gap-4">
              <div className="p-3 rounded-xl text-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                <FaCalendarAlt />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  Nächstes Training
                </p>
                <p className="font-bold text-gray-900 dark:text-white truncate">{stats.nextSession.title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {new Date(stats.nextSession.session_date).toLocaleDateString('de-DE', {
                    weekday: 'long',
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          )}

          {stats.latestVideoSession && (
            <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="p-3 rounded-xl text-xl bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400">
                  <FaVideo />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-400">
                    Letztes Trainingsvideo
                  </p>
                  <p className="font-bold text-gray-900 dark:text-white truncate">{stats.latestVideoSession.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(stats.latestVideoSession.session_date).toLocaleDateString('de-DE')}
                  </p>
                </div>
              </div>
              <a
                href={stats.latestVideoSession.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition-colors"
              >
                Ansehen
              </a>
            </div>
          )}
        </div>
      )}

      {/* 2. SEKTION: BEDIENUNGSANLEITUNG */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 border-l-4 border-l-indigo-600">
        <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">
          Kurzanleitung zur Nutzung
        </h2>
        <ul className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
          <li className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
              <FaBars />
            </div>
            <div>
              <span className="font-semibold text-gray-900 dark:text-white block">Profil & Passwort</span>
              Über das Menü findet ihr unter <strong>„Paar-Profil“</strong> eure Daten und könnt sie jederzeit bearbeiten.
              <span className="block text-rose-600 dark:text-rose-400 font-semibold mt-1">
                <FaLock className="inline mr-1" /> Wichtig: Bitte ändert beim ersten Login unbedingt euer Passwort!
              </span>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
              <FaHistory />
            </div>
            <div>
              <span className="font-semibold text-gray-900 dark:text-white block">Ergebnisse einsehen</span>
              Unter <strong>„Bewertungen“</strong> seht ihr eure Historie in fünf Ansichten: <em>Gesamt, Disziplin (Standard/Latein), Kompakt, Verlauf und Analyse</em>.
            </div>
          </li>
          <li className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
              <FaMoon />
            </div>
            <div>
              <span className="font-semibold text-gray-900 dark:text-white block">Darstellung</span>
              Über das Mond-/Sonnen-Symbol oben rechts könnt ihr jederzeit zwischen hellem und dunklem Modus wechseln.
            </div>
          </li>
        </ul>
      </div>

      {/* 3. SEKTION: INSTALLATION (PWA) */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80">
        <h2 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">
          Als App auf dem Handy speichern
        </h2>
        <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
          Damit ihr DanSCoR nicht immer im Browser suchen müsst, könnt ihr es direkt auf euren Startbildschirm legen.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3 text-gray-900 dark:text-white font-semibold">
              <FaApple className="text-xl" /> iPhone / iPad (Safari)
            </div>
            <ol className="list-decimal list-inside space-y-2.5 text-sm text-gray-600 dark:text-gray-300">
              <li>Öffnet diese Seite im <strong>Safari</strong> Browser.</li>
              <li>
                Tippt unten in der Leiste auf das <strong>Teilen-Symbol</strong>{' '}
                <span className="inline-flex items-center gap-1 bg-white dark:bg-gray-700 px-2 py-0.5 rounded border border-gray-300 dark:border-gray-600">
                  <FaShareSquare className="text-indigo-600 dark:text-indigo-400" />
                </span>
                .
              </li>
              <li>Wählt <strong>„Zum Home-Bildschirm“</strong>.</li>
              <li>Tippt oben rechts auf <strong>„Hinzufügen“</strong>.</li>
            </ol>
          </div>

          <div className="border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3 text-gray-900 dark:text-white font-semibold">
              <FaAndroid className="text-xl text-emerald-600 dark:text-emerald-400" /> Android (Chrome)
            </div>
            <ol className="list-decimal list-inside space-y-2.5 text-sm text-gray-600 dark:text-gray-300">
              <li>Öffnet diese Seite im <strong>Chrome</strong> Browser.</li>
              <li>
                Tippt oben rechts auf das <strong>Menü</strong>{' '}
                <span className="inline-flex items-center gap-1 bg-white dark:bg-gray-700 px-2 py-0.5 rounded border border-gray-300 dark:border-gray-600">
                  <FaEllipsisV className="text-gray-600 dark:text-gray-300" />
                </span>
                .
              </li>
              <li>Wählt <strong>„App installieren“</strong> oder <strong>„Zum Startbildschirm zufügen“</strong>.</li>
              <li>Bestätigt die Installation im folgenden Fenster.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoupleDashboardPage;