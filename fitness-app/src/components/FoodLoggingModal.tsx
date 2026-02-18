import React, { useState } from 'react';
import { X, Utensils, Search, BookOpen, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import USDAFoodSearchModal from '@/components/USDAFoodSearchModal';
import BarcodeScanner from '@/components/BarcodeScanner';
import { EnhancedFoodItem, FoodDataSource } from '@/services/foodApiService';
import { useRecipeStore } from '@/types/store';

interface FoodLoggingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogFood: (foodData: {
    recipe: any;
    mealType: string;
    servings: number;
    date: Date;
    time: Date;
  }) => void;
  selectedDate?: Date;
  title?: string;
  preselectedRecipe?: any; // When coming from recipes page
}

export default function FoodLoggingModal({ 
  isOpen, 
  onClose, 
  onLogFood,
  selectedDate = new Date(),
  title = "Log Food",
  preselectedRecipe = null
}: FoodLoggingModalProps) {
  const navigate = useNavigate();
  const { recipes } = useRecipeStore();
  const [step, setStep] = useState<'select' | 'usda' | 'barcode' | 'recipe'>('select');
  const [selectedFood, setSelectedFood] = useState<any>(null);
  const [mealType, setMealType] = useState<string>('breakfast');
  const [servings, setServings] = useState<number>(1.0);
  const [logDate, setLogDate] = useState<Date>(() => {
    // Ensure we create a date in local timezone without time components
    const date = selectedDate || new Date();
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  });
  const [logTime, setLogTime] = useState<Date>(() => {
    // Initialize with current time
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes());
  });
  const [isUSDAModalOpen, setIsUSDAModalOpen] = useState(false);
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);

  // Reset state when modal opens/closes
  React.useEffect(() => {
    if (!isOpen) {
      setStep('select');
      setSelectedFood(null);
      setMealType('breakfast');
      setServings(1.0);
      // Reset dates properly without timezone issues
      const date = selectedDate || new Date();
      setLogDate(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
      const now = new Date();
      setLogTime(new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes()));
      setIsUSDAModalOpen(false);
      setIsBarcodeScannerOpen(false);
    }
  }, [isOpen, selectedDate]);

  // Handle preselected recipe - fetch latest version from store
  React.useEffect(() => {
    if (isOpen && preselectedRecipe) {
      // If preselectedRecipe has an id, fetch the latest version from the store
      if (preselectedRecipe.id) {
        const latestRecipe = recipes.find(recipe => recipe.id === preselectedRecipe.id);
        if (latestRecipe) {
          console.log('FoodLoggingModal: Using latest recipe data for logging:', latestRecipe);
          setSelectedFood(latestRecipe);
        } else {
          console.log('FoodLoggingModal: Recipe not found in store, using preselected data:', preselectedRecipe);
          setSelectedFood(preselectedRecipe);
        }
      } else {
        setSelectedFood(preselectedRecipe);
      }
      setStep('select');
    }
  }, [isOpen, preselectedRecipe, recipes]);

  const handleUSDAFoodSelect = (recipe: any) => {
    setSelectedFood(recipe);
    setStep('select');
    setIsUSDAModalOpen(false);
  };



  const handleGoToRecipes = () => {
    onClose(); // Close the modal first
    navigate('/recipes'); // Navigate to recipes page
  };

  const handleEnhancedFoodSelect = (enhancedFood: EnhancedFoodItem) => {
    // Convert EnhancedFoodItem to Recipe format for compatibility
    const recipe = {
      id: enhancedFood.id,
      title: enhancedFood.name,
      description: `${enhancedFood.brand ? enhancedFood.brand + ' - ' : ''}${enhancedFood.source === FoodDataSource.OPEN_FOOD_FACTS ? 'Open Food Facts' : 'USDA'}`,
      calories: enhancedFood.calories,
      protein: enhancedFood.protein,
      carbs: enhancedFood.carbs,
      fat: enhancedFood.fat,
      fiber: enhancedFood.fiber || 0,
      sugar: enhancedFood.sugar || 0,
      sodium: enhancedFood.sodium || 0,
      servings: 1,
      prepTime: 0,
      cookTime: 0,
      ingredients: enhancedFood.ingredients ? enhancedFood.ingredients.split(',').map(ing => ({ id: Date.now().toString(), name: ing.trim(), quantity: 1, unit: 'g', calories: 0, protein: 0, carbs: 0, fat: 0 })) : [],
      instructions: ['Ready to eat'],
      tags: enhancedFood.allergens || [],
      dietType: [],
      origin: enhancedFood.source === FoodDataSource.OPEN_FOOD_FACTS ? 'Global' : 'US',
      mealTime: ['any'],
      difficulty: 'easy',
      imageUrl: '/api/placeholder/400/300',
      createdBy: 'system',
      isShared: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setSelectedFood(recipe);
    setStep('select');
  };

  const handleBarcodeScan = () => {
    setIsBarcodeScannerOpen(true);
  };

  const handleBarcodeFoodFound = (enhancedFood: EnhancedFoodItem) => {
    handleEnhancedFoodSelect(enhancedFood);
    setIsBarcodeScannerOpen(false);
  };

  // Use the recipe's stored nutrition values directly (they should be per-serving)
  const getRecipeNutrition = (recipe: any) => {
    return recipe; // Return as-is since stored values should be correct
  };

  const handleLogFood = () => {
    if (!selectedFood) return;
    
    // Create a combined date-time object without timezone issues
    const combinedDateTime = new Date(
      logDate.getFullYear(),
      logDate.getMonth(),
      logDate.getDate(),
      logTime.getHours(),
      logTime.getMinutes(),
      0,
      0
    );
    
    
    // Use the selectedFood as-is for logging
    const recipeToLog = selectedFood;
    
    onLogFood({
      recipe: recipeToLog,
      mealType: mealType,
      servings: servings,
      date: logDate,
      time: combinedDateTime
    });
    
    onClose();
  };

  const mealTypeOptions = [
    { value: 'breakfast', label: 'Breakfast' },
    { value: 'lunch', label: 'Lunch' },
    { value: 'dinner', label: 'Dinner' },
    { value: 'snack', label: 'Snack' }
  ];

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
              <p className="text-sm text-gray-600">
                Choose what to log for {selectedDate.toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="p-6">
            {step === 'select' && (
              <div className="space-y-6">
                {selectedFood && (
                  <Card className="border-green-200 bg-green-50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center">
                        <Utensils className="h-5 w-5 mr-2 text-green-600" />
                        Selected Food
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{selectedFood.title}</h3>
                          <p className="text-sm text-gray-600">{selectedFood.description}</p>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div className="bg-white p-2 rounded border">
                            <span className="text-gray-600">Calories:</span>
                            <span className="font-semibold ml-1">{Math.round(selectedFood.calories)}</span>
                          </div>
                          <div className="bg-white p-2 rounded border">
                            <span className="text-gray-600">Protein:</span>
                            <span className="font-semibold ml-1">{selectedFood.protein}g</span>
                          </div>
                          <div className="bg-white p-2 rounded border">
                            <span className="text-gray-600">Carbs:</span>
                            <span className="font-semibold ml-1">{selectedFood.carbs}g</span>
                          </div>
                          <div className="bg-white p-2 rounded border">
                            <span className="text-gray-600">Fat:</span>
                            <span className="font-semibold ml-1">{selectedFood.fat}g</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Meal Type
                            </label>
                            <Select
                              value={mealType}
                              onChange={(value) => setMealType(value)}
                              options={mealTypeOptions}
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Servings
                            </label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              step="0.001"
                              value={servings}
                              onChange={(e) => {
                                const value = e.target.value;
                                
                                // Allow empty input for typing
                                if (value === '') {
                                  setServings(1.0);
                                  return;
                                }
                                
                                const numValue = parseFloat(value);
                                
                                // Allow any valid decimal number from 0 to 100
                                if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                                  setServings(numValue);
                                }
                              }}
                              className="w-full"
                            />
                            <div className="mt-2">
                              <p className="text-xs text-gray-500">
                                Enter any value from 0 to 100: 0.2, 0.166, 2.5, 25.5, etc.
                                <br />
                                <span className="text-gray-400">Examples: 0.166 (1/6), 0.2 (1/5), 2.5 (2.5 servings), 50 (50 servings)</span>
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Date Consumed
                            </label>
                            <Input
                              type="date"
                              value={logDate.toISOString().split('T')[0]}
                              onChange={(e) => {
                                // Parse date without timezone conversion
                                const [year, month, day] = e.target.value.split('-').map(Number);
                                const newDate = new Date(year, month - 1, day); // month is 0-indexed
                                setLogDate(newDate);
                              }}
                              className="w-full"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Time Consumed
                            </label>
                            <Input
                              type="time"
                              value={logTime.toTimeString().slice(0, 5)}
                              onChange={(e) => {
                                const [hours, minutes] = e.target.value.split(':').map(Number);
                                // Create time without timezone issues
                                const newTime = new Date(logDate.getFullYear(), logDate.getMonth(), logDate.getDate(), hours, minutes);
                                setLogTime(newTime);
                              }}
                              className="w-full"
                            />
                            <div className="mt-2">
                              <p className="text-xs text-gray-500">
                                When did you actually consume this meal?
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="bg-white p-3 rounded border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-2">
                            Total for {servings} serving{servings !== 1 ? 's' : ''}:
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                            <span><strong>{Math.round(selectedFood.calories * servings)}</strong> cal</span>
                            <span><strong>{Math.round(selectedFood.protein * servings * 10) / 10}</strong>g protein</span>
                            <span><strong>{Math.round(selectedFood.carbs * servings * 10) / 10}</strong>g carbs</span>
                            <span><strong>{Math.round(selectedFood.fat * servings * 10) / 10}</strong>g fat</span>
                          </div>
                        </div>

                        <div className="flex space-x-3 pt-2">
                          <Button 
                            onClick={handleLogFood}
                            className="flex-1"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Log This Food
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => setSelectedFood(null)}
                          >
                            Choose Different Food
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {!selectedFood && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 text-center mb-6">
                      What would you like to log?
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <Card className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-blue-300">
                        <CardContent 
                          className="p-6 text-center"
                          onClick={handleBarcodeScan}
                        >
                          <div className="h-16 w-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="h-8 w-8 text-orange-600" />
                          </div>
                          <h4 className="font-semibold text-gray-900 mb-2">Scan Barcode</h4>
                          <p className="text-sm text-gray-600">
                            Scan product barcodes with your camera
                          </p>
                          <div className="mt-3 text-xs text-gray-500">
                            Powered by Open Food Facts
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-blue-300">
                        <CardContent 
                          className="p-6 text-center"
                          onClick={() => setIsUSDAModalOpen(true)}
                        >
                          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="h-8 w-8 text-green-600" />
                          </div>
                          <h4 className="font-semibold text-gray-900 mb-2">USDA Database</h4>
                          <p className="text-sm text-gray-600">
                            Official US nutrition data for whole foods
                          </p>
                          <div className="mt-3 text-xs text-gray-500">
                            Try: apple, chicken breast, whole milk
                          </div>
                        </CardContent>
                      </Card>


                      <Card className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-blue-300">
                        <CardContent 
                          className="p-6 text-center"
                          onClick={handleGoToRecipes}
                        >
                          <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <BookOpen className="h-8 w-8 text-blue-600" />
                          </div>
                          <h4 className="font-semibold text-gray-900 mb-2">Choose Recipe</h4>
                          <p className="text-sm text-gray-600">
                            Browse your saved recipes and create new ones
                          </p>
                          <div className="mt-3 text-xs text-gray-500">
                            Goes to recipes page to select or create
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      <USDAFoodSearchModal
        isOpen={isUSDAModalOpen}
        onClose={() => setIsUSDAModalOpen(false)}
        onSelectFood={handleUSDAFoodSelect}
        title="Search USDA Food Database"
        dataSource="usda"
      />


      {/* Barcode Scanner Modal */}
      <BarcodeScanner
        isOpen={isBarcodeScannerOpen}
        onClose={() => setIsBarcodeScannerOpen(false)}
        onFoodFound={handleBarcodeFoodFound}
      />
    </>
  );
}
