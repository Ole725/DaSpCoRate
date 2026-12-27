// /DaSpCoRate/frontend/src/components/RatingTable.jsx

import React from 'react';
import { ALL_CRITERIA, formatPoints } from '../lib/criteria';

// Berechnet den nächsten Zustand beim Tippen auf einen der Buttons 1 / 2 / 3:
// 1. Tippen -> volle Punktzahl (1, 2 oder 3)
// 2. Tippen auf denselben Button -> -0,5 (0,5 / 1,5 / 2,5)
// 3. Tippen auf denselben Button -> Bewertung entfernen (null)
const getNextPoints = (currentPoints, basePoints) => {
  if (currentPoints === basePoints) {
    return basePoints - 0.5;
  }
  if (currentPoints === basePoints - 0.5) {
    return null;
  }
  return basePoints;
};

const renderPointButtons = (coupleId, criterionKey, rating, onRate) => {
  const currentPoints = rating ? Number(rating.points) : null;

  return (
    <div className="flex justify-center gap-2">
      {[1, 2, 3].map(points => {
        const halfPoints = points - 0.5;
        const isFull = currentPoints === points;
        const isHalf = currentPoints === halfPoints;
        const nextPoints = getNextPoints(currentPoints, points);

        const buttonClasses = `w-9 h-9 rounded-full font-bold flex items-center justify-center transition-colors select-none ${
          isFull
            ? 'bg-emerald-600 text-white text-sm shadow-sm'
            : isHalf
              ? 'bg-amber-500 dark:bg-amber-600 text-white text-xs ring-2 ring-amber-300 dark:ring-amber-400 shadow-sm'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 text-sm'
        }`;

        const label = isHalf ? formatPoints(halfPoints) : String(points);
        const title = isFull
          ? `Nochmal tippen für ${formatPoints(halfPoints)} Punkte`
          : isHalf
            ? 'Nochmal tippen, um Bewertung zu entfernen'
            : `${points} ${points === 1 ? 'Punkt' : 'Punkte'} vergeben`;

        return (
          <button
            type="button"
            key={points}
            title={title}
            onClick={() => onRate(coupleId, criterionKey, nextPoints)}
            className={buttonClasses}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

// Prop 'isTransposedView' wird empfangen
function RatingTable({ enrolledCouples, existingRatings, onRate, onRemoveCouple, round = 1, isTransposedView, activeCriteria }) {

  // Die sortierte Liste der Paare wird an beiden Stellen gebraucht
  const sortedCouples = [...enrolledCouples].sort((a, b) => a.start_number - b.start_number);
  
  const criteriaToDisplay = ALL_CRITERIA.filter(c => activeCriteria.includes(c.key));
  
  // --- ANSICHT 2: Kompaktansicht (Paare in Reihen) ---
  if (isTransposedView) {
    return (
      <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-700/60">
              <th className="sticky left-0 bg-gray-100 dark:bg-gray-800 border-b border-r border-gray-200 dark:border-gray-700 p-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 z-10">Paar</th>
              {criteriaToDisplay.map(criterion => (
                <th key={criterion.key} className="border-b border-r last:border-r-0 border-gray-200 dark:border-gray-700 p-2.5 min-w-[130px] text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300" title={criterion.label}>
                  {criterion.abbr}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedCouples.map(couple => (
              <tr key={couple.id} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors">
                <td className="sticky left-0 bg-white dark:bg-gray-800 border-b border-r border-gray-200 dark:border-gray-700 p-2.5 font-semibold z-10 min-w-[150px] group relative">
                  <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{couple.start_number}</div>
                  <div className="text-xs font-normal text-gray-600 dark:text-gray-400">{couple.mr_first_name} & {couple.mrs_first_name}</div>
                  <button onClick={() => onRemoveCouple(couple.id)} className="absolute top-1.5 right-1.5 bg-rose-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity" title="Paar aus Session entfernen">&times;</button>
                </td>
                {criteriaToDisplay.map(criterion => {
                  const rating = existingRatings.find(r => r.couple_id === couple.id && r.category === criterion.key && r.round === round);
                  return (
                    <td key={criterion.key} className="border-b border-r last:border-r-0 border-gray-200 dark:border-gray-700 p-2.5 text-center">
                      {renderPointButtons(couple.id, criterion.key, rating, onRate)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  
  // --- ANSICHT 1: Standardansicht (Kriterien in Reihen) ---
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="min-w-full border-collapse">
        <thead>
          <tr className="bg-gray-50 dark:bg-gray-700/60">
            <th className="sticky left-0 bg-gray-100 dark:bg-gray-800 border-b border-r border-gray-200 dark:border-gray-700 p-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 z-10">Kriterium</th>
            {sortedCouples.map(couple => (
              <th key={couple.id} className="border-b border-r last:border-r-0 border-gray-200 dark:border-gray-700 p-2.5 min-w-[155px] relative group">
                <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{couple.start_number}</div>
                <div className="text-xs font-normal text-gray-600 dark:text-gray-400">{couple.mr_first_name} & {couple.mrs_first_name}</div>
                <button onClick={() => onRemoveCouple(couple.id)} className="absolute top-1.5 right-1.5 bg-rose-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity" title="Paar aus Session entfernen">&times;</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {criteriaToDisplay.map(criterion => (
            <tr key={criterion.key} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors">
              <td className={`sticky left-0 bg-white dark:bg-gray-800 border-b border-r border-gray-200 dark:border-gray-700 p-2.5 text-sm z-10 transition-all ${criterion.isMain ? 'font-semibold text-gray-900 dark:text-white' : 'pl-8 text-gray-600 dark:text-gray-300'}`}>
                {criterion.label}
              </td>
              {sortedCouples.map(couple => {
                const rating = existingRatings.find(r => r.couple_id === couple.id && r.category === criterion.key && r.round === round);
                return (
                  <td key={couple.id} className="border-b border-r last:border-r-0 border-gray-200 dark:border-gray-700 p-2.5 text-center">
                    {renderPointButtons(couple.id, criterion.key, rating, onRate)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RatingTable;