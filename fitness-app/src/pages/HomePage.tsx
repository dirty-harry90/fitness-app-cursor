import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Utensils, 
  Dumbbell, 
  ShoppingCart, 
  BarChart3, 
  Plus,
  Clock,
  Target,
  Flame,
  Scale,
  TrendingDown,
  Activity
} from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import SimpleWeightModal from '@/components/SimpleWeightModal';
import SimpleMuscleModal from '@/components/SimpleMuscleModal';
import SimpleBodyFatModal from '@/components/SimpleBodyFatModal';
import FoodLoggingWidget from '@/components/FoodLoggingWidget';
import WorkoutSessionLogger from '@/components/WorkoutSessionLogger';
import { useUserStore, useWeightLogStore, useMuscleLogStore, useBodyFatLogStore, useMealLogStore, useWorkoutStore, useRecipeStore, useExerciseStore, useGoalsStore } from '@/types/store';
import { formatDate, isToday, calculateBMR, calculateTDEE } from '@/utils';
import { WeightLog } from '@/types';

export default function HomePage() {
  const { user } = useUserStore();
  const { weightLogs, addWeightLog, getLatestWeightLog, getWeightChange, getNewestWeightLog } = useWeightLogStore();
  const { addMuscleLog, getLatestMuscleLog } = useMuscleLogStore();
  const { addBodyFatLog, getLatestBodyFatLog } = useBodyFatLogStore();
  const { mealLogs, addMealLog } = useMealLogStore();
  const { sessions } = useWorkoutStore();
  const { recipes } = useRecipeStore();
  const { exercises } = useExerciseStore();
  const { goalData } = useGoalsStore();
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [isMuscleModalOpen, setIsMuscleModalOpen] = useState(false);
  const [isBodyFatModalOpen, setIsBodyFatModalOpen] = useState(false);
  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);
  const [isWorkoutLoggerOpen, setIsWorkoutLoggerOpen] = useState(false);

  // Resolve display name: prefer first/last from store, then localStorage, then user.name
  let displayName = 'User';
  try {
    const saved = localStorage.getItem('profile-data');
    const parsed = saved ? JSON.parse(saved) : null as any;
    const firstName = user?.firstName || parsed?.firstName;
    const lastName = user?.lastName || parsed?.lastName;
    const combined = [firstName, lastName].filter(Boolean).join(' ').trim();
    displayName = combined || user?.name || parsed?.name || 'User';
  } catch {}

  // Get real data from stores
  
  // Calculate today's stats from actual data
  const today = new Date();
  const todayMeals = mealLogs.filter(meal => 
    new Date(meal.date).toLocaleDateString('en-CA') === today.toLocaleDateString('en-CA')
  );
  
  // Debug logging for today's meals
  console.log('HomePage - Today is:', today.toDateString());
  console.log('HomePage - Today meals count:', todayMeals.length);
  todayMeals.forEach(meal => {
    console.log(`HomePage - Meal: ${meal.recipe?.title}, Servings: ${meal.servings}, Protein per serving: ${meal.recipe?.protein || 0}g, Total protein: ${(meal.recipe?.protein || 0) * meal.servings}g`);
  });
  
  // Get today's workouts from sessions
  const todayWorkouts = sessions.filter(session => 
    new Date(session.date).toLocaleDateString('en-CA') === today.toLocaleDateString('en-CA')
  );
  
  // Debug logging for today's workouts
  console.log('HomePage - Today is:', today.toDateString());
  console.log('HomePage - All sessions:', sessions);
  console.log('HomePage - Today workouts count:', todayWorkouts.length);
  todayWorkouts.forEach(workout => {
    console.log(`HomePage - Workout: ${workout.routineName || 'Unknown'}, Date: ${new Date(workout.date).toDateString()}, Duration: ${workout.totalDuration} min`);
  });
  
  // Calculate calories burned from today's workouts (estimated 8 cal/min)
  const caloriesBurned = todayWorkouts.reduce((total, session) => 
    total + ((session.totalDuration || 0) * 8), 0
  );
  
  const proteinTotal = todayMeals.reduce((total, meal) => total + (meal.recipe?.protein || 0) * meal.servings, 0);
  const carbsTotal = todayMeals.reduce((total, meal) => total + (meal.recipe?.carbs || 0) * meal.servings, 0);
  const fatTotal = todayMeals.reduce((total, meal) => total + (meal.recipe?.fat || 0) * meal.servings, 0);
  
  console.log('HomePage - Protein totals:', { proteinTotal, rounded: Math.round(proteinTotal) });
  console.log('HomePage - Carbs totals:', { carbsTotal, rounded: Math.round(carbsTotal) });
  console.log('HomePage - Fat totals:', { fatTotal, rounded: Math.round(fatTotal) });
  
  const todayStats = {
    caloriesConsumed: Math.round(todayMeals.reduce((total, meal) => total + (meal.recipe?.calories || 0) * meal.servings, 0)),
    caloriesBurned: Math.round(caloriesBurned),
    mealsLogged: todayMeals.length,
    workoutsLogged: todayWorkouts.length,
    protein: Math.round(proteinTotal),
    carbs: Math.round(carbsTotal),
    fat: Math.round(fatTotal),
  };

  // Get recent meals from actual data (last 3 meals)
  const recentMeals = mealLogs
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3)
    .map(meal => ({
      id: meal.id,
      name: meal.recipe?.title || 'Unknown Meal',
      time: new Date(meal.time).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }),
      calories: Math.round((meal.recipe?.calories || 0) * meal.servings),
      type: meal.mealType,
    }));
    
  // Debug logging
  console.log('HomePage - all mealLogs:', mealLogs);
  console.log('HomePage - recentMeals:', recentMeals);

  // Get recent workouts from actual data (last 3 workouts)
  const recentWorkouts = sessions
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3)
    .map(workout => ({
      id: workout.id,
      name: workout.routineName || 'Workout Session',
      time: new Date(workout.date).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }),
      duration: `${workout.totalDuration || 0} min`,
      calories: Math.round((workout.totalDuration || 0) * 8), // Rough estimate: 8 cal/min
    }));
    
  // Debug logging
  console.log('HomePage - all sessions:', sessions);
  console.log('HomePage - recentWorkouts:', recentWorkouts);

  const handleWeightLog = (weight: number, date: Date) => {
    const newLog: WeightLog = {
      id: Date.now().toString(),
      userId: user?.id || '1',
      weight,
      date,
      createdAt: new Date(),
    };
    addWeightLog(newLog);
  };

  const handleMuscleLog = (muscleMass: number, date: Date) => {
    addMuscleLog({
      id: Date.now().toString(),
      userId: user?.id || '1',
      muscleMass,
      date,
      createdAt: new Date(),
    });
  };

  const handleBodyFatLog = (bodyFatPercent: number, date: Date) => {
    addBodyFatLog({
      id: Date.now().toString(),
      userId: user?.id || '1',
      bodyFatPercent,
      date,
      createdAt: new Date(),
    });
  };

  const getCurrentWeight = () => {
    const newestLog = getNewestWeightLog();
    return newestLog ? newestLog.weight : user?.weight || 0;
  };

  const getCurrentWeightChange = () => {
    return getWeightChange();
  };

  const getCurrentMuscle = () => {
    const latestMuscle = getLatestMuscleLog();
    return latestMuscle ? latestMuscle.muscleMass : 0;
  };

  const getCurrentBodyFat = () => {
    const latestBodyFat = getLatestBodyFatLog();
    return latestBodyFat ? latestBodyFat.bodyFatPercent : 0;
  };

  // Get user data: prefer profile data from localStorage, then user store
  const getUserData = () => {
    let userData = {
      height: user?.height || 175,
      weight: getCurrentWeight(),
      gender: user?.gender || 'male',
      dateOfBirth: user?.dateOfBirth,
    };
    
    try {
      const saved = localStorage.getItem('profile-data');
      const parsed = saved ? JSON.parse(saved) : null as any;
      
      // Update userData with saved profile data
      if (parsed) {
        userData = {
          height: parsed.height || userData.height,
          weight: userData.weight, // Keep current weight from logs
          gender: parsed.gender || userData.gender,
          dateOfBirth: parsed.dateOfBirth ? new Date(parsed.dateOfBirth) : userData.dateOfBirth,
        };
      }
    } catch {}
    
    return userData;
  };
  
  // Calculate age from date of birth
  const calculateAge = (dateOfBirth: Date | undefined): number => {
    if (!dateOfBirth) return 25; // default age
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };
  
  // Get user data and calculate BMR/TDEE
  const userData = getUserData();
  const age = calculateAge(userData.dateOfBirth);
  const bmr = calculateBMR(userData.weight, userData.height, age, userData.gender as 'male' | 'female');
  const tdee = calculateTDEE(bmr, 'moderate'); // Default to moderate activity level
  
  // Calculate macro goals from goals store or use defaults based on TDEE
  const targetCalories = goalData?.targetCalories || tdee;
  const proteinGoal = goalData?.targetProtein || Math.round(userData.weight * 1.8); // ~0.8g per kg bodyweight, higher for active
  const fatGoal = goalData?.targetFat || Math.round(targetCalories * 0.25 / 9); // 25% of calories from fat (9 cal/g)
  const carbsGoal = goalData?.targetCarbs || Math.round((targetCalories - (proteinGoal * 4) - (fatGoal * 9)) / 4); // Remaining calories as carbs (4 cal/g)

  // Handle logging food with meal type and servings
  const handleLogFood = (foodData: {
    recipe: any;
    mealType: string;
    servings: number;
    date: Date;
    time: Date;
  }) => {
    const mealLog = {
      id: `meal-${Date.now()}`,
      userId: user?.id || 'default-user',
      recipeId: foodData.recipe.id,
      recipe: foodData.recipe,
      mealType: foodData.mealType as 'breakfast' | 'lunch' | 'dinner' | 'snack',
      servings: foodData.servings,
      date: foodData.date,
      time: foodData.time,
      createdAt: new Date()
    };

    try {
      console.log('About to add meal log:', mealLog);
      addMealLog(mealLog);
      console.log('Successfully added food to meal log from Home page:', mealLog);
      alert(`Successfully logged ${foodData.recipe.title} as ${foodData.mealType}!`);
    } catch (error) {
      console.error('Error adding meal log:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // User-friendly error messages
      if (errorMessage.includes('quota') || errorMessage.includes('Storage')) {
        alert(
          `Storage limit reached. The app has automatically cleaned up old meal logs.\n\n` +
          `Please try logging again. If the problem persists, you may need to manually clear old entries.`
        );
      } else {
        alert(`Error logging meal: ${errorMessage}\n\nPlease try again.`);
      }
    }
  };




  const quickActions = [
    {
      title: 'Log Food',
      description: 'Add food from USDA database',
      icon: Plus,
      href: undefined,
      color: 'bg-green-500',
      onClick: () => setIsFoodModalOpen(true),
    },
    {
      title: 'Log Workout',
      description: 'Record your exercise session',
      icon: Dumbbell,
      href: '/exercises',
      color: 'bg-blue-500',
      onClick: undefined,
    },
    {
      title: 'Generate Grocery List',
      description: 'Create shopping list from planned meals',
      icon: ShoppingCart,
      href: '/grocery-list',
      color: 'bg-orange-500',
      onClick: undefined,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="gradient-primary rounded-lg p-6 text-white">
        <h1 className="text-3xl font-bold">
          Welcome back, {displayName}! 👋
        </h1>
        <p className="text-primary-100 mt-2">
          {isToday(new Date()) ? "Let's make today a great day!" : "Ready to continue your fitness journey?"}
        </p>
      </div>


      {/* Body Metrics - Compact Horizontal Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Weight Tracking */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center space-x-2 text-base">
              <Scale className="h-4 w-4 text-indigo-600" />
              <span>Weight</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-center">
              <p className="text-xl font-bold text-gray-900">{getCurrentWeight().toFixed(1)} kg</p>
              <p className="text-xs text-gray-500">Current Weight</p>
              <div className="h-6 flex items-center justify-center mb-2">
                {weightLogs.length > 1 && (
                  <div className="flex items-center space-x-1">
                    {getCurrentWeightChange() < 0 ? (
                      <TrendingDown className="h-3 w-3 text-green-500" />
                    ) : getCurrentWeightChange() > 0 ? (
                      <TrendingDown className="h-3 w-3 text-red-500 rotate-180" />
                    ) : null}
                    <span className={`text-xs font-medium ${
                      getCurrentWeightChange() < 0 ? 'text-green-600' : 
                      getCurrentWeightChange() > 0 ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {getCurrentWeightChange() !== 0 ? `${Math.abs(getCurrentWeightChange()).toFixed(1)} kg` : 'No change'} 
                      {getCurrentWeightChange() !== 0 && (getCurrentWeightChange() < 0 ? ' lost' : ' gained')}
                    </span>
                  </div>
                )}
              </div>
              <Button onClick={() => setIsWeightModalOpen(true)} size="sm" className="w-full">
                <Scale className="h-3 w-3 mr-1" />
                Log
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Muscle Mass Tracking */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center space-x-2 text-base">
              <Dumbbell className="h-4 w-4 text-blue-600" />
              <span>Muscle</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-center">
              <p className="text-xl font-bold text-gray-900">
                {getCurrentMuscle() > 0 ? `${getCurrentMuscle().toFixed(1)} kg` : 'Not logged'}
              </p>
              <p className="text-xs text-gray-500">Muscle Mass</p>
              <div className="h-6 mb-2"></div>
              <Button onClick={() => setIsMuscleModalOpen(true)} size="sm" className="w-full">
                <Dumbbell className="h-3 w-3 mr-1" />
                Log
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Body Fat Tracking */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center space-x-2 text-base">
              <Activity className="h-4 w-4 text-orange-600" />
              <span>Body Fat</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-center">
              <p className="text-xl font-bold text-gray-900">
                {getCurrentBodyFat() > 0 ? `${getCurrentBodyFat().toFixed(1)}%` : 'Not logged'}
              </p>
              <p className="text-xs text-gray-500">Body Fat %</p>
              <div className="h-6 mb-2"></div>
              <Button onClick={() => setIsBodyFatModalOpen(true)} size="sm" className="w-full">
                <Activity className="h-3 w-3 mr-1" />
                Log
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Calories Consumed</p>
                <p className="text-2xl font-bold text-gray-900">{todayStats.caloriesConsumed}</p>
                <p className="text-xs text-gray-500">of {targetCalories} goal</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <Utensils className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Calories Burned</p>
                <p className="text-2xl font-bold text-gray-900">{todayStats.caloriesBurned}</p>
                <p className="text-xs text-gray-500">from workouts</p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                <Flame className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Meals Logged</p>
                <p className="text-2xl font-bold text-gray-900">{todayStats.mealsLogged}</p>
                <p className="text-xs text-gray-500">today</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Workouts</p>
                <p className="text-2xl font-bold text-gray-900">{todayStats.workoutsLogged}</p>
                <p className="text-xs text-gray-500">completed</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => {
            const ActionCard = (
              <Card className="card-hover h-full">
                <CardContent className="p-4 h-full flex flex-col">
                  <div className="flex flex-col items-center text-center space-y-3 flex-1">
                    <div className={`h-12 w-12 ${action.color} rounded-lg flex items-center justify-center`}>
                      <action.icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <h3 className="font-medium text-gray-900 text-sm">{action.title}</h3>
                      <p className="text-xs text-gray-500 mt-1">{action.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );

            if (action.onClick) {
              return (
                <button key={index} onClick={action.onClick} className="w-full text-left h-full">
                  {ActionCard}
                </button>
              );
            }

            return (
              <Link key={index} to={action.href || '#'} className="h-full">
                {ActionCard}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Meals */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Meals</CardTitle>
            <CardDescription>Your latest meal entries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentMeals.length > 0 ? (
                recentMeals.map((meal) => {
                  const originalMeal = mealLogs.find(m => m.id === meal.id);
                  
                  return (
                    <div key={meal.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                        <div>
                          <p className="font-medium text-gray-900">{meal.name}</p>
                          <p className="text-sm text-gray-500">{meal.time} • {meal.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="text-right">
                          <p className="font-medium text-gray-900">{Math.round(meal.calories)} cal</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <Utensils className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No meals logged yet</p>
                  <p className="text-gray-400 text-xs mt-1">Start logging your meals to see them here</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Workouts */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Workouts</CardTitle>
            <CardDescription>Your latest exercise sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentWorkouts.length > 0 ? (
                recentWorkouts.map((workout) => (
                  <div key={workout.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                      <div>
                        <p className="font-medium text-gray-900">{workout.name}</p>
                        <p className="text-sm text-gray-500">{workout.time} • {workout.duration}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{workout.calories} cal</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Dumbbell className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No workouts logged yet</p>
                  <p className="text-gray-400 text-xs mt-1">Start logging your workouts to see them here</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Physical Stats & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Physical Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Physical Stats</CardTitle>
            <CardDescription>Your body metrics and metabolic calculations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Height</span>
              <span className="font-medium">{userData.height} cm</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Weight</span>
              <span className="font-medium">{userData.weight.toFixed(1)} kg</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Age</span>
              <span className="font-medium">{age} years</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">BMI</span>
              <span className="font-medium">
                {(userData.weight / Math.pow(userData.height / 100, 2)).toFixed(1)}
              </span>
            </div>
            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">BMR</span>
                <span className="font-medium text-blue-600">{bmr} cal/day</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Basal Metabolic Rate (Mifflin-St Jeor)</p>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">TDEE</span>
              <span className="font-medium text-green-600">{tdee} cal/day</span>
            </div>
            <p className="text-xs text-gray-500">Total Daily Energy Expenditure (moderate activity)</p>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Recipes Created</span>
              <span className="font-medium">{recipes.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Exercises Added</span>
              <span className="font-medium">{exercises.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Meals Logged</span>
              <span className="font-medium">{mealLogs.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Workouts Completed</span>
              <span className="font-medium">{sessions.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Days Active</span>
              <span className="font-medium">
                {(() => {
                  // Calculate unique days from meals and workouts
                  const mealDates = new Set(mealLogs.map(meal => 
                    new Date(meal.date).toLocaleDateString('en-CA')
                  ));
                  const workoutDates = new Set(sessions.map(session => 
                    new Date(session.date).toLocaleDateString('en-CA')
                  ));
                  // Combine and get unique count
                  const allDates = new Set([...mealDates, ...workoutDates]);
                  return allDates.size;
                })()}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Macro Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Macro Breakdown</CardTitle>
          <CardDescription>Your nutritional intake for {formatDate(new Date())}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="h-24 w-24 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-2">
                <span className="text-2xl font-bold text-blue-600">{todayStats.protein}g</span>
              </div>
              <p className="font-medium text-gray-900">Protein</p>
              <p className="text-sm text-gray-500">{proteinGoal}g goal</p>
            </div>
            <div className="text-center">
              <div className="h-24 w-24 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-2">
                <span className="text-2xl font-bold text-green-600">{todayStats.carbs}g</span>
              </div>
              <p className="font-medium text-gray-900">Carbs</p>
              <p className="text-sm text-gray-500">{carbsGoal}g goal</p>
            </div>
            <div className="text-center">
              <div className="h-24 w-24 mx-auto bg-yellow-100 rounded-full flex items-center justify-center mb-2">
                <span className="text-2xl font-bold text-yellow-600">{todayStats.fat}g</span>
              </div>
              <p className="font-medium text-gray-900">Fat</p>
              <p className="text-sm text-gray-500">{fatGoal}g goal</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <SimpleWeightModal
        isOpen={isWeightModalOpen}
        onClose={() => setIsWeightModalOpen(false)}
        onSaveWeight={handleWeightLog}
        currentWeight={getCurrentWeight()}
      />

      <SimpleMuscleModal
        isOpen={isMuscleModalOpen}
        onClose={() => setIsMuscleModalOpen(false)}
        onSaveMuscle={handleMuscleLog}
        currentMuscle={getCurrentMuscle()}
      />

      <SimpleBodyFatModal
        isOpen={isBodyFatModalOpen}
        onClose={() => setIsBodyFatModalOpen(false)}
        onSaveBodyFat={handleBodyFatLog}
        currentBodyFat={getCurrentBodyFat()}
      />

      <FoodLoggingWidget
        isOpen={isFoodModalOpen}
        onClose={() => setIsFoodModalOpen(false)}
        onLogFood={handleLogFood}
        selectedDate={new Date()}
        title="Log Food"
        mode="log"
      />

      <WorkoutSessionLogger
        isOpen={isWorkoutLoggerOpen}
        onClose={() => setIsWorkoutLoggerOpen(false)}
      />

    </div>
  );
}
