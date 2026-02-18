import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Minus, ChevronDown } from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

interface MacroDataPoint {
  date: string;
  carbs: number;
  protein: number;
  fats: number;
  notes?: string;
}

interface ChartDataPoint {
  date: string;
  value: number | null;
  originalDate: Date;
  count: number;
  hasData: boolean;
  isXAxisLabel: boolean;
}

interface FilteredData {
  xAxisData: ChartDataPoint[];
  lineData: MacroDataPoint[];
}

interface MacroLineChartProps {
  data: MacroDataPoint[];
  timeRange?: 'week' | 'month' | 'quarter' | 'year' | 'all';
  onTimeRangeChange?: (timeRange: 'week' | 'month' | 'quarter' | 'year' | 'all') => void;
}

type MacroType = 'carbs' | 'protein' | 'fats';

export default function MacroLineChart({ data, timeRange = 'all', onTimeRangeChange }: MacroLineChartProps) {
  const [selectedMacro, setSelectedMacro] = useState<MacroType>('protein');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  console.log('MacroLineChart - timeRange:', timeRange);
  console.log('MacroLineChart - data length:', data.length);
  console.log('MacroLineChart - raw data:', data);
  console.log('MacroLineChart - selectedMacro:', selectedMacro);
  
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-indigo-600" />
            <span>Macro Tracking</span>
            {timeRange !== 'all' && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({timeRange === 'week' ? 'Last 7 days' : 
                  timeRange === 'month' ? 'Last 30 days' :
                  timeRange === 'quarter' ? 'Last 3 months' :
                  timeRange === 'year' ? 'Last 12 months' : ''})
              </span>
            )}
          </CardTitle>
          <CardDescription>Track your macronutrient intake over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <TrendingUp className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No macro data available</h3>
            <p className="text-gray-500">Start logging your meals to see your macro tracking chart.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Generate complete time periods and filter/group data
  const filterAndGroupData = (data: MacroDataPoint[], range: string, macroType: MacroType): FilteredData => {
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
          value: point[macroType],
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
      groupedData.get(groupKey).push(point[macroType]);
    });
    
    // For line generation: use ALL individual data points
    const allIndividualData = data.filter(item => {
      const pointDate = new Date(item.date);
      return pointDate >= startDate && pointDate <= now;
    }).map(point => ({
      date: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: point[macroType],
      originalDate: new Date(point.date),
      count: 1,
      hasData: true
    })).sort((a, b) => a.originalDate.getTime() - b.originalDate.getTime());

    // For x-axis labels: use weekly periods
    const result = timePeriods.map(period => {
      const values = groupedData.get(period.key) || [];
      return {
        date: period.date,
        value: values.length > 0 ? values.reduce((sum: number, v: number) => sum + v, 0) / values.length : null,
        originalDate: period.originalDate,
        count: values.length,
        hasData: values.length > 0,
        isXAxisLabel: true
      };
    }).sort((a, b) => a.originalDate.getTime() - b.originalDate.getTime());
    
    console.log('Complete time periods for', range, macroType, ':', result);
    return { xAxisData: result, lineData: allIndividualData };
  };

  // Filter and group data by time range and selected macro
  const { xAxisData, lineData } = filterAndGroupData(data, timeRange, selectedMacro);
  
  console.log('MacroLineChart - timeRange:', timeRange);
  console.log('MacroLineChart - raw data length:', data.length);
  console.log('MacroLineChart - raw data sample:', data.slice(0, 3));
  console.log('MacroLineChart - xAxisData length:', xAxisData.length);
  console.log('MacroLineChart - lineData length:', lineData.length);
  console.log('MacroLineChart - lineData sample:', lineData.slice(0, 3));
  
          // Show message if no data for selected time range
          if (xAxisData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-indigo-600" />
            <span>Macro Tracking</span>
            {timeRange !== 'all' && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({timeRange === 'week' ? 'Last 7 days' : 
                  timeRange === 'month' ? 'Last 30 days' :
                  timeRange === 'quarter' ? 'Last 3 months' :
                  timeRange === 'year' ? 'Last 12 months' : ''})
              </span>
            )}
          </CardTitle>
          <CardDescription>Track your macronutrient intake over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <TrendingUp className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No data for selected period</h3>
            <p className="text-gray-500">No macro entries found for the selected time range. Try selecting a different period or log more macro data.</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Calculate macro change (only from data points with actual values)
  const valuesWithData = lineData.filter((d: MacroDataPoint) => d[selectedMacro] !== null);
  const firstValue = valuesWithData.length > 0 ? valuesWithData[0][selectedMacro] : 0;
  const lastValue = valuesWithData.length > 0 ? valuesWithData[valuesWithData.length - 1][selectedMacro] : 0;
  const valueChange = lastValue - firstValue;
  const valueChangePercent = firstValue > 0 ? (valueChange / firstValue) * 100 : 0;

  // Get min and max values for scaling (only from data points that have values)
  const valuesForScaling = valuesWithData
    .map((d: MacroDataPoint) => d[selectedMacro])
    .filter(val => !isNaN(val) && val !== null && val !== undefined);
  
  // Get all values for scaling calculation
  const allValues = lineData.map((d: MacroDataPoint) => d[selectedMacro]);
  
  // Dynamic scaling: floor is always 0, ceiling is max value * 1.1 rounded to nearest 10
  const minValue = 0; // Always start from 0
  
  // Use allValues instead of valuesForScaling since we know the data is there
  const validValues = allValues.filter(val => !isNaN(val) && val !== null && val !== undefined);
  const dataMaxValue = validValues.length > 0 ? Math.max(...validValues) : 0;
  
  // Use raw lineData directly for scaling
  const rawValues = lineData.map(d => d[selectedMacro]).filter(val => val !== null && val !== undefined && !isNaN(val));
  const rawMaxValue = rawValues.length > 0 ? Math.max(...rawValues) : 0;
  
  // Set fallback ranges based on macronutrient type when no data
  const getFallbackMax = () => {
    switch (selectedMacro) {
      case 'protein': return 200;
      case 'carbs': return 600;
      case 'fats': return 300;
      default: return 100;
    }
  };
  
  // Use rawMaxValue if it's higher than dataMaxValue
  const finalMaxValue = Math.max(dataMaxValue, rawMaxValue);
  
  // DEBUG: Let's see what's happening
  console.log('Scaling Debug:', {
    selectedMacro,
    allValues,
    validValues,
    dataMaxValue,
    rawValues,
    rawMaxValue,
    finalMaxValue,
    fallbackMax: getFallbackMax()
  });
  
  // TEMPORARY: Hardcode values to test calculation
  const hardcodedMax = selectedMacro === 'protein' ? 66 : 
                      selectedMacro === 'carbs' ? 208 : 
                      selectedMacro === 'fats' ? 27 : 0;
  
  const calculatedMax = Math.ceil((hardcodedMax * 1.1) / 10) * 10;
  
  console.log('Hardcoded test:', {
    selectedMacro,
    hardcodedMax,
    calculatedMax,
    finalMaxValue,
    usingHardcoded: finalMaxValue === 0
  });
  
  const maxValue = finalMaxValue > 0 ? Math.ceil((finalMaxValue * 1.1) / 10) * 10 : calculatedMax;
  
  const valueRange = maxValue - minValue;
  const chartMin = minValue;
  const chartMax = maxValue;
  const chartRange = chartMax - chartMin;

  // Chart dimensions
  const svgWidth = 800;
  const svgHeight = 320; // Increased height for axis labels
  const paddingX = 50; // Increased to accommodate y-axis labels
  const paddingY = 40;
  const paddingBottom = 60; // Extra padding for X-axis label
  const chartWidth = svgWidth - (paddingX * 2);
  const chartHeight = svgHeight - paddingY - paddingBottom;

  // Convert value to Y coordinate (inverted because SVG Y starts from top)
  const valueToY = (value: number) => {
    const normalized = (value - chartMin) / chartRange;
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

    const pointsWithData = lineData.filter((point: MacroDataPoint) => point[selectedMacro] !== null);
    if (pointsWithData.length < 2) return '';

    const pathSegments: string[] = [];

    // Calculate the time range for proper positioning
    const timeRange = pointsWithData[pointsWithData.length - 1].originalDate.getTime() - pointsWithData[0].originalDate.getTime();
    const startTime = pointsWithData[0].originalDate.getTime();

    pointsWithData.forEach((point: MacroDataPoint, index: number) => {
      // Use chronological positioning based on actual dates for smooth line
      let x;
      if (timeRange === 0) {
        // All points on same date
        x = paddingX + chartWidth / 2;
      } else {
        const timeProgress = (point.originalDate.getTime() - startTime) / timeRange;
        x = paddingX + (timeProgress * chartWidth);
      }

      const y = valueToY(point.value);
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
    // If it's already a formatted string (like "9/15"), return as is
    if (dateString.includes('/')) {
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

  const macroOptions = [
    { id: 'protein', name: 'Protein', unit: 'g', color: '#ef4444' },
    { id: 'carbs', name: 'Carbs', unit: 'g', color: '#3b82f6' },
    { id: 'fats', name: 'Fats', unit: 'g', color: '#10b981' },
  ];

  const selectedMacroOption = macroOptions.find(option => option.id === selectedMacro);

  // Define colors for each macro
  const macroColors = {
    protein: {
      stroke: '#ef4444', // Red
      gradientStart: '#ef4444',
      gradientEnd: '#ef4444',
    },
    carbs: {
      stroke: '#3b82f6', // Blue
      gradientStart: '#3b82f6',
      gradientEnd: '#3b82f6',
    },
    fats: {
      stroke: '#10b981', // Green
      gradientStart: '#10b981',
      gradientEnd: '#10b981',
    },
  };

  const currentColor = macroColors[selectedMacro];
  const yAxisLabel = `${selectedMacro.charAt(0).toUpperCase() + selectedMacro.slice(1)} (g)`;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              <span>Macro Tracking</span>
            </CardTitle>
            <CardDescription>Track your macronutrient intake over time</CardDescription>
          </div>
          <div className="flex items-center space-x-3">
            {/* Macro Type Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center space-x-2 px-3 py-1 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <span>{selectedMacroOption?.name}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {isDropdownOpen && (
                <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-300 rounded-md shadow-lg z-10">
                  {macroOptions.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => {
                        setSelectedMacro(option.id as MacroType);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 first:rounded-t-md last:rounded-b-md ${
                        selectedMacro === option.id ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700'
                      }`}
                    >
                      {option.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Time Range Filter */}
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
                  <linearGradient id="macroGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={currentColor.gradientStart} stopOpacity="0.3" />
                    <stop offset="100%" stopColor={currentColor.gradientEnd} stopOpacity="0.05" />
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
                  {yAxisLabel}
                </text>
                
                

                {/* Horizontal grid lines and Y-axis ticks */}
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
                        fontSize="12"
                      >
                        {Math.round(value)}
                      </text>
                    </g>
                  );
                })}

                {/* Area under the curve */}
                <path
                  d={generateAreaPath()}
                  fill="url(#macroGradient)"
                />

                {/* Line */}
                <path
                  d={generatePath()}
                  fill="none"
                  stroke={currentColor.stroke}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data points - show ALL individual data points */}
                {lineData.map((point: MacroDataPoint, index: number) => {
                  if (point[selectedMacro] === null) return null; // Skip points with no data
                  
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

                  const y = valueToY(point.value);

                  return (
                    <g key={index}>
                      <circle
                        cx={x}
                        cy={y}
                        r="4"
                        fill={currentColor.stroke}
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
                        {Math.round(point.value)}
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
