// /DaSpCoRate/frontend/src/pages/CoupleHistoryPage.jsx
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { getMyRatingSessions, getMyRoundStyles, saveMyRoundStyle } from '../api/client';
import RatingViewTable from '../components/RatingViewTable';
import { ClipLoader } from 'react-spinners';
import { FaListUl, FaTable, FaChartLine, FaVideo, FaMusic, FaChartPie } from 'react-icons/fa';
import PerformanceChart from '../components/PerformanceChart';
import CriteriaAnalysis from '../components/CriteriaAnalysis';
import {
  ALL_CRITERIA,
  formatPoints,
  filterSessionsByDiscipline,
  countDisciplineRounds,
  buildPerformanceChartData,
} from '../lib/criteria';

const PAGE_SIZE = 10;

const formatDateDE = (dateStr) =>
  dateStr ? new Date(dateStr).toLocaleDateString('de-DE') : 'Unbekanntes Datum';

const buildSessionGroup = ({ session, ratings }) => {
  const rounds = {};
  let totalScore = 0;

  ratings.forEach((rating) => {
    const round = rating.round;
    if (!rounds[round]) {
      rounds[round] = { roundNumber: round, ratings: [], roundTotal: 0 };
    }
    const pts = Number(rating.points);
    rounds[round].ratings.push(rating);
    rounds[round].roundTotal += pts;
    totalScore += pts;
  });

  return {
    sessionInfo: session,
    totalScore,
    rounds,
  };
};

function CoupleHistoryPage() {
  const [sessionItems, setSessionItems] = useState([]);
  const [totalSessions, setTotalSessions] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [roundStyles, setRoundStyles] = useState({});
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'discipline' | 'compact' | 'graph' | 'analysis'
  const [selectedDiscipline, setSelectedDiscipline] = useState('Std'); // 'Std' | 'Lat'
  const [compactDiscipline, setCompactDiscipline] = useState('all'); // 'all' | 'Std' | 'Lat'
  const [graphDiscipline, setGraphDiscipline] = useState('all'); // 'all' | 'Std' | 'Lat'
  const [graphMetric, setGraphMetric] = useState('avgCriterion'); // 'avgCriterion' | 'avgRound' | 'total'
  const [graphCriterion, setGraphCriterion] = useState('all'); // 'all' | criterion.key
  const [showGraphRounds, setShowGraphRounds] = useState(false);
  const [analysisDiscipline, setAnalysisDiscipline] = useState('all'); // 'all' | 'Std' | 'Lat'
  const loadMoreRef = useRef(null);

  useEffect(() => {
    let active = true;
    const fetchInitial = async () => {
      try {
        const [pageData, stylesData] = await Promise.all([
          getMyRatingSessions({ limit: PAGE_SIZE, offset: 0 }),
          getMyRoundStyles().catch(() => []),
        ]);
        if (!active) return;
        setSessionItems(pageData.items);
        setTotalSessions(pageData.total_sessions);
        setHasMore(pageData.has_more);
        const stylesMap = {};
        stylesData.forEach((item) => {
          stylesMap[`${item.session_id}_${item.round}`] = item.dance_style;
        });
        setRoundStyles(stylesMap);
      } catch (err) {
        if (active) toast.error(`Fehler beim Laden deiner Daten: ${err.message}`);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchInitial();
    return () => {
      active = false;
    };
  }, []);

  const loadMoreSessions = useCallback(async ({ loadAll = false } = {}) => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const pageData = await getMyRatingSessions({
        limit: PAGE_SIZE,
        offset: sessionItems.length,
        loadAll,
      });
      if (loadAll) {
        setSessionItems(pageData.items);
      } else {
        setSessionItems((prev) => {
          const existingIds = new Set(prev.map((i) => i.session.id));
          const next = pageData.items.filter((i) => !existingIds.has(i.session.id));
          return [...prev, ...next];
        });
      }
      setTotalSessions(pageData.total_sessions);
      setHasMore(pageData.has_more);
    } catch (err) {
      toast.error(`Weitere Trainings konnten nicht geladen werden: ${err.message}`);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, sessionItems.length]);

  // Automatisches Nachladen beim Runterscrollen in Listen-/Tabellen-Ansichten
  useEffect(() => {
    if (!hasMore || loading || viewMode === 'graph' || viewMode === 'analysis') return;
    const node = loadMoreRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreSessions();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, viewMode, loadMoreSessions]);

  const handleRoundStyleChange = async (sessionId, roundNumber, nextStyle) => {
    const key = `${sessionId}_${roundNumber}`;
    const prevStyle = roundStyles[key] || 'Std';
    if (prevStyle === nextStyle) return;

    setRoundStyles((prev) => ({ ...prev, [key]: nextStyle }));
    try {
      await saveMyRoundStyle(sessionId, roundNumber, nextStyle);
    } catch (err) {
      setRoundStyles((prev) => ({ ...prev, [key]: prevStyle }));
      toast.error(err.message || 'Tanzstil konnte nicht gespeichert werden.');
    }
  };

  const sessionsWithRatings = useMemo(
    () =>
      sessionItems
        .map(buildSessionGroup)
        .sort((a, b) => new Date(b.sessionInfo.session_date) - new Date(a.sessionInfo.session_date)),
    [sessionItems]
  );

  const disciplineCounts = useMemo(
    () => countDisciplineRounds(sessionsWithRatings, roundStyles),
    [sessionsWithRatings, roundStyles]
  );

  const disciplineSessions = useMemo(
    () => filterSessionsByDiscipline(sessionsWithRatings, roundStyles, selectedDiscipline),
    [sessionsWithRatings, roundStyles, selectedDiscipline]
  );

  const compactSessions = useMemo(
    () => filterSessionsByDiscipline(sessionsWithRatings, roundStyles, compactDiscipline),
    [sessionsWithRatings, roundStyles, compactDiscipline]
  );

  const analysisSessions = useMemo(
    () => filterSessionsByDiscipline(sessionsWithRatings, roundStyles, analysisDiscipline),
    [sessionsWithRatings, roundStyles, analysisDiscipline]
  );

  const selectedCriterionLabel = useMemo(() => {
    if (graphCriterion === 'all') return null;
    const found = ALL_CRITERIA.find((c) => c.key === graphCriterion);
    return found ? found.label : graphCriterion;
  }, [graphCriterion]);

  const { chartData, availableRounds } = useMemo(() => {
    const graphSessions = filterSessionsByDiscipline(sessionsWithRatings, roundStyles, graphDiscipline);
    return buildPerformanceChartData(graphSessions, {
      metric: graphMetric,
      criterionKey: graphCriterion,
    });
  }, [sessionsWithRatings, roundStyles, graphDiscipline, graphMetric, graphCriterion]);

  const renderSessionCard = (sessionGroup, accent = 'all') => {
    const isLat = accent === 'Lat';
    const headerAccent = isLat
      ? 'bg-rose-50/80 dark:bg-rose-900/20 border-l-4 border-rose-600 dark:border-rose-400'
      : 'bg-indigo-50/80 dark:bg-indigo-900/20 border-l-4 border-indigo-600 dark:border-indigo-400';
    const scoreColor = isLat
      ? 'text-rose-700 dark:text-rose-300'
      : 'text-indigo-700 dark:text-indigo-300';
    const scoreLabel =
      accent === 'Std'
        ? 'Punkte (Standard)'
        : accent === 'Lat'
          ? 'Punkte (Latein)'
          : 'Gesamtpunkte';

    return (
      <div
        key={sessionGroup.sessionInfo.id}
        className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80"
      >
        <div className={`${headerAccent} p-4 rounded-lg mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4`}>
          <div>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">{sessionGroup.sessionInfo.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Datum: {formatDateDE(sessionGroup.sessionInfo.session_date)}
            </p>
          </div>

          {sessionGroup.sessionInfo.video_url && (
            <a
              href={sessionGroup.sessionInfo.video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white dark:bg-gray-700 hover:bg-indigo-50 dark:hover:bg-gray-600 text-indigo-700 dark:text-indigo-300 text-sm font-semibold py-2 px-3.5 rounded-lg shadow-sm flex items-center gap-2 transition-colors border border-indigo-200 dark:border-gray-600"
            >
              <FaVideo /> Video ansehen
            </a>
          )}

          <div className="sm:text-right">
            <p className={`text-2xl font-bold ${scoreColor}`}>{formatPoints(sessionGroup.totalScore)}</p>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">{scoreLabel}</p>
          </div>
        </div>

        <div className="space-y-6">
          {Object.values(sessionGroup.rounds)
            .sort((a, b) => a.roundNumber - b.roundNumber)
            .map((roundGroup) => {
              const styleKey = `${sessionGroup.sessionInfo.id}_${roundGroup.roundNumber}`;
              const activeStyle = roundStyles[styleKey] || 'Std';
              return (
                <div key={roundGroup.roundNumber}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <h4 className="text-base font-semibold text-gray-800 dark:text-gray-200">
                      Runde {roundGroup.roundNumber}
                    </h4>
                    <div
                      className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-700/80 p-0.5 border border-gray-200 dark:border-gray-600"
                      role="group"
                      aria-label={`Tanzstil für Runde ${roundGroup.roundNumber}`}
                    >
                      <button
                        type="button"
                        onClick={() => handleRoundStyleChange(sessionGroup.sessionInfo.id, roundGroup.roundNumber, 'Std')}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                          activeStyle === 'Std'
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      >
                        Standard
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRoundStyleChange(sessionGroup.sessionInfo.id, roundGroup.roundNumber, 'Lat')}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                          activeStyle === 'Lat'
                            ? 'bg-rose-600 text-white shadow-sm'
                            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      >
                        Latein
                      </button>
                    </div>
                  </div>
                  <RatingViewTable ratings={roundGroup.ratings} round={roundGroup.roundNumber} />
                </div>
              );
            })}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <ClipLoader color={"#4f46e5"} loading={loading} size={44} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Wertungen</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {totalSessions > 0
              ? `${sessionsWithRatings.length} von ${totalSessions} Trainings geladen.`
              : 'Eure bisherigen Trainingsergebnisse im Überblick.'}
          </p>
        </div>
        <div className="flex flex-wrap bg-gray-200/80 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-1 gap-1">
          <button
            type="button"
            onClick={() => setViewMode('all')}
            className={`flex-1 sm:flex-initial px-3 py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
              viewMode === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <FaListUl size={13} /> Gesamt
          </button>
          <button
            type="button"
            onClick={() => setViewMode('discipline')}
            className={`flex-1 sm:flex-initial px-3 py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
              viewMode === 'discipline'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <FaMusic size={13} /> Disziplin
          </button>
          <button
            type="button"
            onClick={() => setViewMode('compact')}
            className={`flex-1 sm:flex-initial px-3 py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
              viewMode === 'compact'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <FaTable size={13} /> Kompakt
          </button>
          <button
            type="button"
            onClick={() => setViewMode('graph')}
            className={`flex-1 sm:flex-initial px-3 py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
              viewMode === 'graph'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <FaChartLine size={13} /> Verlauf
          </button>
          <button
            type="button"
            onClick={() => setViewMode('analysis')}
            className={`flex-1 sm:flex-initial px-3 py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
              viewMode === 'analysis'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <FaChartPie size={13} /> Analyse
          </button>
        </div>
      </div>

      {sessionsWithRatings.length === 0 && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 text-gray-600 dark:text-gray-400">
          <p>Ihr habt noch keine Bewertungen erhalten.</p>
        </div>
      )}

      {/* Ansicht 1: Gesamt (alle Runden & Disziplinen zusammen) */}
      {viewMode === 'all' && sessionsWithRatings.length > 0 && (
        <div className="space-y-6">
          {sessionsWithRatings.map((sessionGroup) => renderSessionCard(sessionGroup, 'all'))}
        </div>
      )}

      {/* Ansicht 2: Disziplin (gezielt zwischen Standard und Latein umschalten) */}
      {viewMode === 'discipline' && sessionsWithRatings.length > 0 && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">Disziplin auswählen</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Zeigt nur die Runden und Punkte der gewählten Disziplin.
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-gray-100 dark:bg-gray-700/80 p-1 border border-gray-200 dark:border-gray-600">
              <button
                type="button"
                onClick={() => setSelectedDiscipline('Std')}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors flex items-center gap-2 ${
                  selectedDiscipline === 'Std'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <span>Standard</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${selectedDiscipline === 'Std' ? 'bg-white/20 text-white' : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200'}`}>
                  {disciplineCounts.Std}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedDiscipline('Lat')}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors flex items-center gap-2 ${
                  selectedDiscipline === 'Lat'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <span>Latein</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${selectedDiscipline === 'Lat' ? 'bg-white/20 text-white' : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200'}`}>
                  {disciplineCounts.Lat}
                </span>
              </button>
            </div>
          </div>

          {disciplineSessions.length > 0 ? (
            disciplineSessions.map((sessionGroup) => renderSessionCard(sessionGroup, selectedDiscipline))
          ) : (
            <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 text-center space-y-2">
              <p className="font-semibold text-gray-800 dark:text-gray-100">
                Noch keine {selectedDiscipline === 'Lat' ? 'Latein' : 'Standard'}-Runden markiert.
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Ihr könnt in der Ansicht „Gesamt“ neben jeder Runde mit einem Klick zwischen Standard und Latein umschalten.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Ansicht 3: Kompakt-Tabelle (mit Disziplin-Filter) */}
      {viewMode === 'compact' && sessionsWithRatings.length > 0 && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">Kompaktübersicht</h3>
            <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-700/80 p-0.5 border border-gray-200 dark:border-gray-600">
              {[
                { key: 'all', label: 'Gesamt', activeClass: 'bg-indigo-600 text-white shadow-sm' },
                { key: 'Std', label: 'Standard', activeClass: 'bg-indigo-600 text-white shadow-sm' },
                { key: 'Lat', label: 'Latein', activeClass: 'bg-rose-600 text-white shadow-sm' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setCompactDiscipline(opt.key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    compactDiscipline === opt.key
                      ? opt.activeClass
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {compactSessions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-700/60">
                    <th className="sticky left-0 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-2.5 text-left z-10">Training</th>
                    {ALL_CRITERIA.map((c) => <th key={c.key} className="border border-gray-200 dark:border-gray-700 p-2.5" title={c.label}>{c.abbr}</th>)}
                    <th className="border border-gray-200 dark:border-gray-700 p-2.5 font-bold">Gesamt</th>
                  </tr>
                </thead>
                <tbody>
                  {compactSessions.map((sessionGroup) => (
                    <tr key={sessionGroup.sessionInfo.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/40">
                      <td className="sticky left-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-2.5 font-semibold z-10">
                        <div className="flex items-center gap-2">
                          {sessionGroup.sessionInfo.title}
                          {sessionGroup.sessionInfo.video_url && (
                            <a href={sessionGroup.sessionInfo.video_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800"><FaVideo size={12} title="Video verfügbar"/></a>
                          )}
                        </div>
                        <div className="text-xs font-normal text-gray-500 dark:text-gray-400">{formatDateDE(sessionGroup.sessionInfo.session_date)}</div>
                      </td>
                      {ALL_CRITERIA.map((criterion) => {
                        const criterionTotal = Object.values(sessionGroup.rounds)
                          .flatMap((round) => round.ratings)
                          .filter((rating) => rating.category === criterion.key)
                          .reduce((sum, rating) => sum + Number(rating.points), 0);
                        return <td key={criterion.key} className="border border-gray-200 dark:border-gray-700 p-2.5 text-center">{criterionTotal > 0 ? formatPoints(criterionTotal) : '-'}</td>;
                      })}
                      <td className={`border border-gray-200 dark:border-gray-700 p-2.5 text-center font-bold text-base ${compactDiscipline === 'Lat' ? 'bg-rose-50/60 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300' : 'bg-indigo-50/50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300'}`}>
                        {formatPoints(sessionGroup.totalScore)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
              Für {compactDiscipline === 'Lat' ? 'Latein' : 'Standard'} sind noch keine Runden vorhanden.
            </p>
          )}
        </div>
      )}

      {/* Ansicht 4: Verlauf (aufgeräumt mit Disziplin, Metrik, Kriterium-Fokus & optionalen Runden) */}
      {viewMode === 'graph' && sessionsWithRatings.length > 0 && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Leistungsverlauf</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Ø pro Kriterium (0–3) macht auch Trainings mit unterschiedlicher Rundenzahl fair vergleichbar.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-700/80 p-0.5 border border-gray-200 dark:border-gray-600">
                {[
                  { key: 'all', label: 'Gesamt', activeClass: 'bg-indigo-600 text-white shadow-sm' },
                  { key: 'Std', label: `Standard (${disciplineCounts.Std})`, activeClass: 'bg-indigo-600 text-white shadow-sm' },
                  { key: 'Lat', label: `Latein (${disciplineCounts.Lat})`, activeClass: 'bg-rose-600 text-white shadow-sm' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setGraphDiscipline(opt.key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      graphDiscipline === opt.key
                        ? opt.activeClass
                        : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {hasMore && (
                <button
                  type="button"
                  onClick={() => loadMoreSessions({ loadAll: true })}
                  disabled={loadingMore}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-700 disabled:opacity-60"
                >
                  {loadingMore ? 'Lade alle Trainings...' : `Alle ${totalSessions} Trainings laden`}
                </button>
              )}
            </div>
          </div>

          {/* Steuerleiste für sauberen Verlauf */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200/80 dark:border-gray-700">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-white dark:bg-gray-800 p-0.5 border border-gray-200 dark:border-gray-700">
                {[
                  { key: 'avgCriterion', label: 'Ø Kriterium' },
                  { key: 'avgRound', label: 'Ø Runde' },
                  { key: 'total', label: 'Gesamt' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={graphCriterion !== 'all'}
                    onClick={() => setGraphMetric(opt.key)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors disabled:opacity-45 ${
                      graphCriterion === 'all' && graphMetric === opt.key
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <select
                value={graphCriterion}
                onChange={(e) => setGraphCriterion(e.target.value)}
                aria-label="Kriterium auswählen"
                className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-1.5 text-xs font-medium text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">Alle Kriterien</option>
                {ALL_CRITERIA.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label} ({c.abbr})
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showGraphRounds}
                onChange={(e) => setShowGraphRounds(e.target.checked)}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Einzelne Runden anzeigen</span>
            </label>
          </div>

          <PerformanceChart
            data={chartData}
            rounds={availableRounds}
            discipline={graphDiscipline}
            metric={graphMetric}
            criterionLabel={selectedCriterionLabel}
            showRounds={showGraphRounds}
          />
        </div>
      )}

      {/* Ansicht 5: Analyse (Stärken-Radar, Kriterien-Schnitt & Runden-Konstanz) */}
      {viewMode === 'analysis' && sessionsWithRatings.length > 0 && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Stärken- &amp; Kriterien-Analyse</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Auswertung über alle geladenen Trainings ({sessionsWithRatings.length} von {totalSessions}).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-700/80 p-0.5 border border-gray-200 dark:border-gray-600">
                {[
                  { key: 'all', label: 'Gesamt', activeClass: 'bg-indigo-600 text-white shadow-sm' },
                  { key: 'Std', label: `Standard (${disciplineCounts.Std})`, activeClass: 'bg-indigo-600 text-white shadow-sm' },
                  { key: 'Lat', label: `Latein (${disciplineCounts.Lat})`, activeClass: 'bg-rose-600 text-white shadow-sm' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setAnalysisDiscipline(opt.key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      analysisDiscipline === opt.key
                        ? opt.activeClass
                        : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {hasMore && (
                <button
                  type="button"
                  onClick={() => loadMoreSessions({ loadAll: true })}
                  disabled={loadingMore}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-700 disabled:opacity-60"
                >
                  {loadingMore ? 'Lade alle Trainings...' : `Alle ${totalSessions} Trainings laden`}
                </button>
              )}
            </div>
          </div>

          <CriteriaAnalysis sessions={analysisSessions} discipline={analysisDiscipline} />
        </div>
      )}

      {/* Pagination / Infinite Scroll */}
      {hasMore && viewMode !== 'graph' && viewMode !== 'analysis' && (
        <div ref={loadMoreRef} className="flex flex-col sm:flex-row items-center justify-center gap-3 py-4">
          <button
            type="button"
            onClick={() => loadMoreSessions()}
            disabled={loadingMore}
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-white dark:bg-gray-800 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-gray-700 shadow-sm disabled:opacity-60"
          >
            {loadingMore ? 'Lade weitere Trainings...' : `Weitere Trainings laden (${sessionsWithRatings.length} / ${totalSessions})`}
          </button>
          <button
            type="button"
            onClick={() => loadMoreSessions({ loadAll: true })}
            disabled={loadingMore}
            className="px-4 py-2.5 text-sm font-medium rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-60"
          >
            Alle laden
          </button>
        </div>
      )}
    </div>
  );
}

export default CoupleHistoryPage;
