import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Calendar,
  BarChart3
} from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface WeightDataPoint {
  date: string;
  weight: number;
  notes?: string;
}

interface WeightChartProps {
  data: WeightDataPoint[];
  viewMode: 'day' | 'week' | 'month';
  onViewModeChange: (mode: 'day' | 'week' | 'month') => void;
}

export default function WeightChart({ data, viewMode, onViewModeChange }: WeightChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-indigo-600" />
            <span>Weight Progress</span>
          </CardTitle>
          <CardDescription>Track your weight loss journey over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No weight data available</h3>
            <p className="text-gray-500">Start logging your weight to see your progress chart.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Sort data by date
  const sortedData = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Calculate weight change
  const firstWeight = sortedData[0]?.weight || 0;
  const lastWeight = sortedData[sortedData.length - 1]?.weight || 0;
  const weightChange = lastWeight - firstWeight;
  const weightChangePercent = firstWeight > 0 ? (weightChange / firstWeight) * 100 : 0;

  // Get min and max weights for scaling
  const weights = sortedData.map(d => d.weight);
  const minWeight = Math.min(...weights);
  const maxWeight = Math.max(...weights);
  const weightRange = maxWeight - minWeight;
  const padding = weightRange * 0.1; // 10% padding
  const chartMin = minWeight - padding;
  const chartMax = maxWeight + padding;
  const chartRange = chartMax - chartMin;

  // Format dates based on view mode
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    switch (viewMode) {
      case 'day':
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      case 'week':
        return `Week ${Math.ceil(date.getDate() / 7)}`;
      case 'month':
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      default:
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  // Group data by view mode
  const groupData = () => {
    if (viewMode === 'day') return sortedData;
    
    const grouped = new Map();
    
    sortedData.forEach(point => {
      const date = new Date(point.date);
      let key: string;
      
      if (viewMode === 'week') {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else { // month
        key = `${date.getFullYear()}-${date.getMonth()}`;
      }
      
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key).push(point);
    });
    
    return Array.from(grouped.entries()).map(([key, points]) => {
      const avgWeight = points.reduce((sum: number, p: any) => sum + p.weight, 0) / points.length;
      const latestDate = points[points.length - 1].date;
      return {
        date: latestDate,
        weight: avgWeight,
        count: points.length
      };
    });
  };

  const chartData = groupData();

  // Calculate SVG dimensions
  const svgWidth = 800;
  const svgHeight = 300;
  const paddingX = 60;
  const paddingY = 40;
  const chartWidth = svgWidth - (paddingX * 2);
  const chartHeight = svgHeight - (paddingY * 2);

  // Convert weight to Y coordinate
  const weightToY = (weight: number) => {
    const normalized = (weight - chartMin) / chartRange;
    return paddingY + chartHeight - (normalized * chartHeight);
  };

  // Convert index to X coordinate
  const indexToX = (index: number) => {
    return paddingX + (index / (chartData.length - 1)) * chartWidth;
  };

  // Generate path for the line
  const generatePath = () => {
    if (chartData.length < 2) return '';
    
    const points = chartData.map((point, index) => {
      const x = indexToX(index);
      const y = weightToY(point.weight);
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
    
    return points;
  };

  // Generate area path
  const generateAreaPath = () => {
    if (chartData.length < 2) return '';
    
    const linePath = generatePath();
    const firstPoint = `M ${paddingX} ${paddingY + chartHeight}`;
    const lastPoint = `L ${paddingX + chartWidth} ${paddingY + chartHeight} Z`;
    
    return `${firstPoint} ${linePath} ${lastPoint}`;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              <span>Weight Progress</span>
            </CardTitle>
            <CardDescription>Track your weight loss journey over time</CardDescription>
          </div>
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {(['day', 'week', 'month'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => onViewModeChange(mode)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  viewMode === mode
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{lastWeight.toFixed(1)} kg</div>
            <div className="text-sm text-gray-500">Current Weight</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold flex items-center justify-center space-x-1 ${
              weightChange < 0 ? 'text-green-600' : weightChange > 0 ? 'text-red-600' : 'text-gray-600'
            }`}>
              {weightChange < 0 ? <TrendingDown className="h-5 w-5" /> : 
               weightChange > 0 ? <TrendingUp className="h-5 w-5" /> : 
               <Minus className="h-5 w-5" />}
              <span>{Math.abs(weightChange).toFixed(1)} kg</span>
            </div>
            <div className="text-sm text-gray-500">
              {weightChange < 0 ? 'Weight Lost' : weightChange > 0 ? 'Weight Gained' : 'No Change'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{firstWeight.toFixed(1)} kg</div>
            <div className="text-sm text-gray-500">Starting Weight</div>
          </div>
        </div>

        {/* Chart */}
        <div className="relative">
          <svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="overflow-visible">
            {/* Grid lines */}
            <defs>
              <linearGradient id="weightGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = paddingY + (ratio * chartHeight);
              const weight = chartMax - (ratio * chartRange);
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
                    {weight.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Area under the curve */}
            <path
              d={generateAreaPath()}
              fill="url(#weightGradient)"
            />

            {/* Line */}
            <path
              d={generatePath()}
              fill="none"
              stroke="#6366f1"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data points */}
            {chartData.map((point, index) => {
              const x = indexToX(index);
              const y = weightToY(point.weight);
              return (
                <g key={index}>
                  <circle
                    cx={x}
                    cy={y}
                    r="4"
                    fill="#6366f1"
                    stroke="white"
                    strokeWidth="2"
                    className="hover:r-6 transition-all cursor-pointer"
                  />
                  <text
                    x={x}
                    y={y - 10}
                    textAnchor="middle"
                    className="text-xs fill-gray-600 font-medium"
                  >
                    {point.weight.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* X-axis labels */}
            {chartData.map((point, index) => {
              const x = indexToX(index);
              return (
                <text
                  key={index}
                  x={x}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  className="text-xs fill-gray-500"
                >
                  {formatDate(point.date)}
                </text>
              );
            })}
          </svg>
        </div>

        {/* Data points info */}
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-500">
            Showing {chartData.length} data point{chartData.length !== 1 ? 's' : ''} 
            {viewMode !== 'day' && ` (averaged by ${viewMode})`}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
