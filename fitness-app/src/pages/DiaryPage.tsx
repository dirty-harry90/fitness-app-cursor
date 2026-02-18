import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Utensils, Dumbbell, Scale, Flame, BookOpen, Save, Edit3, Plus, Trash2 } from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { formatDate, isToday, calculateBMR, calculateTDEE } from '@/utils';
import { useMealLogStore, useWeightLogStore, useWorkoutStore, useUserStore } from '@/types/store';
import Select from '@/components/ui/Select';
import FoodLoggingWidget from '@/components/FoodLoggingWidget';
import MealEditModal from '@/components/MealEditModal';
import WorkoutSessionLogger from '@/components/WorkoutSessionLogger';

export default function DiaryPage() {
  // Always start with today's date - don't load from localStorage on mount
  // This ensures users see today's diary by default
  const [selectedDate, setSelectedDate] = useState(() => {
    // Always return today on initial load
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day
    return today;
  });
  
  // Track if this is the initial mount
  const [isInitialMount, setIsInitialMount] = useState(true);
  
  // Only save date to localStorage after user navigation (not on initial mount)
  useEffect(() => {
    if (isInitialMount) {
      setIsInitialMount(false);
      return;
    }
    
    try {
      const dateToSave = new Date(selectedDate);
      dateToSave.setHours(0, 0, 0, 0);
      localStorage.setItem('diary-selected-date', dateToSave.toISOString());
    } catch (error) {
      console.error('Error saving date:', error);
    }
  }, [selectedDate, isInitialMount]);
  
  // Test 1: Add meal store hook
  const { getMealLogsByDate, addMealLog, updateMealLog, deleteMealLog } = useMealLogStore();
  
  // Test 2: Add weight store hook
  const { getWeightLogsByDate, getNewestWeightLog } = useWeightLogStore();
  
  // Test 3: Add workout store hook
  const { getSessionsByDate } = useWorkoutStore();
  
  // Get user store for BMR calculation
  const { user } = useUserStore();

  // Get logged meals and workouts for the selected date
  // Normalize selectedDate to start of day for consistent comparison
  const normalizedSelectedDate = useMemo(() => {
    try {
      if (!selectedDate || isNaN(selectedDate.getTime())) {
        console.error('Invalid selectedDate in useMemo, using today');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
      }
      const date = new Date(selectedDate);
      date.setHours(0, 0, 0, 0);
      if (isNaN(date.getTime())) {
        console.error('Date became invalid after normalization, using today');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
      }
      return date;
    } catch (error) {
      console.error('Error normalizing date:', error);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return today;
    }
  }, [selectedDate]);
  
  const loggedMeals = useMemo(() => {
    try {
      return getMealLogsByDate(normalizedSelectedDate) || [];
    } catch (error) {
      console.error('Error getting meal logs:', error);
      return [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedSelectedDate]);
  
  // Debug logging in useEffect to avoid render issues
  useEffect(() => {
    try {
      const dateStr = selectedDate.toLocaleDateString('en-CA');
      const { mealLogs } = useMealLogStore.getState();
      const last5Days = Array.from({ length: 5 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return date.toLocaleDateString('en-CA');
      });
      
      console.log('=== DIARY PAGE DEBUG ===');
      console.log('Selected date:', dateStr);
      console.log('Total meals in store:', mealLogs.length);
      console.log('Meals for selected date:', loggedMeals.length);
      last5Days.forEach(dayStr => {
        const dayMeals = mealLogs.filter(meal => {
          try {
            return new Date(meal.date).toLocaleDateString('en-CA') === dayStr;
          } catch {
            return false;
          }
        });
        console.log(`${dayStr}: ${dayMeals.length} meals`);
        if (dayMeals.length > 0) {
          console.log('  Meals:', dayMeals.map(m => m.recipe?.title || 'Unknown'));
        }
      });
    } catch (error) {
      console.error('Debug logging error:', error);
    }
  }, [selectedDate, loggedMeals.length]);
  
  const loggedWorkouts = useMemo(() => {
    try {
      return getSessionsByDate(normalizedSelectedDate) || [];
    } catch (error) {
      console.error('Error getting workout sessions:', error);
      return [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedSelectedDate]);
  
  // Additional debug logging
  useEffect(() => {
    console.log('DiaryPage: Selected date changed to:', selectedDate);
    console.log('DiaryPage: Found', loggedMeals.length, 'meals for this date');
    console.log('DiaryPage: Found', loggedWorkouts.length, 'workouts for this date');
  }, [selectedDate, loggedMeals.length, loggedWorkouts.length]);

  // Calculate nutrition totals from logged meals
  const nutritionTotals = useMemo(() => {
    return loggedMeals.reduce((totals, mealLog) => {
      // Safe access with fallbacks for recipe properties
      const recipe = mealLog.recipe || {};
      const multiplier = mealLog.servings || 1;
      
      const mealCalories = (recipe.calories || 0) * multiplier;
      const mealProtein = (recipe.protein || 0) * multiplier;
      const mealCarbs = (recipe.carbs || 0) * multiplier;
      const mealFat = (recipe.fat || 0) * multiplier;
      
      return {
        calories: totals.calories + mealCalories,
        protein: totals.protein + mealProtein,
        carbs: totals.carbs + mealCarbs,
        fat: totals.fat + mealFat
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [loggedMeals]);

  // Get weight data
  const weightLogs = getWeightLogsByDate(normalizedSelectedDate);
  const latestWeight = weightLogs.length > 0 ? weightLogs[0].weight : null;
  const fallbackWeight = getNewestWeightLog()?.weight;

  // Journal/Reflection state
  const [journalEntry, setJournalEntry] = useState({
    workoutNotes: '',
    dailyReflection: '',
    goalsForTomorrow: '',
    mood: '',
    energyLevel: 0,
    activityLevel: 'moderate' as 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
  });

  // Calculate TDEE - extracted from conditional render (must be after journalEntry and fallbackWeight are defined)
  const tdeeCard = useMemo(() => {
    if (loggedMeals.length === 0 && loggedWorkouts.length === 0) {
      return null;
    }
    
    try {
      // Get user data for BMR calculation
      const getUserData = () => {
        let userData = {
          height: user?.height || 175,
          weight: fallbackWeight || user?.weight || 70,
          gender: (user?.gender || 'male') as 'male' | 'female',
          dateOfBirth: user?.dateOfBirth,
        };
        
        try {
          const saved = localStorage.getItem('profile-data');
          const parsed = saved ? JSON.parse(saved) : null as any;
          if (parsed) {
            userData = {
              height: parsed.height || userData.height,
              weight: fallbackWeight || parsed.weight || userData.weight,
              gender: parsed.gender || userData.gender,
              dateOfBirth: parsed.dateOfBirth ? new Date(parsed.dateOfBirth) : userData.dateOfBirth,
            };
          }
        } catch {}
        
        return userData;
      };
      
      const calculateAge = (dateOfBirth: Date | undefined): number => {
        if (!dateOfBirth) return 25;
        const today = new Date();
        const birthDate = new Date(dateOfBirth);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        return age;
      };
      
      const userData = getUserData();
      const age = calculateAge(userData.dateOfBirth);
      const bmr = calculateBMR(userData.weight, userData.height, age, userData.gender);
      const tdee = calculateTDEE(bmr, journalEntry.activityLevel);
      
      return (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Calorie Expenditure</p>
                <p className="text-2xl font-bold text-gray-900">{tdee} cal</p>
                <p className="text-xs text-gray-500">
                  TDEE ({journalEntry.activityLevel.replace('_', ' ')})
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Flame className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      );
    } catch (error) {
      console.error('Error calculating TDEE:', error);
      return null;
    }
  }, [loggedMeals.length, loggedWorkouts.length, user, fallbackWeight, journalEntry.activityLevel]);

  const [isEditingJournal, setIsEditingJournal] = useState(false);
  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);
  const [isMealEditModalOpen, setIsMealEditModalOpen] = useState(false);
  const [selectedMealForEdit, setSelectedMealForEdit] = useState<any>(null);
  const [isWorkoutLoggerOpen, setIsWorkoutLoggerOpen] = useState(false);

  // Load journal entry for the selected date
  useEffect(() => {
    const dateStr = normalizedSelectedDate.toDateString();
    const saved = localStorage.getItem(`diary-journal-${dateStr}`);
    if (saved) {
      try {
        setJournalEntry(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading journal entry:', error);
      }
    } else {
      // Reset to empty for new date
      setJournalEntry({
        workoutNotes: '',
        dailyReflection: '',
        goalsForTomorrow: '',
        mood: '',
        energyLevel: 0,
        activityLevel: 'moderate'
      });
    }
    setIsEditingJournal(false);
  }, [normalizedSelectedDate]);

  // Save journal entry
  const saveJournalEntry = () => {
    const dateStr = normalizedSelectedDate.toDateString();
    try {
      localStorage.setItem(`diary-journal-${dateStr}`, JSON.stringify(journalEntry));
      console.log('Journal entry saved for', dateStr, journalEntry);
      setIsEditingJournal(false);
    } catch (error) {
      console.error('Error saving journal entry:', error);
      alert('Error saving journal entry. Please try again.');
    }
  };

  // Handle input changes
  const handleJournalChange = (field: string, value: string | number) => {
    console.log('Journal field changed:', field, '=', value);
    setJournalEntry(prev => {
      const updated = {
        ...prev,
        [field]: value
      };
      console.log('Updated journal entry:', updated);
      return updated;
    });
  };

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
      userId: 'default-user', // In a real app, this would come from auth
      recipeId: foodData.recipe.id,
      recipe: foodData.recipe,
      mealType: foodData.mealType as 'breakfast' | 'lunch' | 'dinner' | 'snack',
      servings: foodData.servings,
      date: foodData.date,
      time: foodData.time,
      createdAt: new Date()
    };

    try {
      
      addMealLog(mealLog);
      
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

  const goToPreviousDay = () => {
    const previousDay = new Date(selectedDate);
    previousDay.setDate(selectedDate.getDate() - 1);
    previousDay.setHours(0, 0, 0, 0);
    setSelectedDate(previousDay);
  };

  const goToNextDay = () => {
    const nextDay = new Date(selectedDate);
    nextDay.setDate(selectedDate.getDate() + 1);
    nextDay.setHours(0, 0, 0, 0);
    setSelectedDate(nextDay);
  };

  const goToToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setSelectedDate(today);
  };

  // Handle meal editing
  const handleEditMeal = (mealId: string) => {
    const meal = loggedMeals.find(m => m.id === mealId);
    if (meal) {
      setSelectedMealForEdit(meal);
      setIsMealEditModalOpen(true);
    }
  };

  const handleSaveMealEdit = (updatedMeal: any) => {
    if (selectedMealForEdit) {
      updateMealLog(selectedMealForEdit.id, updatedMeal);
    }
    setIsMealEditModalOpen(false);
    setSelectedMealForEdit(null);
  };

  const handleDeleteMeal = (mealId: string) => {
    if (window.confirm('Are you sure you want to delete this meal?')) {
      deleteMealLog(mealId);
    }
  };

  // Check if meal can be edited (same day until midnight)
  const canEditMeal = (mealDate: Date) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const mealDay = new Date(mealDate.getFullYear(), mealDate.getMonth(), mealDate.getDate());
    
    // Can edit if it's the same day (any time until midnight)
    const isSameDay = today.getTime() === mealDay.getTime();
    
    return isSameDay;
  };

  // Safety check - ensure we have valid date
  useEffect(() => {
    try {
      if (!selectedDate || isNaN(selectedDate.getTime())) {
        console.error('Invalid selectedDate, resetting to today');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        setSelectedDate(today);
      }
    } catch (error) {
      console.error('Error in date safety check:', error);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      setSelectedDate(today);
    }
  }, [selectedDate]);
  
  // Additional safety - ensure normalizedSelectedDate is always valid
  useEffect(() => {
    try {
      if (!normalizedSelectedDate || isNaN(normalizedSelectedDate.getTime())) {
        console.error('Invalid normalizedSelectedDate detected');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        setSelectedDate(today);
      }
    } catch (error) {
      console.error('Error validating normalizedSelectedDate:', error);
    }
  }, [normalizedSelectedDate, setSelectedDate]);

  return (
    <div className="space-y-6">
      {/* Header with Date Navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fitness Diary</h1>
          <p className="text-gray-600">Track your daily fitness journey</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={goToPreviousDay}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>
          
          <div className="flex items-center space-x-2">
            <CalendarIcon className="h-5 w-5 text-gray-500" />
            <input
              type="date"
              value={(() => {
                try {
                  return normalizedSelectedDate.toISOString().split('T')[0];
                } catch (error) {
                  console.error('Error formatting date:', error);
                  return new Date().toISOString().split('T')[0];
                }
              })()}
              onChange={(e) => {
                try {
                  const dateString = e.target.value;
                  if (!dateString) return;
                  
                  // Parse the date and normalize to start of day to avoid timezone issues
                  const newDate = new Date(dateString + 'T00:00:00');
                  if (!isNaN(newDate.getTime())) {
                    newDate.setHours(0, 0, 0, 0);
                    setSelectedDate(newDate);
                  } else {
                    console.error('Invalid date selected:', dateString);
                  }
                } catch (error) {
                  console.error('Error setting date:', error);
                }
              }}
              className="text-lg font-semibold text-gray-900 border border-gray-300 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
              title="Click to select a date"
            />
          </div>
          
          <Button variant="outline" onClick={goToNextDay}>
            Next
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
          
          {!isToday(normalizedSelectedDate) && (
            <Button onClick={goToToday}>
              Today
            </Button>
          )}
        </div>
      </div>

      {/* Real UI Cards - Working Data */}
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${loggedMeals.length > 0 || loggedWorkouts.length > 0 ? 'xl:grid-cols-5' : 'xl:grid-cols-4'}`}>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Meals Logged</p>
                <p className="text-2xl font-bold text-gray-900">{loggedMeals.length}</p>
                <p className="text-xs text-gray-500">for {isToday(normalizedSelectedDate) ? 'today' : formatDate(normalizedSelectedDate)}</p>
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
                <p className="text-sm font-medium text-gray-600">Workouts</p>
                <p className="text-2xl font-bold text-gray-900">{loggedWorkouts.length}</p>
                <p className="text-xs text-gray-500">completed</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Dumbbell className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Weight</p>
                <p className="text-2xl font-bold text-gray-900">
                  {latestWeight ? `${latestWeight.toFixed(1)} kg` : 
                   fallbackWeight ? `${fallbackWeight.toFixed(1)} kg` : 'Not logged'}
                </p>
                <p className="text-xs text-gray-500">
                  {latestWeight ? 'logged today' : fallbackWeight ? 'latest' : 'no data'}
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Scale className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Calories</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(nutritionTotals.calories)}</p>
                <p className="text-xs text-gray-500">consumed</p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                <Flame className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* TDEE Card - Only show if there's activity logged for this date */}
        {tdeeCard}
      </div>

      {/* Daily Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Summary</CardTitle>
          <CardDescription>Your fitness activities for {formatDate(normalizedSelectedDate)}</CardDescription>
        </CardHeader>
        <CardContent>
          {loggedMeals.length > 0 || loggedWorkouts.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nutrition Summary */}
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Nutrition Summary</h4>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="bg-red-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-600">Calories</p>
                      <p className="text-lg font-semibold text-red-600">{Math.round(nutritionTotals.calories)}</p>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-600">Protein</p>
                      <p className="text-lg font-semibold text-green-600">{Math.round(nutritionTotals.protein)}g</p>
                    </div>
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-600">Carbs</p>
                      <p className="text-lg font-semibold text-yellow-600">{Math.round(nutritionTotals.carbs)}g</p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-600">Fat</p>
                      <p className="text-lg font-semibold text-blue-600">{Math.round(nutritionTotals.fat)}g</p>
                    </div>
                  </div>
                </div>
                
                {/* Meals List */}
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Meals Logged</h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {loggedMeals && loggedMeals.length > 0 ? (
                      loggedMeals.map((mealLog) => {
                        if (!mealLog) return null;
                        
                        const recipe = mealLog.recipe || {};
                        const mealTitle = recipe.title || 'Unknown Meal';
                        const mealCalories = (recipe.calories || 0) * (mealLog.servings || 1);
                        
                        return (
                          <div key={mealLog.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 mb-1">{mealTitle}</p>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span className="capitalize">{mealLog.mealType || 'Unknown'}</span>
                                <span>•</span>
                                <span>{mealLog.servings || 1}x servings</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 flex-shrink-0">
                              <div className="text-right">
                                <p className="text-sm font-medium text-gray-900">
                                  {Math.round(mealCalories)} cal
                                </p>
                                <p className="text-xs text-gray-500">
                                  {new Date(mealLog.createdAt).toLocaleTimeString('en-US', { 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                  })}
                                </p>
                              </div>
                              {canEditMeal(mealLog.date) && (
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => {
                                      console.log('DiaryPage - Edit button clicked for meal:', mealLog.id);
                                      handleEditMeal(mealLog.id);
                                    }}
                                    className="h-8 w-8 p-0 text-white bg-blue-500 hover:bg-blue-600 rounded-full flex items-center justify-center transition-colors"
                                    title="Edit meal"
                                  >
                                    <Edit3 className="h-3 w-3" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      console.log('DiaryPage - Delete button clicked for meal:', mealLog.id);
                                      handleDeleteMeal(mealLog.id);
                                    }}
                                    className="h-8 w-8 p-0 text-white bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors"
                                    title="Delete meal"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      }).filter(Boolean)
                    ) : (
                      <p className="text-gray-500 text-center py-4">No meals logged for this date</p>
                    )}
                  </div>
                </div>
                
                {/* Workouts List */}
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Workouts Completed</h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {loggedWorkouts && loggedWorkouts.length > 0 ? (
                      loggedWorkouts.map((workout) => {
                        if (!workout) return null;
                        
                        try {
                          const startTime = workout.startTime ? new Date(workout.startTime) : new Date();
                          const endTime = workout.endTime ? new Date(workout.endTime) : null;
                          const exercisesCount = workout.exercises?.length || 0;
                          
                          return (
                            <div key={workout.id || `workout-${Math.random()}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex-1">
                                <p className="font-medium text-gray-900">{workout.routineName || 'Custom Workout'}</p>
                                <p className="text-sm text-gray-600">
                                  {exercisesCount} exercises • {workout.totalDuration ? `${workout.totalDuration} min` : 'Duration not recorded'}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-gray-500">
                                  {startTime && !isNaN(startTime.getTime()) ? startTime.toLocaleTimeString('en-US', { 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                  }) : 'Time not recorded'}
                                </p>
                                {endTime && startTime && !isNaN(endTime.getTime()) && !isNaN(startTime.getTime()) && (
                                  <p className="text-xs text-gray-400">
                                    Duration: {Math.round((endTime.getTime() - startTime.getTime()) / 60000)} min
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        } catch (error) {
                          console.error('Error rendering workout:', error, workout);
                          return null;
                        }
                      }).filter(Boolean)
                    ) : (
                      <p className="text-gray-500 text-center py-4">No workouts logged for this date</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No meals or workouts logged for this date</p>
              <p className="text-sm text-gray-400 mt-2">
                Start by logging meals and workouts to see your daily summary
              </p>
              {(() => {
                try {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const isToday = normalizedSelectedDate.toDateString() === today.toDateString();
                  if (!isToday) {
                    return (
                      <div className="mt-4">
                        <p className="text-sm text-blue-600 mb-2">
                          You're viewing {formatDate(normalizedSelectedDate)}
                        </p>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={goToToday}
                        >
                          Go to Today
                        </Button>
                      </div>
                    );
                  }
                  return null;
                } catch (error) {
                  console.error('Error checking if today:', error);
                  return null;
                }
              })()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Goals Progress - Single Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Goals Progress</CardTitle>
              <CardDescription>Today's progress towards your goals</CardDescription>
            </div>
            <div className="flex space-x-2">
              <Button 
                className="justify-start"
                onClick={() => setIsFoodModalOpen(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Log Food
              </Button>
              <Button 
                variant="outline"
                onClick={() => setIsWorkoutLoggerOpen(true)}
              >
                <Dumbbell className="h-4 w-4 mr-2" />
                Log Activity
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(() => {
              const savedGoals = (() => {
                try {
                  const saved = localStorage.getItem('fitness-goal-data');
                  return saved ? JSON.parse(saved) : null;
                } catch {
                  return null;
                }
              })();
              
              const calorieTarget = savedGoals?.targetCalories || 2000;
              const proteinTarget = savedGoals?.targetProtein || 150;
              const calorieProgress = Math.min((nutritionTotals.calories / calorieTarget) * 100, 100);
              const proteinProgress = Math.min((nutritionTotals.protein / proteinTarget) * 100, 100);
              
              return (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Calorie Goal</span>
                    <span className="text-sm font-medium">
                      {Math.round(nutritionTotals.calories)} / {calorieTarget}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${calorieProgress}%` }}
                    ></div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Protein Goal</span>
                    <span className="text-sm font-medium">
                      {Math.round(nutritionTotals.protein)}g / {proteinTarget}g
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${proteinProgress}%` }}
                    ></div>
                  </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Meals Goal</span>
                      <span className="text-sm font-medium">{loggedMeals.length} / 3 meals</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-500 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${Math.min((loggedMeals.length / 3) * 100, 100)}%` }}
                      ></div>
                    </div>
                </>
              );
            })()}
          </div>
        </CardContent>
      </Card>

      {/* Journal & Reflection Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <div>
                <CardTitle>Daily Journal & Reflection</CardTitle>
                <CardDescription>Record your thoughts, mood, and goals for {formatDate(normalizedSelectedDate)}</CardDescription>
              </div>
            </div>
            <div className="flex space-x-2">
              {!isEditingJournal ? (
                <Button variant="outline" onClick={() => setIsEditingJournal(true)}>
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              ) : (
                <>
                  <Button variant="outline" onClick={() => setIsEditingJournal(false)}>
                    Cancel
                  </Button>
                  <Button onClick={saveJournalEntry}>
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Mood & Energy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700">How are you feeling today?</label>
              {isEditingJournal ? (
                <input
                  type="text"
                  value={journalEntry.mood}
                  onChange={(e) => handleJournalChange('mood', e.target.value)}
                  placeholder="Happy, motivated, tired, stressed..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <div className="text-gray-900 py-2 px-3 bg-gray-50 rounded-md min-h-[40px] flex items-center">
                  {journalEntry.mood || <span className="text-gray-500 italic">Not recorded</span>}
                </div>
              )}
            </div>
            
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700">Energy Level (1-10)</label>
              {isEditingJournal ? (
                <div className="space-y-2">
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={journalEntry.energyLevel || 5}
                    onChange={(e) => handleJournalChange('energyLevel', parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-center text-sm text-gray-600">
                    Current: {journalEntry.energyLevel || 5}/10
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${journalEntry.energyLevel > 0 ? (journalEntry.energyLevel / 10) * 100 : 0}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-700 min-w-[30px]">
                    {journalEntry.energyLevel > 0 ? `${journalEntry.energyLevel}/10` : 'Not set'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Activity Level */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">Activity Level (for TDEE calculation)</label>
            {isEditingJournal ? (
              <Select
                value={journalEntry.activityLevel}
                onChange={(value) => handleJournalChange('activityLevel', value)}
                options={[
                  { value: 'sedentary', label: 'Sedentary (little or no exercise)' },
                  { value: 'light', label: 'Lightly Active (light exercise 1-3 days/week)' },
                  { value: 'moderate', label: 'Moderately Active (moderate exercise 4-5 days/week)' },
                  { value: 'active', label: 'Active (moderate exercise 6-7 days/week or intense exercise 3-4 times/week)' },
                  { value: 'very_active', label: 'Very Active (intense exercise 6-7 times/week, sports training, or physical job)' },
                ]}
              />
            ) : (
              <div className="text-gray-900 py-2 px-3 bg-gray-50 rounded-md min-h-[40px] flex items-center">
                {journalEntry.activityLevel ? (
                  <span className="capitalize">{journalEntry.activityLevel.replace('_', ' ')}</span>
                ) : (
                  <span className="text-gray-500 italic">Not recorded</span>
                )}
              </div>
            )}
          </div>

          {/* Workout Notes */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">Workout Notes</label>
            {isEditingJournal ? (
              <textarea
                value={journalEntry.workoutNotes}
                onChange={(e) => handleJournalChange('workoutNotes', e.target.value)}
                placeholder="How did your workouts go today? What exercises did you do?"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            ) : (
              <div className="text-gray-900 py-3 px-3 bg-gray-50 rounded-md min-h-[80px] whitespace-pre-wrap flex items-start">
                {journalEntry.workoutNotes || <span className="text-gray-500 italic">No workout notes recorded</span>}
              </div>
            )}
          </div>

          {/* Daily Reflection */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">Daily Reflection</label>
            {isEditingJournal ? (
              <textarea
                value={journalEntry.dailyReflection}
                onChange={(e) => handleJournalChange('dailyReflection', e.target.value)}
                placeholder="How was your day? What went well? What could be improved?"
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            ) : (
              <div className="text-gray-900 py-3 px-3 bg-gray-50 rounded-md min-h-[100px] whitespace-pre-wrap flex items-start">
                {journalEntry.dailyReflection || <span className="text-gray-500 italic">No reflection recorded</span>}
              </div>
            )}
          </div>

          {/* Goals for Tomorrow */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">Goals for Tomorrow</label>
            {isEditingJournal ? (
              <textarea
                value={journalEntry.goalsForTomorrow}
                onChange={(e) => handleJournalChange('goalsForTomorrow', e.target.value)}
                placeholder="What do you want to accomplish tomorrow? Any specific fitness or nutrition goals?"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            ) : (
              <div className="text-gray-900 py-3 px-3 bg-gray-50 rounded-md min-h-[80px] whitespace-pre-wrap flex items-start">
                {journalEntry.goalsForTomorrow || <span className="text-gray-500 italic">No goals set for tomorrow</span>}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Food Logging Modal */}
      <FoodLoggingWidget
        isOpen={isFoodModalOpen}
        onClose={() => setIsFoodModalOpen(false)}
        onLogFood={handleLogFood}
        selectedDate={normalizedSelectedDate}
        title="Log Food"
      />

      {/* Meal Edit Modal */}
      <MealEditModal
        isOpen={isMealEditModalOpen}
        mealLog={selectedMealForEdit}
        onSave={handleSaveMealEdit}
        onDelete={handleDeleteMeal}
        onClose={() => {
          setIsMealEditModalOpen(false);
          setSelectedMealForEdit(null);
        }}
      />

      <WorkoutSessionLogger
        isOpen={isWorkoutLoggerOpen}
        onClose={() => setIsWorkoutLoggerOpen(false)}
      />
    </div>
  );
}