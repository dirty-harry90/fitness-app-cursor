import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Flame, 
  Clock,
  Calendar,
  Download,
  Filter,
  Scale
} from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import WeightLineChart from '@/components/WeightLineChart';
import CalorieBarChart from '@/components/CalorieBarChart';
import MacroLineChart from '@/components/MacroLineChart';
import { useWeightLogStore, useMealLogStore, useCalorieLogStore, useMacroLogStore } from '@/types/store';

// Simple formatNumber function to avoid import issues
const formatNumber = (num: number, decimals: number = 0): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
};

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('week');
  const [selectedMetric, setSelectedMetric] = useState('calories');
  
  // Get real data from stores
  const { weightLogs, getLatestWeightLog, getWeightChange } = useWeightLogStore();
  const { mealLogs } = useMealLogStore();
  const { calorieLogs, getLatestCalorieLog, getCalorieChange } = useCalorieLogStore();
  const { macroLogs, getLatestMacroLog, getMacroChange } = useMacroLogStore();

  // Calculate real statistics from weight logs and meal logs
  const latestWeight = getLatestWeightLog();
  const currentWeight = latestWeight?.weight || 0;
  const startingWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : currentWeight;
  const weightLoss = startingWeight - currentWeight;
  const goalWeight = 65.0;

  // Calculate real statistics from meal logs
  const calculateMealStats = () => {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    // Filter meal logs for the past week
    const recentMeals = mealLogs.filter(meal => {
      const mealDate = new Date(meal.date);
      return mealDate >= weekAgo && mealDate <= today;
    });

    // Calculate totals
    const totalCaloriesConsumed = recentMeals.reduce((sum, meal) => {
      return sum + (meal.recipe.calories * meal.servings);
    }, 0);

    const totalProtein = recentMeals.reduce((sum, meal) => {
      return sum + (meal.recipe.protein * meal.servings);
    }, 0);

    const totalCarbs = recentMeals.reduce((sum, meal) => {
      return sum + (meal.recipe.carbs * meal.servings);
    }, 0);

    const totalFat = recentMeals.reduce((sum, meal) => {
      return sum + (meal.recipe.fat * meal.servings);
    }, 0);

    const uniqueDays = new Set(recentMeals.map(meal => 
      new Date(meal.date).toDateString()
    )).size;

    return {
      totalCaloriesConsumed: Math.round(totalCaloriesConsumed),
      totalProtein: Math.round(totalProtein),
      totalCarbs: Math.round(totalCarbs),
      totalFat: Math.round(totalFat),
      averageProtein: uniqueDays > 0 ? Math.round(totalProtein / uniqueDays) : 0,
      averageCarbs: uniqueDays > 0 ? Math.round(totalCarbs / uniqueDays) : 0,
      averageFat: uniqueDays > 0 ? Math.round(totalFat / uniqueDays) : 0,
      averageMealsPerDay: uniqueDays > 0 ? Math.round((recentMeals.length / uniqueDays) * 10) / 10 : 0,
      mealsLogged: recentMeals.length,
      daysLogged: uniqueDays,
      totalCaloriesBurned: 2100, // Still mock data
      totalWorkoutTime: 420, // Still mock data
      averageWorkoutsPerDay: 1.1, // Still mock data
      goalCalories: 15400,
      goalProtein: 140,
      goalCarbs: 200,
      goalFat: 70,
      currentWeight,
      startingWeight,
      weightLoss,
      goalWeight,
    };
  };

  const weeklyStats = calculateMealStats();

  // Calculate daily data from meal logs
  const calculateDailyData = () => {
    const today = new Date();
    const days = [];
    
    // Generate last 30 days to have more data points for the chart
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toLocaleDateString('en-CA'); // Use local date string
      
      // Filter meals for this day
      const dayMeals = mealLogs.filter(meal => {
        const mealDate = new Date(meal.date).toLocaleDateString('en-CA');
        return mealDate === dateStr;
      });

      // Calculate totals for this day
      const caloriesConsumed = dayMeals.reduce((sum, meal) => {
        const calories = meal.recipe.calories || 0;
        const servings = meal.servings || 0;
        return sum + (calories * servings);
      }, 0);

      const protein = dayMeals.reduce((sum, meal) => {
        const protein = meal.recipe.protein || 0;
        const servings = meal.servings || 0;
        return sum + (protein * servings);
      }, 0);

      const carbs = dayMeals.reduce((sum, meal) => {
        const carbs = meal.recipe.carbs || 0;
        const servings = meal.servings || 0;
        return sum + (carbs * servings);
      }, 0);

      const fat = dayMeals.reduce((sum, meal) => {
        const fat = meal.recipe.fat || 0;
        const servings = meal.servings || 0;
        return sum + (fat * servings);
      }, 0);

      // Get weight for this day (closest weight log)
      const dayWeight = weightLogs.find(log => {
        const logDate = new Date(log.date).toLocaleDateString('en-CA');
        return logDate === dateStr;
      })?.weight || (weightLogs.length > 0 ? weightLogs[0].weight : 0);

      days.push({
        date: dateStr,
        caloriesConsumed: Math.round(caloriesConsumed) || 0,
        caloriesBurned: 300, // Mock data
        protein: Math.round(protein) || 0,
        carbs: Math.round(carbs) || 0,
        fat: Math.round(fat) || 0,
        workouts: 1, // Mock data
        weight: dayWeight || 0,
        mealsLogged: dayMeals.length
      });
    }

    // Ensure we always have at least some data points
    if (days.length === 0) {
      // If no data, create a few empty data points
      const today = new Date();
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
        days.push({
          date: date.toISOString().split('T')[0],
          caloriesConsumed: 0,
          caloriesBurned: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          workouts: 0,
          weight: 0,
          mealsLogged: 0
        });
      }
    }
    
    return days;
  };

  const dailyData = calculateDailyData();

  const timeRanges = [
    { id: 'week', name: 'This Week' },
    { id: 'month', name: 'This Month' },
    { id: 'quarter', name: 'This Quarter' },
    { id: 'year', name: 'This Year' },
  ];

  const metrics = [
    { id: 'calories', name: 'Calories', unit: 'cal' },
    { id: 'protein', name: 'Protein', unit: 'g' },
    { id: 'carbs', name: 'Carbs', unit: 'g' },
    { id: 'fat', name: 'Fat', unit: 'g' },
    { id: 'workouts', name: 'Workouts', unit: 'sessions' },
    { id: 'weight', name: 'Weight', unit: 'kg' },
  ];

  const getProgressPercentage = (current: number, goal: number) => {
    return Math.min((current / goal) * 100, 100);
  };

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (current < previous) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Target className="h-4 w-4 text-gray-500" />;
  };

  const getTrendColor = (current: number, previous: number) => {
    if (current > previous) return 'text-green-600';
    if (current < previous) return 'text-red-600';
    return 'text-gray-600';
  };


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600">Track your fitness progress and trends</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      {/* Weekly Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Calories This Week</p>
                <p className="text-2xl font-bold text-blue-600">{weeklyStats.totalCaloriesConsumed}</p>
              </div>
              <Flame className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Meals Logged</p>
                <p className="text-2xl font-bold text-green-600">{weeklyStats.mealsLogged}</p>
              </div>
              <Calendar className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Protein (g)</p>
                <p className="text-2xl font-bold text-purple-600">{weeklyStats.totalProtein}</p>
              </div>
              <Target className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Days Active</p>
                <p className="text-2xl font-bold text-orange-600">{weeklyStats.daysLogged}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weight Line Chart */}
      <WeightLineChart
        data={weightLogs.map(log => ({
          date: new Date(log.date).toISOString().split('T')[0],
          weight: log.weight,
          notes: log.notes || ''
        })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())}
        timeRange={timeRange as 'week' | 'month' | 'quarter' | 'year' | 'all'}
        onTimeRangeChange={(newTimeRange) => setTimeRange(newTimeRange)}
      />

      {/* Calorie Bar Chart */}
      <CalorieBarChart
        data={dailyData.map(day => ({
          date: day.date,
          calories: day.caloriesConsumed,
          notes: ''
        }))}
        timeRange={timeRange as 'week' | 'month' | 'quarter' | 'year' | 'all'}
        onTimeRangeChange={(newTimeRange) => setTimeRange(newTimeRange)}
      />

      {/* Macro Line Chart */}
      <MacroLineChart
        data={(() => {
          const mappedData = dailyData.map(day => ({
            date: day.date,
            carbs: day.carbs,
            protein: day.protein,
            fats: day.fat,
            notes: ''
          }));
          console.log('Analytics - dailyData:', dailyData.slice(0, 3));
          console.log('Analytics - mappedData for MacroLineChart:', mappedData.slice(0, 3));
          return mappedData;
        })()}
        timeRange={timeRange as 'week' | 'month' | 'quarter' | 'year' | 'all'}
        onTimeRangeChange={(newTimeRange) => setTimeRange(newTimeRange)}
      />

      {/* Weight Loss Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Scale className="h-5 w-5 text-indigo-600" />
            <span>Weight Loss Progress</span>
          </CardTitle>
          <CardDescription>Track your weight loss journey over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {currentWeight > 0 ? `${currentWeight.toFixed(1)} kg` : 'No data'}
              </div>
              <div className="text-sm text-gray-500">Current Weight</div>
            </div>
            <div className="text-center">
              <div className={`text-3xl font-bold ${weightLoss > 0 ? 'text-green-600' : weightLoss < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                {weightLoss > 0 ? `-${weightLoss.toFixed(1)} kg` : weightLoss < 0 ? `+${Math.abs(weightLoss).toFixed(1)} kg` : '0 kg'}
              </div>
              <div className="text-sm text-gray-500">Weight Change</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{weeklyStats.goalWeight} kg</div>
              <div className="text-sm text-gray-500">Goal Weight</div>
            </div>
          </div>
          <div className="mt-6">
            {currentWeight > 0 && startingWeight > goalWeight ? (
              <>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600">Progress to Goal</span>
                  <span className="font-medium">
                    {Math.round(((startingWeight - currentWeight) / (startingWeight - goalWeight)) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all"
                    style={{ 
                      width: `${Math.min(((startingWeight - currentWeight) / (startingWeight - goalWeight)) * 100, 100)}%` 
                    }}
                  />
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500">Log some weight data to see your progress towards your goal!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Calories Consumed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(weeklyStats.totalCaloriesConsumed)}
                </p>
                <p className="text-xs text-gray-500">
                  Goal: {formatNumber(weeklyStats.goalCalories)}
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Flame className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-600">Progress</span>
                <span className="font-medium">
                  {Math.round(getProgressPercentage(weeklyStats.totalCaloriesConsumed, weeklyStats.goalCalories))}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${getProgressPercentage(weeklyStats.totalCaloriesConsumed, weeklyStats.goalCalories)}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Calories Burned</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(weeklyStats.totalCaloriesBurned)}
                </p>
                <p className="text-xs text-gray-500">This week</p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center space-x-1">
              {getTrendIcon(weeklyStats.totalCaloriesBurned, 1800)}
              <span className={`text-sm ${getTrendColor(weeklyStats.totalCaloriesBurned, 1800)}`}>
                +17% from last week
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Workout Time</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.floor(weeklyStats.totalWorkoutTime / 60)}h {weeklyStats.totalWorkoutTime % 60}m
                </p>
                <p className="text-xs text-gray-500">This week</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center space-x-1">
              {getTrendIcon(weeklyStats.totalWorkoutTime, 360)}
              <span className={`text-sm ${getTrendColor(weeklyStats.totalWorkoutTime, 360)}`}>
                +17% from last week
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg. Meals/Day</p>
                <p className="text-2xl font-bold text-gray-900">
                  {weeklyStats.averageMealsPerDay}
                </p>
                <p className="text-xs text-gray-500">This week</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center space-x-1">
              {getTrendIcon(weeklyStats.averageMealsPerDay, 2.8)}
              <span className={`text-sm ${getTrendColor(weeklyStats.averageMealsPerDay, 2.8)}`}>
                +14% from last week
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Summary</CardTitle>
          <CardDescription>Key insights from your fitness data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Calorie Balance</h4>
              <p className="text-sm text-gray-600">
                You consumed {formatNumber(weeklyStats.totalCaloriesConsumed)} calories and burned {formatNumber(weeklyStats.totalCaloriesBurned)} calories this week.
              </p>
              <Badge variant={weeklyStats.totalCaloriesConsumed > weeklyStats.totalCaloriesBurned ? 'warning' : 'success'}>
                {weeklyStats.totalCaloriesConsumed > weeklyStats.totalCaloriesBurned ? 'Calorie Surplus' : 'Calorie Deficit'}
              </Badge>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Workout Consistency</h4>
              <p className="text-sm text-gray-600">
                You completed {weeklyStats.averageWorkoutsPerDay} workouts per day on average.
              </p>
              <Badge variant={weeklyStats.averageWorkoutsPerDay >= 1 ? 'success' : 'warning'}>
                {weeklyStats.averageWorkoutsPerDay >= 1 ? 'Consistent' : 'Needs Improvement'}
              </Badge>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Nutrition Goals</h4>
              <p className="text-sm text-gray-600">
                You're meeting {Math.round((getProgressPercentage(weeklyStats.averageProtein, weeklyStats.goalProtein) + 
                getProgressPercentage(weeklyStats.averageCarbs, weeklyStats.goalCarbs) + 
                getProgressPercentage(weeklyStats.averageFat, weeklyStats.goalFat)) / 3)}% of your macro goals.
              </p>
              <Badge variant="success">On Track</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}