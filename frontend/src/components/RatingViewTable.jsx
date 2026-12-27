// /DaSpCoRate/frontend/src/components/RatingViewTable.jsx

import React from 'react';
import { ALL_CRITERIA, formatPoints } from '../lib/criteria';

function RatingViewTable({ ratings, round }) {
  const roundRatings = ratings.filter((r) => r.round === round);
  const roundTotal = roundRatings.reduce((total, rating) => total + Number(rating.points), 0);

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="min-w-full border-collapse text-sm">
        <thead className="bg-gray-50 dark:bg-gray-700/60">
          <tr>
            <th className="sticky left-0 bg-gray-100 dark:bg-gray-800 border-b border-r border-gray-200 dark:border-gray-700 p-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 z-10">Kriterium</th>
            <th className="border-b border-gray-200 dark:border-gray-700 p-2.5 text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">Bewertung</th>
          </tr>
        </thead>
        <tbody>
          {ALL_CRITERIA.map(criterion => {
            const rating = roundRatings.find(
              (r) => r.category === criterion.key
            );
            const ratingPoints = rating ? Number(rating.points) : null;
            return (
              <tr key={criterion.key} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors">
                <td className={`sticky left-0 bg-white dark:bg-gray-800 border-b border-r border-gray-200 dark:border-gray-700 p-2.5 z-10 transition-all ${
                  criterion.isMain ? 'font-semibold text-gray-900 dark:text-white' : 'pl-8 text-gray-600 dark:text-gray-300'
                }`}>
                  {criterion.label}
                </td>
                <td className="border-b border-gray-200 dark:border-gray-700 p-2 text-center">
                  <div className="flex justify-center items-center gap-2">
                    {[1, 2, 3].map((pts) => {
                      const halfPts = pts - 0.5;
                      const isFull = ratingPoints === pts;
                      const isHalf = ratingPoints === halfPts;
                      return (
                        <span
                          key={pts}
                          className={`w-9 h-9 rounded-full flex items-center justify-center ${
                            isFull
                              ? 'bg-indigo-600 text-white font-bold text-sm shadow-sm'
                              : isHalf
                                ? 'bg-amber-500 dark:bg-amber-600 text-white font-bold text-xs ring-2 ring-amber-300 dark:ring-amber-400 shadow-sm'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-sm'
                          }`}
                        >
                          {isHalf ? formatPoints(halfPts) : pts}
                        </span>
                      );
                    })}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="bg-indigo-50/60 dark:bg-indigo-900/20 font-bold">
            <td className="sticky left-0 bg-indigo-50/80 dark:bg-indigo-950/60 border-r border-gray-200 dark:border-gray-700 p-2.5 text-right text-gray-800 dark:text-gray-200 z-10">Gesamtpunktzahl Runde {round}:</td>
            <td className="p-2.5 text-center text-base text-indigo-700 dark:text-indigo-300">{formatPoints(roundTotal)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export default RatingViewTable;