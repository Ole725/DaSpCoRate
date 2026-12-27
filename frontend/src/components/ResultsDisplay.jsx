// /DaSpCoRate/frontend/src/components/ResultsDisplay.jsx

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft, FaTrophy, FaMedal } from 'react-icons/fa';
import { formatPoints } from '../lib/criteria';

const getRankBadgeStyle = (index) => {
  if (index === 0) {
    return {
      classes: 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
      icon: <FaTrophy size={13} className="text-amber-500" />,
    };
  }
  if (index === 1) {
    return {
      classes: 'bg-slate-200/80 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600',
      icon: <FaMedal size={13} className="text-slate-500 dark:text-slate-300" />,
    };
  }
  if (index === 2) {
    return {
      classes: 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-700',
      icon: <FaMedal size={13} className="text-orange-500" />,
    };
  }
  return {
    classes: 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-700/60',
    icon: null,
  };
};

function ResultsDisplay({ ratings, enrolledCouples, session, onBackToRating }) {
  const results = useMemo(() => {
    if (!enrolledCouples) return [];
    const coupleScores = {};

    enrolledCouples.forEach(couple => {
      coupleScores[couple.id] = {
        couple_id: couple.id,
        name: `${couple.mr_first_name} & ${couple.mrs_first_name}`,
        start_number: couple.start_number,
        total_score: 0,
        rounds: {},
      };
    });

    ratings.forEach(rating => {
      const coupleId = rating.couple_id;
      const round = rating.round;
      const pts = Number(rating.points);
      if (coupleScores[coupleId]) {
        coupleScores[coupleId].total_score += pts;
        if (!coupleScores[coupleId].rounds[round]) {
          coupleScores[coupleId].rounds[round] = 0;
        }
        coupleScores[coupleId].rounds[round] += pts;
      }
    });

    return Object.values(coupleScores).sort((a, b) => b.total_score - a.total_score);
  }, [ratings, enrolledCouples]);

  return (
    <div className="mt-5">
      <div className="bg-emerald-50 dark:bg-emerald-900/20 border-l-4 border-emerald-600 dark:border-emerald-400 text-emerald-900 dark:text-emerald-200 p-4 rounded-lg mb-6">
        <h3 className="font-bold text-base">Training abgeschlossen</h3>
        <p className="text-sm mt-0.5 text-emerald-800/90 dark:text-emerald-300">
          Session: <strong>{session?.title}</strong> am {session ? new Date(session.session_date).toLocaleDateString('de-DE') : ''}
        </p>
      </div>

      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Gesamtergebnis</h3>
      <div className="space-y-3">
        {results.map((result, index) => {
          const badge = getRankBadgeStyle(index);
          return (
            <div
              key={result.couple_id}
              className={`p-4 rounded-xl flex justify-between items-center gap-4 border ${
                index === 0
                  ? 'bg-amber-50/40 dark:bg-amber-900/10 border-amber-200/80 dark:border-amber-800/50'
                  : 'bg-gray-50/80 dark:bg-gray-900/40 border-gray-200/80 dark:border-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`text-sm font-bold px-2.5 py-1 rounded-lg border inline-flex items-center gap-1.5 ${badge.classes}`}>
                  {badge.icon}
                  <span>Platz {index + 1}</span>
                </span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{result.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Startnummer {result.start_number}</p>
                </div>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-lg font-bold text-indigo-700 dark:text-indigo-300">{formatPoints(result.total_score)} Punkte</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {Object.entries(result.rounds).map(([round, score]) => `R${round}: ${formatPoints(score)}`).join(' | ')}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {onBackToRating && (
          <button
            type="button"
            onClick={onBackToRating}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-5 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
          >
            <FaArrowLeft size={12} />
            <span>Zurück zur Bewertung</span>
          </button>
        )}
        <Link
          to="/dashboard/sessions"
          className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 text-sm font-semibold py-2.5 px-5 rounded-lg flex items-center gap-2 transition-colors"
        >
          <FaArrowLeft size={12} />
          <span>Zurück zur Übersicht</span>
        </Link>
      </div>
    </div>
  );
}
export default ResultsDisplay;