import React from 'react';
import { 
  BarChart3, 
  Flame,
  Zap,
  Droplets,
  Apple
} from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

interface MacroDataPoint {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface MacroChartProps {
  data: MacroDataPoint[];
  selectedMetric: 'calories' | 'protein' | 'carbs' | 'fat';
  onMetricChange: (metric: 'calories' | 'protein' | 'carbs' | 'fat') => void;
  targets?: MacroTargets;
}

export default function MacroChart({ data, selectedMetric, onMetricChange, targets }: MacroChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-indigo-600" />
            <span>Daily Nutrients</span>
          </CardTitle>
          <CardDescription>Track your daily macronutrient intake</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No data available</h3>
            <p className="text-gray-500">Start logging your meals to see your daily trends.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Sort data by date
  const sortedData = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Get values for selected metric
  const values = sortedData.map(d => d[selectedMetric]);
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values);
  const range = maxValue - minValue;
  const padding = range * 0.1; // 10% padding
  const chartMax = maxValue + padding;
  const chartMin = Math.max(0, minValue - padding);
  const chartRange = chartMax - chartMin;

  // Metric configuration
  const metricConfig = {
    calories: {
      label: 'Calories',
      icon: Flame,
      color: 'from-red-500 to-orange-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-600',
      unit: 'cal'
    },
    protein: {
      label: 'Protein',
      icon: Zap,
      color: 'from-blue-500 to-indigo-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      unit: 'g'
    },
    carbs: {
      label: 'Carbs',
      icon: Apple,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      unit: 'g'
    },
    fat: {
      label: 'Fat',
      icon: Droplets,
      color: 'from-yellow-500 to-amber-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-600',
      unit: 'g'
    }
  };

  const config = metricConfig[selectedMetric];

  // Calculate averages
  const avgValue = values.reduce((sum, val) => sum + val, 0) / values.length;
  const totalValue = values.reduce((sum, val) => sum + val, 0);

  // Format dates
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  // Calculate SVG dimensions
  const svgWidth = 800;
  const svgHeight = 300;
  const paddingX = 60;
  const paddingY = 40;
  const chartWidth = svgWidth - (paddingX * 2);
  const chartHeight = svgHeight - (paddingY * 2);
  const barWidth = chartWidth / sortedData.length * 0.8;
  const barSpacing = chartWidth / sortedData.length * 0.2;

  // Convert value to Y coordinate
  const valueToY = (value: number) => {
    const normalized = (value - chartMin) / chartRange;
    return paddingY + chartHeight - (normalized * chartHeight);
  };

  // Convert index to X coordinate
  const indexToX = (index: number) => {
    return paddingX + (index * (barWidth + barSpacing)) + (barSpacing / 2);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              <span>Daily Nutrients</span>
            </CardTitle>
            <CardDescription>Track your daily macronutrient intake</CardDescription>
          </div>
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {Object.entries(metricConfig).map(([key, config]) => (
              <button
                key={key}
                onClick={() => onMetricChange(key as any)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors flex items-center space-x-1 ${
                  selectedMetric === key
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <config.icon className="h-4 w-4" />
                <span>{config.label}</span>
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {selectedMetric === 'calories' ? totalValue.toFixed(0) : avgValue.toFixed(1)}
            </div>
            <div className="text-sm text-gray-500">
              {selectedMetric === 'calories' ? 'Total Calories' : `Avg ${config.label}`}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{maxValue.toFixed(1)}</div>
            <div className="text-sm text-gray-500">Highest {config.label}</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{minValue.toFixed(1)}</div>
            <div className="text-sm text-gray-500">Lowest {config.label}</div>
          </div>
        </div>

        {/* Chart */}
        <div className="relative">
          <svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="overflow-visible">
            <defs>
              <linearGradient id="macroGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.8" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = paddingY + (ratio * chartHeight);
              const value = chartMax - (ratio * chartRange);
              return (
                <g key={ratio}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={paddingX + chartWidth}
                    y2={y}
                    stroke="#e5e7eb"
                    strokeWidth="1"
                  />
                  <text
                    x={paddingX - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="text-xs fill-gray-500"
                  >
                    {value.toFixed(0)}
                  </text>
                </g>
              );
            })}

            {/* Target line */}
            {targets && (
              <g>
                <line
                  x1={paddingX}
                  y1={valueToY(targets[selectedMetric])}
                  x2={paddingX + chartWidth}
                  y2={valueToY(targets[selectedMetric])}
                  stroke="#ef4444"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.8"
                />
                <text
                  x={paddingX + chartWidth - 10}
                  y={valueToY(targets[selectedMetric]) - 8}
                  textAnchor="end"
                  className="text-xs fill-red-600 font-medium"
                >
                  Target: {targets[selectedMetric].toFixed(0)}
                </text>
              </g>
            )}

            {/* Bars */}
            {sortedData.map((point, index) => {
              const value = point[selectedMetric];
              const x = indexToX(index);
              const barHeight = chartHeight - (valueToY(value) - paddingY);
              const y = valueToY(value);
              
              return (
                <g key={index}>
                  {/* Bar */}
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    fill={`url(#macroGradient)`}
                    className={`${config.color} opacity-80 hover:opacity-100 transition-opacity cursor-pointer`}
                    rx="4"
                    ry="4"
                  />
                  
                  {/* Value label on top of bar */}
                  <text
                    x={x + barWidth / 2}
                    y={y - 8}
                    textAnchor="middle"
                    className="text-xs fill-gray-600 font-medium"
                  >
                    {value.toFixed(0)}
                  </text>
                  
                  {/* Date label */}
                  <text
                    x={x + barWidth / 2}
                    y={svgHeight - 10}
                    textAnchor="middle"
                    className="text-xs fill-gray-500"
                  >
                    {formatDate(point.date)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center justify-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${config.color}`} />
            <span className="text-sm text-gray-600">{config.label} ({config.unit})</span>
          </div>
          {targets && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-0.5 bg-red-500" style={{ borderTop: '2px dashed #ef4444' }} />
              <span className="text-sm text-gray-600">Target</span>
            </div>
          )}
        </div>

        {/* Data points info */}
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-500">
            Showing {sortedData.length} day{sortedData.length !== 1 ? 's' : ''} of data
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
