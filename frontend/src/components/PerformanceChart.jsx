// /frontend/src/components/PerformanceChart.jsx
import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatPoints } from '../lib/criteria';
import { useTheme } from '../context/ThemeContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg">
        <p className="font-bold text-gray-900 dark:text-gray-100">{`Training am ${label}`}</p>

        {payload.find(p => p.dataKey === 'totalScore') && (
          <p className="text-indigo-600 dark:text-indigo-400 font-semibold mt-1">{`Gesamtpunktzahl: ${formatPoints(data.totalScore)}`}</p>
        )}

        <div className="mt-2 border-t border-gray-200 dark:border-gray-700 pt-2">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1">Runden-Details</p>
          <ul className="space-y-0.5 text-sm">
            {payload.filter(p => p.dataKey.startsWith('round_')).map(p => (
              <li key={p.dataKey} style={{ color: p.stroke }} className="font-medium">{`${p.name}: ${formatPoints(p.value)} Punkte`}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
  return null;
};

const ROUND_COLORS = ['#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#06b6d4'];

function PerformanceChart({ data, rounds }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#374151' : '#e5e7eb';
  const axisColor = isDark ? '#9ca3af' : '#6b7280';

  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart
        data={data}
        margin={{ top: 10, right: 30, left: 10, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
        <XAxis dataKey="sessionDate" stroke={axisColor} tick={{ fill: axisColor, fontSize: 12 }} />
        <YAxis stroke={axisColor} tick={{ fill: axisColor, fontSize: 12 }} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 13, color: axisColor }} />
        <Line
          type="monotone"
          dataKey="totalScore"
          name="Gesamtpunktzahl"
          stroke={isDark ? '#818cf8' : '#4f46e5'}
          strokeWidth={3}
          activeDot={{ r: 7 }}
        />

        {rounds.map((roundNum, index) => (
          <Line
            key={roundNum}
            type="monotone"
            dataKey={`round_${roundNum}`}
            name={`Runde ${roundNum}`}
            stroke={ROUND_COLORS[index % ROUND_COLORS.length]}
            strokeWidth={1.75}
            strokeDasharray="5 5"
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export default PerformanceChart;