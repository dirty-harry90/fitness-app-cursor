import React, { useState, useEffect } from 'react';
import { useGoalsStore, useWeightLogStore, useMuscleLogStore, useBodyFatLogStore } from '@/types/store';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Edit3, Target, Save, X, Calendar, CheckCircle, Plus, Minus, Scale, Apple, Zap } from 'lucide-react';

export default function GoalsPage() {
  const [isEditing, setIsEditing] = useState(false);
  const [newFitnessGoal, setNewFitnessGoal] = useState('');
  const { goalData, setGoalData, updateGoalData } = useGoalsStore();
  const { getNewestWeightLog } = useWeightLogStore();
  const { getLatestMuscleLog } = useMuscleLogStore();
  const { getLatestBodyFatLog } = useBodyFatLogStore();
  
  // Get current stats from logged data
  const getCurrentStats = () => {
    const latestWeight = getNewestWeightLog();
    const latestMuscle = getLatestMuscleLog();
    const latestBodyFat = getLatestBodyFatLog();
    
    return {
      currentWeight: latestWeight?.weight || null,
      currentMuscleMass: latestMuscle?.muscleMass || null,
      currentBodyFat: latestBodyFat?.bodyFatPercent || null,
    };
  };
  
  const currentStats = getCurrentStats();


  const handleUpdateGoalData = (updates: any) => {
    updateGoalData(updates);
  };

  const initializeGoalData = () => {
    const initialData = {
      startWeight: 70,
      targetWeight: 65,
      startMuscleMass: 30,
      targetMuscleMass: 32,
      startBodyFat: 20,
      targetBodyFat: 15,
      targetCalories: 2000,
      targetProtein: 150,
      targetCarbs: 200,
      targetFat: 60,
      startDate: new Date(),
      targetDate: new Date(new Date().setMonth(new Date().getMonth() + 6)),
      fitnessGoals: ['Lose weight', 'Build muscle'],
      notes: '',
      micronutrientGoals: {
        // Vitamins
        vitaminA: { enabled: false, target: 0 },
        vitaminD: { enabled: false, target: 0 },
        vitaminE: { enabled: false, target: 0 },
        vitaminK: { enabled: false, target: 0 },
        vitaminC: { enabled: false, target: 0 },
        vitaminB1: { enabled: false, target: 0 },
        vitaminB2: { enabled: false, target: 0 },
        vitaminB3: { enabled: false, target: 0 },
        vitaminB5: { enabled: false, target: 0 },
        vitaminB6: { enabled: false, target: 0 },
        vitaminB7: { enabled: false, target: 0 },
        vitaminB9: { enabled: false, target: 0 },
        vitaminB12: { enabled: false, target: 0 },
        // Major Minerals
        calcium: { enabled: false, target: 0 },
        phosphorus: { enabled: false, target: 0 },
        potassium: { enabled: false, target: 0 },
        sodium: { enabled: false, target: 0 },
        chloride: { enabled: false, target: 0 },
        magnesium: { enabled: false, target: 0 },
        sulfur: { enabled: false, target: 0 },
        // Minor Minerals
        iron: { enabled: false, target: 0 },
        zinc: { enabled: false, target: 0 },
        iodine: { enabled: false, target: 0 },
        copper: { enabled: false, target: 0 },
        manganese: { enabled: false, target: 0 },
        selenium: { enabled: false, target: 0 },
        cobalt: { enabled: false, target: 0 },
        fluoride: { enabled: false, target: 0 },
        chromium: { enabled: false, target: 0 },
        molybdenum: { enabled: false, target: 0 }
      }
    };
    setGoalData(initialData);
  };

  const addFitnessGoal = () => {
    if (newFitnessGoal.trim() && goalData) {
      updateGoalData({
        fitnessGoals: [...(goalData.fitnessGoals || []), newFitnessGoal.trim()]
      });
      setNewFitnessGoal('');
    }
  };

  const removeFitnessGoal = (index: number) => {
    if (goalData && goalData.fitnessGoals) {
      const updatedGoals = goalData.fitnessGoals.filter((_, i) => i !== index);
      updateGoalData({ fitnessGoals: updatedGoals });
    }
  };

  const updateMicronutrientGoal = (nutrientKey: string, enabled: boolean, target?: number) => {
    if (goalData) {
      const currentGoals = goalData.micronutrientGoals || {};
      const defaultTargets: { [key: string]: number } = {
        // Vitamins - based on RDA values
        vitaminA: 900, // mcg (men) / 700 (women) - using men's RDA
        vitaminD: 20, // mcg
        vitaminE: 15, // mg
        vitaminK: 120, // mcg (men) / 90 (women) - using men's RDA
        vitaminC: 90, // mg (men) / 75 (women) - using men's RDA
        vitaminB1: 1.2, // mg (men) / 1.1 (women) - using men's RDA
        vitaminB2: 1.3, // mg (men) / 1.1 (women) - using men's RDA
        vitaminB3: 16, // mg (men) / 14 (women) - using men's RDA
        vitaminB5: 5, // mg
        vitaminB6: 1.3, // mg (men) / 1.3 (women)
        vitaminB7: 30, // mcg
        vitaminB9: 400, // mcg
        vitaminB12: 2.4, // mcg
        // Major Minerals
        calcium: 1000, // mg
        phosphorus: 700, // mg
        potassium: 3500, // mg
        sodium: 2300, // mg (upper limit)
        chloride: 2300, // mg
        magnesium: 400, // mg (men) / 310 (women) - using men's RDA
        sulfur: 1000, // mg (estimated)
        // Minor Minerals
        iron: 8, // mg (men) / 18 (women) - using men's RDA
        zinc: 11, // mg (men) / 8 (women) - using men's RDA
        iodine: 150, // mcg
        copper: 900, // mcg
        manganese: 2.3, // mg (men) / 1.8 (women) - using men's RDA
        selenium: 55, // mcg
        cobalt: 2.4, // mcg (as part of B12)
        fluoride: 4, // mg (men) / 3 (women) - using men's RDA
        chromium: 35, // mcg (men) / 25 (women) - using men's RDA
        molybdenum: 45, // mcg
      };

      handleUpdateGoalData({
        micronutrientGoals: {
          ...currentGoals,
          [nutrientKey]: {
            enabled,
            target: enabled ? (target !== undefined ? target : defaultTargets[nutrientKey] || 0) : 0
          }
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Edit Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fitness Goals</h1>
          <p className="text-gray-600">Set and track your fitness objectives</p>
        </div>
        <div className="flex space-x-2">
          {!goalData && (
            <Button onClick={initializeGoalData}>
              <Plus className="h-4 w-4 mr-2" />
              Create Goals
            </Button>
          )}
          {goalData && isEditing ? (
            <>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={() => setIsEditing(false)}>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </>
          ) : goalData ? (
            <Button onClick={() => setIsEditing(true)}>
              <Edit3 className="h-4 w-4 mr-2" />
              Edit Goals
            </Button>
          ) : null}
        </div>
      </div>

      {!goalData ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="max-w-md mx-auto">
              <Target className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Goals Set</h3>
              <p className="text-gray-600 mb-6">
                Start your fitness journey by creating your first set of goals. 
                Set target dates, body composition goals, and nutrition targets.
              </p>
              <Button onClick={initializeGoalData} size="lg">
                <Plus className="h-5 w-5 mr-2" />
                Create Your First Goals
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Goal Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">Start Date</p>
                {isEditing ? (
                  <Input
                    type="date"
                    value={goalData?.startDate ? (() => {
                      const date = new Date(goalData.startDate);
                      const year = date.getFullYear();
                      const month = String(date.getMonth() + 1).padStart(2, '0');
                      const day = String(date.getDate()).padStart(2, '0');
                      return `${year}-${month}-${day}`;
                    })() : ''}
                    onChange={(e) => {
                      const [year, month, day] = e.target.value.split('-').map(Number);
                      const selectedDate = new Date(year, month - 1, day, 12, 0, 0);
                      handleUpdateGoalData({ startDate: selectedDate });
                    }}
                    className="text-lg font-bold"
                  />
                ) : (
                  <p className="text-2xl font-bold text-gray-900">
                    {goalData?.startDate ? new Date(goalData.startDate).toLocaleDateString() : 'Not set'}
                  </p>
                )}
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center ml-4">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">Target Date</p>
                {isEditing ? (
                  <Input
                    type="date"
                    value={goalData?.targetDate ? (() => {
                      const date = new Date(goalData.targetDate);
                      const year = date.getFullYear();
                      const month = String(date.getMonth() + 1).padStart(2, '0');
                      const day = String(date.getDate()).padStart(2, '0');
                      return `${year}-${month}-${day}`;
                    })() : ''}
                    onChange={(e) => {
                      const [year, month, day] = e.target.value.split('-').map(Number);
                      const selectedDate = new Date(year, month - 1, day, 12, 0, 0);
                      handleUpdateGoalData({ targetDate: selectedDate });
                    }}
                    className="text-lg font-bold"
                  />
                ) : (
                  <p className="text-2xl font-bold text-gray-900">
                    {goalData?.targetDate ? new Date(goalData.targetDate).toLocaleDateString() : 'Not set'}
                  </p>
                )}
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center ml-4">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Days Remaining</p>
                <p className="text-2xl font-bold text-gray-900">
                  {goalData?.targetDate ? Math.ceil((new Date(goalData.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 0}
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Target className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Goals</p>
                <p className="text-2xl font-bold text-gray-900">{goalData?.fitnessGoals?.length || 0}</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Tiles */}
      <div className="space-y-6">
        {/* Weight Goals Tile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Scale className="h-5 w-5 text-blue-600" />
              <span>Weight Goals</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Start Weight</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.1"
                      value={goalData?.startWeight || ''}
                      onChange={(e) => handleUpdateGoalData({ startWeight: parseFloat(e.target.value) || 0 })}
                      className="w-24"
                    />
                  ) : (
                    <span className="text-lg font-semibold">{goalData?.startWeight || 0} kg</span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Target Weight</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.1"
                      value={goalData?.targetWeight || ''}
                      onChange={(e) => handleUpdateGoalData({ targetWeight: parseFloat(e.target.value) || 0 })}
                      className="w-24"
                    />
                  ) : (
                    <span className="text-lg font-semibold">{goalData?.targetWeight || 0} kg</span>
                  )}
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Start Muscle Mass</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.1"
                      value={goalData?.startMuscleMass || ''}
                      onChange={(e) => handleUpdateGoalData({ startMuscleMass: parseFloat(e.target.value) || 0 })}
                      className="w-24"
                    />
                  ) : (
                    <span className="text-lg font-semibold">{goalData?.startMuscleMass || 0} kg</span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Target Muscle Mass</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.1"
                      value={goalData?.targetMuscleMass || ''}
                      onChange={(e) => handleUpdateGoalData({ targetMuscleMass: parseFloat(e.target.value) || 0 })}
                      className="w-24"
                    />
                  ) : (
                    <span className="text-lg font-semibold">{goalData?.targetMuscleMass || 0} kg</span>
                  )}
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Start Body Fat</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.1"
                      value={goalData?.startBodyFat || ''}
                      onChange={(e) => handleUpdateGoalData({ startBodyFat: parseFloat(e.target.value) || 0 })}
                      className="w-24"
                    />
                  ) : (
                    <span className="text-lg font-semibold">{goalData?.startBodyFat || 0}%</span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Target Body Fat</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.1"
                      value={goalData?.targetBodyFat || ''}
                      onChange={(e) => handleUpdateGoalData({ targetBodyFat: parseFloat(e.target.value) || 0 })}
                      className="w-24"
                    />
                  ) : (
                    <span className="text-lg font-semibold">{goalData?.targetBodyFat || 0}%</span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Macronutrients Tile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Apple className="h-5 w-5 text-green-600" />
              <span>Daily Macronutrient Targets</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Calories</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={goalData?.targetCalories || ''}
                      onChange={(e) => handleUpdateGoalData({ targetCalories: parseInt(e.target.value) || 0 })}
                      className="w-24"
                    />
                  ) : (
                    <span className="text-lg font-semibold">{goalData?.targetCalories || 0} kcal</span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Protein</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={goalData?.targetProtein || ''}
                      onChange={(e) => handleUpdateGoalData({ targetProtein: parseInt(e.target.value) || 0 })}
                      className="w-24"
                    />
                  ) : (
                    <span className="text-lg font-semibold">{goalData?.targetProtein || 0} g</span>
                  )}
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Carbohydrates</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={goalData?.targetCarbs || ''}
                      onChange={(e) => handleUpdateGoalData({ targetCarbs: parseInt(e.target.value) || 0 })}
                      className="w-24"
                    />
                  ) : (
                    <span className="text-lg font-semibold">{goalData?.targetCarbs || 0} g</span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Fat</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={goalData?.targetFat || ''}
                      onChange={(e) => handleUpdateGoalData({ targetFat: parseInt(e.target.value) || 0 })}
                      className="w-24"
                    />
                  ) : (
                    <span className="text-lg font-semibold">{goalData?.targetFat || 0} g</span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Micronutrients Tile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-yellow-600" />
              <span>Micronutrient Tracking</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Vitamins Section */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <span className="h-3 w-3 bg-yellow-500 rounded-full mr-2"></span>
                  Vitamins
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { key: 'vitaminA', label: 'Vitamin A', unit: 'mcg' },
                    { key: 'vitaminD', label: 'Vitamin D', unit: 'mcg' },
                    { key: 'vitaminE', label: 'Vitamin E', unit: 'mg' },
                    { key: 'vitaminK', label: 'Vitamin K', unit: 'mcg' },
                    { key: 'vitaminC', label: 'Vitamin C', unit: 'mg' },
                    { key: 'vitaminB1', label: 'B1 (Thiamine)', unit: 'mg' },
                    { key: 'vitaminB2', label: 'B2 (Riboflavin)', unit: 'mg' },
                    { key: 'vitaminB3', label: 'B3 (Niacin)', unit: 'mg' },
                    { key: 'vitaminB5', label: 'B5 (Pantothenic Acid)', unit: 'mg' },
                    { key: 'vitaminB6', label: 'B6 (Pyridoxine)', unit: 'mg' },
                    { key: 'vitaminB7', label: 'B7 (Biotin)', unit: 'mcg' },
                    { key: 'vitaminB9', label: 'B9 (Folate/Folic Acid)', unit: 'mcg' },
                    { key: 'vitaminB12', label: 'B12 (Cobalamin)', unit: 'mcg' }
                  ].map((nutrient) => (
                    <div key={nutrient.key} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <label className="text-sm font-medium text-gray-900">
                            {nutrient.label}
                          </label>
                          <span className="text-xs text-gray-500">
                            ({nutrient.unit})
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        {/* Toggle Switch */}
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.enabled || false}
                            onChange={(e) => updateMicronutrientGoal(nutrient.key, e.target.checked)}
                          />
                          <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                        
                        {/* Target Input */}
                        {goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.enabled && (
                          <div className="w-20">
                            {isEditing ? (
                              <Input
                                type="number"
                                value={goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.target || ''}
                                onChange={(e) => updateMicronutrientGoal(nutrient.key, true, parseFloat(e.target.value) || 0)}
                                placeholder="0"
                                className="text-center text-sm"
                              />
                            ) : (
                              <div className="text-center p-1 bg-gray-50 rounded border">
                                <span className="text-xs font-medium">
                                  {goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.target || 0}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Major Minerals Section */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <span className="h-3 w-3 bg-blue-500 rounded-full mr-2"></span>
                  Major Minerals
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { key: 'calcium', label: 'Calcium', unit: 'mg' },
                    { key: 'phosphorus', label: 'Phosphorus', unit: 'mg' },
                    { key: 'potassium', label: 'Potassium', unit: 'mg' },
                    { key: 'sodium', label: 'Sodium', unit: 'mg' },
                    { key: 'chloride', label: 'Chloride', unit: 'mg' },
                    { key: 'magnesium', label: 'Magnesium', unit: 'mg' },
                    { key: 'sulfur', label: 'Sulfur', unit: 'mg' }
                  ].map((nutrient) => (
                    <div key={nutrient.key} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <label className="text-sm font-medium text-gray-900">
                            {nutrient.label}
                          </label>
                          <span className="text-xs text-gray-500">
                            ({nutrient.unit})
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        {/* Toggle Switch */}
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.enabled || false}
                            onChange={(e) => updateMicronutrientGoal(nutrient.key, e.target.checked)}
                          />
                          <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                        
                        {/* Target Input */}
                        {goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.enabled && (
                          <div className="w-20">
                            {isEditing ? (
                              <Input
                                type="number"
                                value={goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.target || ''}
                                onChange={(e) => updateMicronutrientGoal(nutrient.key, true, parseFloat(e.target.value) || 0)}
                                placeholder="0"
                                className="text-center text-sm"
                              />
                            ) : (
                              <div className="text-center p-1 bg-gray-50 rounded border">
                                <span className="text-xs font-medium">
                                  {goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.target || 0}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Minor Minerals Section */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <span className="h-3 w-3 bg-green-500 rounded-full mr-2"></span>
                  Minor Minerals (Trace Elements)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { key: 'iron', label: 'Iron', unit: 'mg' },
                    { key: 'zinc', label: 'Zinc', unit: 'mg' },
                    { key: 'iodine', label: 'Iodine', unit: 'mcg' },
                    { key: 'copper', label: 'Copper', unit: 'mcg' },
                    { key: 'manganese', label: 'Manganese', unit: 'mg' },
                    { key: 'selenium', label: 'Selenium', unit: 'mcg' },
                    { key: 'cobalt', label: 'Cobalt', unit: 'mcg' },
                    { key: 'fluoride', label: 'Fluoride', unit: 'mg' },
                    { key: 'chromium', label: 'Chromium', unit: 'mcg' },
                    { key: 'molybdenum', label: 'Molybdenum', unit: 'mcg' }
                  ].map((nutrient) => (
                <div key={nutrient.key} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <label className="text-sm font-medium text-gray-900">
                        {nutrient.label}
                      </label>
                      <span className="text-xs text-gray-500">
                        ({nutrient.unit})
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {/* Toggle Switch */}
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.enabled || false}
                        onChange={(e) => updateMicronutrientGoal(nutrient.key, e.target.checked)}
                      />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                    
                    {/* Target Input */}
                    {goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.enabled && (
                      <div className="w-20">
                        {isEditing ? (
                          <Input
                            type="number"
                            value={goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.target || ''}
                            onChange={(e) => updateMicronutrientGoal(nutrient.key, true, parseFloat(e.target.value) || 0)}
                            placeholder="0"
                            className="text-center text-sm"
                          />
                        ) : (
                          <div className="text-center p-1 bg-gray-50 rounded border">
                            <span className="text-xs font-medium">
                              {goalData?.micronutrientGoals?.[nutrient.key as keyof typeof goalData.micronutrientGoals]?.target || 0}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>💡 Pro Tip:</strong> Enable the toggle switches to start tracking specific micronutrients. Set your daily target values 
                to monitor your vitamin and mineral intake for optimal health and performance. Each nutrient has its own importance 
                for different bodily functions.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Goals & Reflections Tile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-purple-600" />
              <span>Fitness Goals & Reflections</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Fitness Goals Section */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-3">Fitness Goals</h4>
                <div className="flex items-center space-x-2 mb-3">
                  <Input
                    placeholder="Add a fitness goal..."
                    value={newFitnessGoal}
                    onChange={(e) => setNewFitnessGoal(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={addFitnessGoal} disabled={!newFitnessGoal.trim()} size="sm">
                    Add
                  </Button>
                </div>
                <div className="space-y-2">
                  {goalData?.fitnessGoals?.map((goal, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <span className="text-sm">{goal}</span>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => removeFitnessGoal(index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes Section */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-3">Notes & Reflections</h4>
                <textarea
                  placeholder="Add your thoughts, reflections, or notes about your fitness journey..."
                  value={goalData?.notes || ''}
                  onChange={(e) => handleUpdateGoalData({ notes: e.target.value })}
                  className="w-full h-24 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
        </>
      )}
    </div>
  );
}
