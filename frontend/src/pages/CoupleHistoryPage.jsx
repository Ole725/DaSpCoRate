// /DaSpCoRate/frontend/src/pages/CoupleHistoryPage.jsx
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { getMyRatingSessions, getMyRoundStyles, saveMyRoundStyle } from '../api/client';
import RatingViewTable from '../components/RatingViewTable';
import { ClipLoader } from 'react-spinners';
import { FaListUl, FaTable, FaChartLine, FaVideo } from 'react-icons/fa';
import PerformanceChart from '../components/PerformanceChart';
import { ALL_CRITERIA, formatPoints, roundPoints } from '../lib/criteria';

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
  const [viewMode, setViewMode] = useState('default');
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

  // Automatisches Nachladen beim Runterscrollen in Standard-/Kompakt-Ansicht
  useEffect(() => {
    if (!hasMore || loading || viewMode === 'graph') return;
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

  const { chartData, availableRounds } = useMemo(() => {
    let maxRound = 0;

    const data = sessionsWithRatings
      .slice()
      .sort((a, b) => new Date(a.sessionInfo.session_date) - new Date(b.sessionInfo.session_date))
      .map((sessionGroup) => {
        const chartObject = {
          sessionDate: sessionGroup.sessionInfo.session_date
            ? new Date(sessionGroup.sessionInfo.session_date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
            : `#${sessionGroup.sessionInfo.id}`,
          totalScore: roundPoints(sessionGroup.totalScore),
        };

        Object.values(sessionGroup.rounds).forEach((round) => {
          chartObject[`round_${round.roundNumber}`] = roundPoints(round.roundTotal);
          if (round.roundNumber > maxRound) {
            maxRound = round.roundNumber;
          }
        });

        return chartObject;
      });

    const rounds = Array.from({ length: maxRound }, (_, i) => i + 1);
    return { chartData: data, availableRounds: rounds };
  }, [sessionsWithRatings]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <ClipLoader color={"#4f46e5"} loading={loading} size={44} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Wertungen</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {totalSessions > 0
              ? `${sessionsWithRatings.length} von ${totalSessions} Trainings geladen.`
              : 'Eure bisherigen Trainingsergebnisse im Überblick.'}
          </p>
        </div>
        <div className="flex bg-gray-200/80 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-1">
          <button onClick={() => setViewMode('default')} className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors ${viewMode === 'default' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
            <FaListUl /> Standard
          </button>
          <button onClick={() => setViewMode('compact')} className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors ${viewMode === 'compact' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
            <FaTable /> Kompakt
          </button>
          <button onClick={() => setViewMode('graph')} className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors ${viewMode === 'graph' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
            <FaChartLine /> Verlauf
          </button>
        </div>
      </div>

      {sessionsWithRatings.length === 0 && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 text-gray-600 dark:text-gray-400">
          <p>Ihr habt noch keine Bewertungen erhalten.</p>
        </div>
      )}

      {/* Ansicht 1: Standard */}
      {viewMode === 'default' && sessionsWithRatings.length > 0 && sessionsWithRatings.map((sessionGroup) => (
        <div key={sessionGroup.sessionInfo.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80">
          <div className="bg-indigo-50/80 dark:bg-indigo-900/20 border-l-4 border-indigo-600 dark:border-indigo-400 p-4 rounded-lg mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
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
              <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{formatPoints(sessionGroup.totalScore)}</p>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Gesamtpunkte</p>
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
      ))}

      {/* Ansicht 2: Kompakt-Tabelle */}
      {viewMode === 'compact' && sessionsWithRatings.length > 0 && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/60">
                <th className="sticky left-0 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-2.5 text-left z-10">Training</th>
                {ALL_CRITERIA.map((c) => <th key={c.key} className="border border-gray-200 dark:border-gray-700 p-2.5" title={c.label}>{c.abbr}</th>)}
                <th className="border border-gray-200 dark:border-gray-700 p-2.5 font-bold">Gesamt</th>
              </tr>
            </thead>
            <tbody>
              {sessionsWithRatings.map((sessionGroup) => (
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
                  <td className="border border-gray-200 dark:border-gray-700 p-2.5 text-center font-bold text-base bg-indigo-50/50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300">{formatPoints(sessionGroup.totalScore)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Ansicht 3: Graphen */}
      {viewMode === 'graph' && sessionsWithRatings.length > 0 && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Leistungsverlauf</h3>
            {hasMore && (
              <button
                type="button"
                onClick={() => loadMoreSessions({ loadAll: true })}
                disabled={loadingMore}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-700 disabled:opacity-60"
              >
                {loadingMore ? 'Lade alle Trainings...' : `Alle ${totalSessions} Trainings für Verlauf laden`}
              </button>
            )}
          </div>
          <PerformanceChart data={chartData} rounds={availableRounds} />
        </div>
      )}

      {/* Pagination / Infinite Scroll */}
      {hasMore && viewMode !== 'graph' && (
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
