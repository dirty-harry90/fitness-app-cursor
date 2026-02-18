import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

interface WeightDataPoint {
  date: string;
  weight: number;
  notes?: string;
}

interface ChartDataPoint {
  date: string;
  weight: number | null;
  originalDate: Date;
  count: number;
  hasData: boolean;
  isXAxisLabel: boolean;
}

interface FilteredData {
  xAxisData: ChartDataPoint[];
  lineData: WeightDataPoint[];
}

interface WeightLineChartProps {
  data: WeightDataPoint[];
  timeRange?: 'week' | 'month' | 'quarter' | 'year' | 'all';
  onTimeRangeChange?: (timeRange: 'week' | 'month' | 'quarter' | 'year' | 'all') => void;
}

export default function WeightLineChart({ data, timeRange = 'all', onTimeRangeChange }: WeightLineChartProps) {
  console.log('WeightLineChart - timeRange:', timeRange);
  console.log('WeightLineChart - data length:', data.length);
  console.log('WeightLineChart - raw data:', data);
  
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-indigo-600" />
            <span>Weight Progress</span>
            {timeRange !== 'all' && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({timeRange === 'week' ? 'Last 7 days' : 
                  timeRange === 'month' ? 'Last 30 days' :
                  timeRange === 'quarter' ? 'Last 3 months' :
                  timeRange === 'year' ? 'Last 12 months' : ''})
              </span>
            )}
          </CardTitle>
          <CardDescription>Track your weight loss journey over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <TrendingUp className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No weight data available</h3>
            <p className="text-gray-500">Start logging your weight to see your progress chart.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Generate complete time periods and filter/group data
  const filterAndGroupData = (data: WeightDataPoint[], range: string): FilteredData => {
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
          weight: point.weight,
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
      groupedData.get(groupKey).push(point.weight);
    });
    
            // For line generation: use ALL individual data points
            const allIndividualData = data.filter(item => {
              const pointDate = new Date(item.date);
              return pointDate >= startDate && pointDate <= now;
            }).map(point => ({
              date: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              weight: point.weight,
              originalDate: new Date(point.date),
              count: 1,
              hasData: true
            })).sort((a, b) => a.originalDate.getTime() - b.originalDate.getTime());

            // For x-axis labels: use weekly periods
            const result = timePeriods.map(period => {
              const weights = groupedData.get(period.key) || [];
              return {
                date: period.date,
                weight: weights.length > 0 ? weights.reduce((sum: number, w: number) => sum + w, 0) / weights.length : null,
                originalDate: period.originalDate,
                count: weights.length,
                hasData: weights.length > 0,
                isXAxisLabel: true
              };
            }).sort((a, b) => a.originalDate.getTime() - b.originalDate.getTime());
    
    console.log('Complete time periods for', range, ':', result);
    return { xAxisData: result, lineData: allIndividualData };
  };

          // Filter and group data by time range
          const { xAxisData, lineData } = filterAndGroupData(data, timeRange);
  
          console.log('WeightLineChart - timeRange:', timeRange);
          console.log('WeightLineChart - raw data:', data);
          console.log('WeightLineChart - xAxisData:', xAxisData);
          console.log('WeightLineChart - lineData:', lineData);
  
          // Show message if no data for selected time range
          if (xAxisData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-indigo-600" />
            <span>Weight Progress</span>
            {timeRange !== 'all' && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({timeRange === 'week' ? 'Last 7 days' : 
                  timeRange === 'month' ? 'Last 30 days' :
                  timeRange === 'quarter' ? 'Last 3 months' :
                  timeRange === 'year' ? 'Last 12 months' : ''})
              </span>
            )}
          </CardTitle>
          <CardDescription>Track your weight loss journey over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <TrendingUp className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No data for selected period</h3>
            <p className="text-gray-500">No weight entries found for the selected time range. Try selecting a different period or log more weight data.</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
          // Calculate weight change (only from data points with actual weight)
          const weightsWithData = lineData.filter((d: WeightDataPoint) => d.weight !== null);
          const firstWeight = weightsWithData.length > 0 ? weightsWithData[0].weight! : 0;
          const lastWeight = weightsWithData.length > 0 ? weightsWithData[weightsWithData.length - 1].weight! : 0;
          const weightChange = lastWeight - firstWeight;
          const weightChangePercent = firstWeight > 0 ? (weightChange / firstWeight) * 100 : 0;

          // Get min and max weights for scaling (only from data points that have weight)
          const weightsForScaling = weightsWithData.map((d: WeightDataPoint) => d.weight!);
  const minWeight = weightsForScaling.length > 0 ? Math.min(...weightsForScaling) : 70;
  const maxWeight = weightsForScaling.length > 0 ? Math.max(...weightsForScaling) : 75;
  const weightRange = maxWeight - minWeight;
  const padding = Math.max(weightRange * 0.1, 0.5); // At least 0.5kg padding
  const chartMin = minWeight - padding;
  const chartMax = maxWeight + padding;
  const chartRange = chartMax - chartMin;

  // Chart dimensions
  const svgWidth = 800;
  const svgHeight = 320; // Increased height for axis labels
  const paddingX = 10; // Reduced to 10px from left boundary to Y-axis label
  const paddingY = 40;
  const paddingBottom = 60; // Extra padding for X-axis label
  const chartWidth = svgWidth - (paddingX * 2);
  const chartHeight = svgHeight - paddingY - paddingBottom;

  // Convert weight to Y coordinate (inverted because SVG Y starts from top)
  const weightToY = (weight: number) => {
    const normalized = (weight - chartMin) / chartRange;
    return paddingY + chartHeight - (normalized * chartHeight);
  };

          // Convert index to X coordinate - handle multiple points per week
          const indexToX = (index: number, totalPoints: number) => {
            if (totalPoints === 1) return paddingX + chartWidth / 2;
            return paddingX + (index / (totalPoints - 1)) * chartWidth;
          };

          // Create week positions from xAxisData
          const weekKeys = xAxisData.map((point: ChartDataPoint) => point.date);
          const weekPositions = new Map();
          weekKeys.forEach((weekKey: string, weekIndex: number) => {
            const x = weekKeys.length === 1 
              ? paddingX + chartWidth / 2 
              : paddingX + (weekIndex / (weekKeys.length - 1)) * chartWidth;
            weekPositions.set(weekKey, x);
          });

          // Generate path for the line (connecting ALL individual data points chronologically)
          const generatePath = () => {
            if (lineData.length < 2) return '';

            const pointsWithData = lineData.filter((point: WeightDataPoint) => point.weight !== null);
            if (pointsWithData.length < 2) return '';

            const pathSegments: string[] = [];

            // Calculate the time range for proper positioning
            const timeRange = pointsWithData[pointsWithData.length - 1].originalDate.getTime() - pointsWithData[0].originalDate.getTime();
            const startTime = pointsWithData[0].originalDate.getTime();

            pointsWithData.forEach((point: WeightDataPoint, index: number) => {
              // Use chronological positioning based on actual dates for smooth line
              let x;
              if (timeRange === 0) {
                // All points on same date
                x = paddingX + chartWidth / 2;
              } else {
                const timeProgress = (point.originalDate.getTime() - startTime) / timeRange;
                x = paddingX + (timeProgress * chartWidth);
              }

              const y = weightToY(point.weight);
              pathSegments.push(`${index === 0 ? 'M' : 'L'} ${x} ${y}`);
            });

            return pathSegments.join(' ');
          };

          // Generate area path (fill under the line)
          const generateAreaPath = () => {
            if (lineData.length < 2) return '';
            
            const linePath = generatePath();
            const firstPoint = `M ${paddingX} ${paddingY + chartHeight}`;
            const lastPoint = `L ${paddingX + chartWidth} ${paddingY + chartHeight} Z`;
            
            return `${firstPoint} ${linePath} ${lastPoint}`;
          };

  // Format date for display - handle both date strings and pre-formatted strings
  const formatDate = (dateString: string) => {
    // If it's already a formatted string (like "9/15-9/21"), return as is
    if (dateString.includes('-') && dateString.includes('/')) {
      return dateString;
    }
    
    // If it's a date string, format it
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString; // Return original if invalid
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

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
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              <span>Weight Progress</span>
            </CardTitle>
            <CardDescription>Track your weight loss journey over time</CardDescription>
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
        {/* Chart as a separate tile within this tile */}
        <Card className="bg-gray-50">
          <CardContent className="p-4">
            {/* Chart */}
            <div className="relative">
          <svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="overflow-visible">
            <defs>
              <linearGradient id="weightGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            
            {/* Y-axis label */}
            <text
              x={-17}
              y={svgHeight / 2}
              textAnchor="middle"
              className="text-sm fill-gray-600 font-medium"
              transform={`rotate(-90, -17, ${svgHeight / 2})`}
            >
              Weight (kg)
            </text>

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
                    x={paddingX + 2}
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

                        {/* Data points - show ALL individual data points */}
                        {lineData.map((point: WeightDataPoint, index: number) => {
                          if (point.weight === null) return null; // Skip points with no data

                          // Calculate x position based on chronological time progression
                          const timeRange = lineData[lineData.length - 1].originalDate.getTime() - lineData[0].originalDate.getTime();
                          const startTime = lineData[0].originalDate.getTime();
                          let x;
                          if (timeRange === 0) {
                            x = paddingX + chartWidth / 2;
                          } else {
                            const timeProgress = (point.originalDate.getTime() - startTime) / timeRange;
                            x = paddingX + (timeProgress * chartWidth);
                          }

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

                        {/* X-axis labels - show only unique weeks */}
                        {weekKeys.map((weekKey: string, weekIndex: number) => {
                          const x = weekPositions.get(weekKey);
                          return (
                            <text
                              key={weekKey}
                              x={x}
                              y={svgHeight - 25}
                              textAnchor="middle"
                              className="text-xs fill-gray-500"
                            >
                              {formatDate(weekKey)}
                            </text>
                          );
                        })}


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

      </CardContent>
    </Card>
  );
}
