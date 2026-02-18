import React from 'react';
import { TrendingUp, TrendingDown, Minus, BarChart3 } from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

interface CalorieDataPoint {
  date: string;
  calories: number;
  notes?: string;
}

interface ChartDataPoint {
  date: string;
  calories: number | null;
  originalDate: Date;
  count: number;
  hasData: boolean;
}

interface CalorieBarChartProps {
  data: CalorieDataPoint[];
  timeRange?: 'week' | 'month' | 'quarter' | 'year' | 'all';
  onTimeRangeChange?: (timeRange: 'week' | 'month' | 'quarter' | 'year' | 'all') => void;
}

export default function CalorieBarChart({ data, timeRange = 'all', onTimeRangeChange }: CalorieBarChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-indigo-600" />
            <span>Calorie Tracking</span>
            {timeRange !== 'all' && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({timeRange === 'week' ? 'Last 7 days' : 
                  timeRange === 'month' ? 'Last 30 days' :
                  timeRange === 'quarter' ? 'Last 3 months' :
                  timeRange === 'year' ? 'Last 12 months' : ''})
              </span>
            )}
          </CardTitle>
          <CardDescription>Track your calorie intake over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No calorie data available</h3>
            <p className="text-gray-500">Start logging your meals to see your calorie progress chart.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Generate complete time periods and filter/group data
  const filterAndGroupData = (data: CalorieDataPoint[], range: string): ChartDataPoint[] => {
    const now = new Date();
    const startDate = new Date();
    
    // Set start date based on range
    switch (range) {
      case 'week':
        startDate.setDate(now.getDate() - 6); // Last 7 days (including today)
        break;
      case 'month':
        startDate.setDate(now.getDate() - 27); // Last 28 days (4 weeks)
        break;
      case 'quarter':
        startDate.setDate(now.getDate() - 83); // Last 84 days (12 weeks)
        break;
      case 'year':
        startDate.setMonth(now.getMonth() - 11); // Last 12 months
        break;
      default:
        startDate.setFullYear(now.getFullYear() - 10); // Show all data
        break;
    }
    
    // Generate all time periods for the range
    const timePeriods: { key: string; date: string; originalDate: Date }[] = [];
    const current = new Date(startDate);
    
    switch (range) {
      case 'week':
        // Generate 7 days
        for (let i = 0; i < 7; i++) {
          const periodDate = new Date(current);
          periodDate.setDate(current.getDate() + i);
          timePeriods.push({
            key: periodDate.toISOString().split('T')[0],
            date: periodDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            originalDate: new Date(periodDate)
          });
        }
        break;
      case 'month':
        // Generate 4 weeks starting from previous Sunday
        for (let i = 0; i < 4; i++) {
          const weekStart = new Date(current);
          // Find the previous Sunday of the week
          const dayOfWeek = weekStart.getDay();
          const daysToSunday = dayOfWeek === 0 ? 0 : -dayOfWeek; // If Sunday=0, if other day, go back to previous Sunday
          weekStart.setDate(weekStart.getDate() + daysToSunday + (i * 7));
          
          timePeriods.push({
            key: weekStart.toISOString().split('T')[0],
            date: `${weekStart.getMonth() + 1}/${weekStart.getDate()}`,
            originalDate: new Date(weekStart)
          });
        }
        break;
      case 'quarter':
        // Generate 12 weeks starting from previous Sunday
        for (let i = 0; i < 12; i++) {
          const weekStart = new Date(current);
          // Find the previous Sunday of the week
          const dayOfWeek = weekStart.getDay();
          const daysToSunday = dayOfWeek === 0 ? 0 : -dayOfWeek; // If Sunday=0, if other day, go back to previous Sunday
          weekStart.setDate(weekStart.getDate() + daysToSunday + (i * 7));
          
          timePeriods.push({
            key: weekStart.toISOString().split('T')[0],
            date: `${weekStart.getMonth() + 1}/${weekStart.getDate()}`,
            originalDate: new Date(weekStart)
          });
        }
        break;
      case 'year':
        // Generate 12 months
        for (let i = 0; i < 12; i++) {
          const monthDate = new Date(current);
          monthDate.setMonth(current.getMonth() + i);
          timePeriods.push({
            key: `${monthDate.getFullYear()}-${monthDate.getMonth()}`,
            date: monthDate.toLocaleDateString('en-US', { month: 'short' }),
            originalDate: new Date(monthDate)
          });
        }
        break;
      default:
        // For 'all', just use the data as is
        const filteredData = data.filter(item => new Date(item.date) >= startDate);
        return filteredData.map(point => ({
          date: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          calories: point.calories,
          originalDate: new Date(point.date),
          count: 1
        })).sort((a, b) => a.originalDate.getTime() - b.originalDate.getTime());
    }
    
    // Group actual data by time periods
    const groupedData = new Map();
    
    data.forEach(point => {
      const pointDate = new Date(point.date);
      if (pointDate < startDate || pointDate > now) return; // Skip data outside range
      
      let groupKey: string;
      
      switch (range) {
        case 'week':
          groupKey = pointDate.toISOString().split('T')[0];
          break;
        case 'month':
        case 'quarter':
          const weekStart = new Date(pointDate);
          // Find the previous Sunday of the week for this data point
          const dayOfWeek = weekStart.getDay();
          const daysToSunday = dayOfWeek === 0 ? 0 : -dayOfWeek; // If Sunday=0, if other day, go back to previous Sunday
          weekStart.setDate(weekStart.getDate() + daysToSunday);
          groupKey = weekStart.toISOString().split('T')[0];
          break;
        case 'year':
          groupKey = `${pointDate.getFullYear()}-${pointDate.getMonth()}`;
          break;
        default:
          groupKey = pointDate.toISOString().split('T')[0];
          break;
      }
      
      if (!groupedData.has(groupKey)) {
        groupedData.set(groupKey, []);
      }
      groupedData.get(groupKey).push(point.calories);
    });
    
    // Create result with averages for each time period
    const result = timePeriods.map(period => {
      const calories = groupedData.get(period.key) || [];
      return {
        date: period.date,
        calories: calories.length > 0 ? calories.reduce((sum: number, c: number) => sum + c, 0) / calories.length : null,
        originalDate: period.originalDate,
        count: calories.length,
        hasData: calories.length > 0
      };
    }).sort((a, b) => a.originalDate.getTime() - b.originalDate.getTime());
    
    return result;
  };

  // Filter and group data by time range
  const chartData = filterAndGroupData(data, timeRange);
  
  // Show message if no data for selected time range
  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-indigo-600" />
            <span>Calorie Tracking</span>
            {timeRange !== 'all' && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({timeRange === 'week' ? 'Last 7 days' : 
                  timeRange === 'month' ? 'Last 30 days' :
                  timeRange === 'quarter' ? 'Last 3 months' :
                  timeRange === 'year' ? 'Last 12 months' : ''})
              </span>
            )}
          </CardTitle>
          <CardDescription>Track your calorie intake over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No data for selected period</h3>
            <p className="text-gray-500">No calorie entries found for the selected time range. Try selecting a different period or log more calorie data.</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Calculate calorie change (only from data points with actual calories)
  const caloriesWithData = chartData.filter((d: ChartDataPoint) => d.calories !== null);
  const firstCalories = caloriesWithData.length > 0 ? caloriesWithData[0].calories! : 0;
  const lastCalories = caloriesWithData.length > 0 ? caloriesWithData[caloriesWithData.length - 1].calories! : 0;
  const calorieChange = lastCalories - firstCalories;
  const calorieChangePercent = firstCalories > 0 ? (calorieChange / firstCalories) * 100 : 0;

  // Get min and max calories for scaling (only from data points that have calories)
  const caloriesForScaling = caloriesWithData.map((d: ChartDataPoint) => d.calories!);
  const minCalories = caloriesForScaling.length > 0 ? Math.min(...caloriesForScaling) : 1500;
  const maxCalories = caloriesForScaling.length > 0 ? Math.max(...caloriesForScaling) : 2500;
  const calorieRange = maxCalories - minCalories;
  const padding = Math.max(calorieRange * 0.1, 50); // At least 50 cal padding
  const chartMin = minCalories - padding;
  const chartMax = maxCalories + padding;
  const chartRange = chartMax - chartMin;

  // Chart dimensions
  const svgWidth = 800;
  const svgHeight = 320;
  const paddingX = 60;
  const paddingY = 40;
  const paddingBottom = 60;
  const chartWidth = svgWidth - (paddingX * 2);
  const chartHeight = svgHeight - paddingY - paddingBottom;

  // Calculate bar dimensions
  const barWidth = chartWidth / chartData.length * 0.8;
  const barSpacing = chartWidth / chartData.length * 0.2;

  // Convert calories to Y coordinate (inverted because SVG Y starts from top)
  const caloriesToY = (calories: number) => {
    const normalized = (calories - chartMin) / chartRange;
    return paddingY + chartHeight - (normalized * chartHeight);
  };

  // Convert index to X coordinate
  const indexToX = (index: number) => {
    return paddingX + (index * (barWidth + barSpacing)) + (barSpacing / 2);
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    // If it's already a formatted string (like "9/15"), return as is
    if (dateString.includes('/') && !dateString.includes('-')) {
      return dateString;
    }
    
    // If it's a date string, format it
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString; // Return original if invalid
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Calculate averages for summary
  const avgCalories = caloriesWithData.length > 0 
    ? caloriesWithData.reduce((sum: number, d: ChartDataPoint) => sum + d.calories!, 0) / caloriesWithData.length
    : 0;
  const totalCalories = caloriesWithData.reduce((sum: number, d: ChartDataPoint) => sum + d.calories!, 0);

  const timeRanges = [
    { id: 'week', name: 'This Week' },
    { id: 'month', name: 'This Month' },
    { id: 'quarter', name: 'This Quarter' },
    { id: 'year', name: 'This Year' },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              <span>Calorie Tracking</span>
            </CardTitle>
            <CardDescription>Track your calorie intake over time</CardDescription>
          </div>
          {onTimeRangeChange && (
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
              {timeRanges.map((range) => (
                <button
                  key={range.id}
                  onClick={() => onTimeRangeChange(range.id as 'week' | 'month' | 'quarter' | 'year' | 'all')}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    timeRange === range.id
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {range.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {timeRange === 'week' || timeRange === 'all' ? totalCalories.toFixed(0) : avgCalories.toFixed(0)}
            </div>
            <div className="text-sm text-gray-500">
              {timeRange === 'week' || timeRange === 'all' ? 'Total Calories' : 'Avg Calories'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{maxCalories.toFixed(0)}</div>
            <div className="text-sm text-gray-500">Highest Day</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{minCalories.toFixed(0)}</div>
            <div className="text-sm text-gray-500">Lowest Day</div>
          </div>
        </div>

        {/* Chart as a separate tile within this tile */}
        <Card className="bg-gray-50">
          <CardContent className="p-4">
            {/* Chart */}
            <div className="relative">
              <svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="overflow-visible">
                <defs>
                  <linearGradient id="calorieBarGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.3" />
                  </linearGradient>
                </defs>
                
                {/* Y-axis label */}
                <text
                  x={20}
                  y={svgHeight / 2}
                  textAnchor="middle"
                  className="text-sm fill-gray-600 font-medium"
                  transform={`rotate(-90, 20, ${svgHeight / 2})`}
                >
                  Calories (cal)
                </text>

                {/* Horizontal grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = paddingY + (ratio * chartHeight);
                  const calories = chartMax - (ratio * chartRange);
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
                        {Math.round(calories)}
                      </text>
                    </g>
                  );
                })}

                {/* Bars */}
                {chartData.map((point, index) => {
                  if (point.calories === null) return null; // Skip points with no data
                  
                  const x = indexToX(index);
                  const barHeight = chartHeight - (caloriesToY(point.calories) - paddingY);
                  const y = caloriesToY(point.calories);

                  return (
                    <g key={index}>
                      {/* Bar */}
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        fill="url(#calorieBarGradient)"
                        className="hover:opacity-100 transition-opacity cursor-pointer"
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
                        {Math.round(point.calories)}
                      </text>
                    </g>
                  );
                })}

                {/* X-axis labels */}
                {chartData.map((point, index) => (
                  <text
                    key={index}
                    x={indexToX(index) + barWidth / 2}
                    y={svgHeight - 25}
                    textAnchor="middle"
                    className="text-xs fill-gray-500"
                  >
                    {formatDate(point.date)}
                  </text>
                ))}

                {/* X-axis label */}
                <text
                  x={svgWidth / 2}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  className="text-sm fill-gray-600 font-medium"
                >
                  {timeRange === 'week' ? 'This Week' :
                   timeRange === 'month' ? 'This Month' :
                   timeRange === 'quarter' ? 'This Quarter' :
                   timeRange === 'year' ? 'This Year' :
                   'All Time'}
                </text>
              </svg>
            </div>
          </CardContent>
        </Card>

        {/* Data points info */}
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-500">
            Showing {caloriesWithData.length} day{caloriesWithData.length !== 1 ? 's' : ''} with calorie data
          </p>
          {calorieChangePercent !== 0 && (
            <div className="flex items-center justify-center space-x-1 mt-2">
              {calorieChange > 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : calorieChange < 0 ? (
                <TrendingDown className="h-4 w-4 text-red-500" />
              ) : (
                <Minus className="h-4 w-4 text-gray-500" />
              )}
              <span className={`text-sm ${
                calorieChange > 0 ? 'text-green-600' : 
                calorieChange < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {calorieChange > 0 ? '+' : ''}{calorieChange.toFixed(0)} cal 
                ({calorieChangePercent > 0 ? '+' : ''}{calorieChangePercent.toFixed(1)}%)
                {timeRange === 'week' ? ' this week' : 
                 timeRange === 'month' ? ' this month' : 
                 timeRange === 'quarter' ? ' this quarter' : 
                 timeRange === 'year' ? ' this year' : ''}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

