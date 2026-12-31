// /DaSpCoRate/frontend/src/components/CriteriaAnalysis.jsx
import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { FaTrophy, FaBullseye, FaChartBar } from 'react-icons/fa';
import { buildCriteriaAnalysis, formatPoints } from '../lib/criteria';
import { useTheme } from '../context/ThemeContext';

const formatAvgDE = (val) => Number(val || 0).toFixed(2).replace('.', ',');

function CriteriaAnalysis({ sessions, discipline = 'all' }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const analysis = useMemo(() => buildCriteriaAnalysis(sessions), [sessions]);

  if (analysis.totalCount === 0) {
    const label =
      discipline === 'Std' ? 'Standard' : discipline === 'Lat' ? 'Latein' : 'diese Auswahl';
    return (
      <div className="flex items-center justify-center h-56 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400 px-4 text-center">
        Für {label} liegen noch keine Bewertungen zur Auswertung vor.
      </div>
    );
  }

  const isLat = discipline === 'Lat';
  const radarStroke = isLat
    ? isDark ? '#fb7185' : '#e11d48'
    : isDark ? '#818cf8' : '#4f46e5';
  const radarFill = isLat ? '#f43f5e' : '#6366f1';
  const gridStroke = isDark ? '#374151' : '#e5e7eb';
  const tickColor = isDark ? '#cbd5e1' : '#4b5563';

  const sortedCriteria = [...analysis.criteriaStats].sort((a, b) => b.avg - a.avg);
  const firstRoundAvg = analysis.roundStats[0]?.avgCriterion ?? null;

  return (
    <div className="space-y-6">
      {/* 1. Highlight-Kacheln */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-900/20 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-300 text-xl">
            <FaTrophy />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
              Top-Stärke
            </p>
            <p className="font-bold text-gray-900 dark:text-white truncate">
              {analysis.topStrength ? analysis.topStrength.label : '—'}
            </p>
            {analysis.topStrength && (
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Ø {formatAvgDE(analysis.topStrength.avg)} / 3,0 ({analysis.topStrength.count}× gewertet)
              </p>
            )}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-900/20 border border-amber-200/80 dark:border-amber-800/60 flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-300 text-xl">
            <FaBullseye />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-amber-700 dark:text-amber-300 uppercase tracking-wide">
              Größtes Potenzial
            </p>
            <p className="font-bold text-gray-900 dark:text-white truncate">
              {analysis.biggestPotential ? analysis.biggestPotential.label : '—'}
            </p>
            {analysis.biggestPotential && (
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Ø {formatAvgDE(analysis.biggestPotential.avg)} / 3,0 ({analysis.biggestPotential.count}× gewertet)
              </p>
            )}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-900/20 border border-indigo-200/80 dark:border-indigo-800/60 flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 text-xl">
            <FaChartBar />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">
              Gesamtschnitt
            </p>
            <p className="font-bold text-gray-900 dark:text-white text-lg">
              Ø {formatAvgDE(analysis.overallAvg)} / 3,0
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {analysis.totalRounds} {analysis.totalRounds === 1 ? 'Runde' : 'Runden'} · {analysis.totalCount} Wertungen
            </p>
          </div>
        </div>
      </div>

      {/* 2. Spinnennetz + Balken-Rangliste */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        <div className="bg-gray-50/70 dark:bg-gray-900/40 rounded-xl p-4 border border-gray-200/70 dark:border-gray-700/70">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2 text-center">
            Kriterien-Profil (Ø auf Skala 0 – 3)
          </h4>
          <ResponsiveContainer width="100%" height={320}>
            <RadarChart cx="50%" cy="50%" outerRadius="74%" data={analysis.criteriaStats}>
              <PolarGrid stroke={gridStroke} />
              <PolarAngleAxis dataKey="abbr" tick={{ fill: tickColor, fontSize: 12, fontWeight: 600 }} />
              <PolarRadiusAxis angle={90} domain={[0, 3]} tickCount={4} tick={{ fill: tickColor, fontSize: 10 }} />
              <Radar
                name="Durchschnitt"
                dataKey="avg"
                stroke={radarStroke}
                fill={radarFill}
                fillOpacity={0.28}
                strokeWidth={2.5}
              />
              <Tooltip
                formatter={(value) => [`Ø ${formatAvgDE(value)} / 3,0`, 'Durchschnitt']}
                labelFormatter={(abbr) => {
                  const found = analysis.criteriaStats.find((c) => c.abbr === abbr);
                  return found ? found.label : abbr;
                }}
                contentStyle={{
                  backgroundColor: isDark ? '#1f2937' : '#ffffff',
                  borderColor: isDark ? '#374151' : '#e5e7eb',
                  borderRadius: '0.75rem',
                  fontSize: '0.85rem',
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            Durchschnitt je Kriterium (sortiert)
          </h4>
          <div className="space-y-2.5">
            {sortedCriteria.map((criterion) => {
              const percent = Math.min(100, Math.round((criterion.avg / 3) * 100));
              const barColor = isLat
                ? 'bg-rose-500 dark:bg-rose-400'
                : 'bg-indigo-600 dark:bg-indigo-400';

              return (
                <div key={criterion.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-medium text-gray-800 dark:text-gray-200">
                      {criterion.label}{' '}
                      <span className="text-xs text-gray-400">({criterion.abbr})</span>
                    </span>
                    <span className="font-semibold tabular-nums text-gray-900 dark:text-white">
                      {criterion.count > 0 ? `Ø ${formatAvgDE(criterion.avg)}` : '—'}
                      <span className="text-xs font-normal text-gray-400 ml-1.5">
                        ({criterion.count}×)
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Runden-Konstanz-Tabelle */}
      {analysis.roundStats.length > 1 && (
        <div className="pt-2">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3">
            Runden-Konstanz (Ausdauer &amp; Steigerung über die Runden)
          </h4>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700/60">
                <tr>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Runde</th>
                  <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Anzahl</th>
                  <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Ø pro Kriterium</th>
                  <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Ø Rundenpunkte</th>
                  <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Trend vs. R1</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700 tabular-nums">
                {analysis.roundStats.map((r, idx) => {
                  const diff = idx === 0 || firstRoundAvg === null ? null : r.avgCriterion - firstRoundAvg;
                  return (
                    <tr key={r.roundNumber} className="hover:bg-gray-50/70 dark:hover:bg-gray-700/40">
                      <td className="px-4 py-2.5 font-semibold text-gray-900 dark:text-white">Runde {r.roundNumber}</td>
                      <td className="px-4 py-2.5 text-center text-gray-600 dark:text-gray-300">{r.roundCount}×</td>
                      <td className="px-4 py-2.5 text-center font-semibold text-gray-900 dark:text-white">Ø {formatAvgDE(r.avgCriterion)}</td>
                      <td className="px-4 py-2.5 text-center text-gray-700 dark:text-gray-300">{formatPoints(r.avgRoundScore)} Pkt</td>
                      <td className="px-4 py-2.5 text-right text-xs font-semibold">
                        {diff === null ? (
                          <span className="text-gray-400">Basis</span>
                        ) : Math.abs(diff) < 0.01 ? (
                          <span className="text-gray-500 dark:text-gray-400">±0,00 (stabil)</span>
                        ) : diff > 0 ? (
                          <span className="text-emerald-600 dark:text-emerald-400">▲ +{formatAvgDE(diff)}</span>
                        ) : (
                          <span className="text-rose-600 dark:text-rose-400">▼ {formatAvgDE(diff)}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default CriteriaAnalysis;
