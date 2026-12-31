// /frontend/src/components/PerformanceChart.jsx
import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatPoints } from '../lib/criteria';
import { useTheme } from '../context/ThemeContext';

const formatMetricValue = (val, isAvg) =>
  isAvg ? Number(val || 0).toFixed(2).replace('.', ',') : formatPoints(val);

const CustomTooltip = ({ active, payload, label, isAvg }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const totalEntry = payload.find((p) => p.dataKey === 'totalScore');
    const roundEntries = payload.filter((p) => p.dataKey.startsWith('round_'));

    return (
      <div className="bg-white dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg max-w-xs">
        <p className="font-bold text-gray-900 dark:text-gray-100">{`Training am ${label}`}</p>
        {data.sessionTitle && (
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{data.sessionTitle}</p>
        )}

        {totalEntry && (
          <p style={{ color: totalEntry.stroke }} className="font-semibold mt-1.5 text-sm">
            {`${totalEntry.name}: ${formatMetricValue(data.totalScore, isAvg)}${isAvg ? ' / 3,0' : ' Pkt'}`}
          </p>
        )}

        {roundEntries.length > 0 && (
          <div className="mt-2 border-t border-gray-200 dark:border-gray-700 pt-2">
            <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1">Runden-Details</p>
            <ul className="space-y-0.5 text-xs sm:text-sm">
              {roundEntries.map((p) => (
                <li key={p.dataKey} style={{ color: p.stroke }} className="font-medium">
                  {`${p.name}: ${formatMetricValue(p.value, isAvg)}${isAvg ? '' : ' Pkt'}`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }
  return null;
};

const ROUND_COLORS = ['#10b981', '#f59e0b', '#06b6d4', '#8b5cf6', '#f97316'];

function PerformanceChart({
  data,
  rounds,
  discipline = 'all',
  metric = 'avgCriterion',
  criterionLabel = null,
  showRounds = false,
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#374151' : '#e5e7eb';
  const axisColor = isDark ? '#9ca3af' : '#6b7280';

  if (!data || data.length === 0) {
    const label =
      discipline === 'Std'
        ? 'Standard'
        : discipline === 'Lat'
          ? 'Latein'
          : 'diese Auswahl';
    return (
      <div className="flex items-center justify-center h-64 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400 px-4 text-center">
        Für {label}{criterionLabel ? ` (${criterionLabel})` : ''} liegen noch keine bewerteten Runden im geladenen Zeitraum vor.
      </div>
    );
  }

  const isLat = discipline === 'Lat';
  const mainStroke = isLat
    ? isDark ? '#fb7185' : '#e11d48'
    : isDark ? '#818cf8' : '#4f46e5';
  const gradientId = isLat ? 'perfAreaLat' : 'perfAreaStd';
  const isAvgScale = Boolean(criterionLabel) || metric === 'avgCriterion';

  const disciplineSuffix =
    discipline === 'Std' ? ' (Standard)' : discipline === 'Lat' ? ' (Latein)' : '';

  const mainName = criterionLabel
    ? `${criterionLabel}${disciplineSuffix}`
    : metric === 'avgCriterion'
      ? `Ø pro Kriterium${disciplineSuffix}`
      : metric === 'avgRound'
        ? `Ø pro Runde${disciplineSuffix}`
        : `Gesamtpunkte${disciplineSuffix}`;

  return (
    <ResponsiveContainer width="100%" height={360}>
      <ComposedChart
        data={data}
        margin={{ top: 12, right: 20, left: 0, bottom: 5 }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={mainStroke} stopOpacity={0.28} />
            <stop offset="95%" stopColor={mainStroke} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
        <XAxis
          dataKey="sessionDate"
          stroke={axisColor}
          tick={{ fill: axisColor, fontSize: 12 }}
          tickLine={false}
        />
        <YAxis
          stroke={axisColor}
          tick={{ fill: axisColor, fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          domain={isAvgScale ? [0, 3] : ['auto', 'auto']}
          ticks={isAvgScale ? [0, 0.5, 1, 1.5, 2, 2.5, 3] : undefined}
        />
        <Tooltip content={<CustomTooltip isAvg={isAvgScale} />} />
        {showRounds && <Legend wrapperStyle={{ fontSize: 12, color: axisColor }} />}

        <Area
          type="monotone"
          dataKey="totalScore"
          name={mainName}
          stroke={mainStroke}
          strokeWidth={3}
          fill={`url(#${gradientId})`}
          dot={{ r: 4, fill: mainStroke, strokeWidth: 2, stroke: isDark ? '#1f2937' : '#ffffff' }}
          activeDot={{ r: 7 }}
        />

        {showRounds &&
          rounds.map((roundNum, index) => (
            <Line
              key={roundNum}
              type="monotone"
              dataKey={`round_${roundNum}`}
              name={`Runde ${roundNum}`}
              stroke={ROUND_COLORS[index % ROUND_COLORS.length]}
              strokeWidth={1.75}
              strokeDasharray="5 5"
              dot={{ r: 3 }}
              connectNulls
            />
          ))}
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export default PerformanceChart;