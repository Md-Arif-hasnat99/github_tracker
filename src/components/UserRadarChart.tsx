import React, { useMemo } from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import { TooltipProps } from 'recharts';

export interface RadarRawData {
  coding: number;      // Total Commits
  collaboration: number; // Pull Requests
  reviewing: number;   // PR Reviews
  management: number;  // Issues Opened/Closed
  consistency: number; // Activity Streak
}

interface UserRadarChartProps {
  data: RadarRawData;
  maxValues?: RadarRawData;
}

// Upper limits to define 100% on each axis to normalize axes effectively
const DEFAULT_MAX_VALUES: RadarRawData = {
  coding: 1000,
  collaboration: 100,
  reviewing: 100,
  management: 100,
  consistency: 30, // Assuming 30 days is a 'perfect' streak
};

const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as { subject: string; raw: number };
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-md p-3 z-50">
        <p className="font-semibold text-gray-800 dark:text-gray-200 mb-1">{data.subject}</p>
        <p className="text-blue-500 font-medium text-sm">
          Actual Value: {data.raw}
        </p>
      </div>
    );
  }
  return null;
};

export const UserRadarChart: React.FC<UserRadarChartProps> = ({ 
  data, 
  maxValues = DEFAULT_MAX_VALUES 
}) => {
  const chartData = useMemo(() => {
    // Math ensures values plot from 0 to 100 on the graph based on realistic limits
    const normalize = (val: number, max: number) => {
      if (typeof val !== 'number' || isNaN(val)) return 0;
      const normalizedValue = Math.min((val / max) * 100, 100);
      // Fallback in case raw data is slightly negative/faulty
      return Math.max(normalizedValue, 0); 
    };

    return [
      {
        subject: 'Coding',
        value: normalize(data.coding, maxValues.coding),
        raw: data.coding,
      },
      {
        subject: 'Collaboration',
        value: normalize(data.collaboration, maxValues.collaboration),
        raw: data.collaboration,
      },
      {
        subject: 'Reviewing',
        value: normalize(data.reviewing, maxValues.reviewing),
        raw: data.reviewing,
      },
      {
        subject: 'Management',
        value: normalize(data.management, maxValues.management),
        raw: data.management,
      },
      {
        subject: 'Consistency',
        value: normalize(data.consistency, maxValues.consistency),
        raw: data.consistency,
      },
    ];
  }, [data, maxValues]);

  return (
    <div className="w-full h-80 sm:h-96 flex justify-center items-center">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="65%" data={chartData}>
          <PolarGrid stroke="#9ca3af" strokeOpacity={0.4} />
          
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#6b7280', fontSize: 13, fontWeight: 500 }} 
          />
          
          <PolarRadiusAxis 
            angle={30} 
            domain={[0, 100]} 
            tick={false} 
            axisLine={false} 
          />
          
          <Tooltip content={<CustomTooltip />} />
          
          <Radar
            name="User Stats"
            dataKey="value"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="#3b82f6"
            fillOpacity={0.4}
            activeDot={{ r: 5, fill: '#2563eb' }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default UserRadarChart;