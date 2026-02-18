import React, { useState, useEffect } from 'react';
import { X, Utensils, Search, BookOpen, Plus, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import USDAFoodSearchModal from '@/components/USDAFoodSearchModal';
import BarcodeScanner from '@/components/BarcodeScanner';
import EatOutModal from '@/components/EatOutModal';
import { EnhancedFoodItem, FoodDataSource } from '@/services/foodApiService';
import { useRecipeStore } from '@/types/store';
import { FoodItem } from '@/types';
import toast from 'react-hot-toast';
import { convertToGrams } from '@/utils/unitConversions';
import { getUSDAFoodDetails, USDAServing } from '@/services/usdaApi';

interface FoodLoggingWidgetProps {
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
  preselectedRecipe?: any;
  mode?: string; // 'log' for meal logging, 'grocery' for adding to grocery list, 'ingredient' for recipe ingredients
  onAddToGroceryList?: (foodItem: FoodItem, quantity: string) => void;
  onAddIngredient?: (foodItem: any) => void;
}

export default function FoodLoggingWidget({ 
  isOpen, 
  onClose, 
  onLogFood,
  selectedDate = new Date(),
  title = "Food Options",
  preselectedRecipe = null,
  mode = 'log',
  onAddToGroceryList,
  onAddIngredient
}: FoodLoggingWidgetProps) {
  const navigate = useNavigate();
  const { recipes } = useRecipeStore();
  const [step, setStep] = useState<'select' | 'usda' | 'barcode' | 'recipe'>('select');
  const [selectedFood, setSelectedFood] = useState<any>(null);
  const [mealType, setMealType] = useState<string>('breakfast');
  const [servings, setServings] = useState<number>(1.0);
  const [ingredientQuantity, setIngredientQuantity] = useState<number>(1);
  const [ingredientUnit, setIngredientUnit] = useState<string>('cup');
  const [logDate, setLogDate] = useState<Date>(() => {
    const date = selectedDate || new Date();
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  });
  const [logTime, setLogTime] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes());
  });
  const [isUSDAModalOpen, setIsUSDAModalOpen] = useState(false);
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);
  const [isEatOutModalOpen, setIsEatOutModalOpen] = useState(false);
  const [usdaServings, setUSDAServings] = useState<USDAServing[]>([]);
  const [selectedServingIndex, setSelectedServingIndex] = useState<number>(0);


  // Reset state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setStep('select');
      setSelectedFood(null);
      setMealType('breakfast');
      setServings(1.0);
      setIngredientQuantity(1);
      setIngredientUnit('cup');
      const date = selectedDate || new Date();
      setLogDate(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
      const now = new Date();
      setLogTime(new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes()));
      setIsUSDAModalOpen(false);
      setIsBarcodeScannerOpen(false);
    }
  }, [isOpen, selectedDate]);

  // Handle preselected recipe
  useEffect(() => {
    if (isOpen && preselectedRecipe) {
      if (preselectedRecipe.id) {
        const latestRecipe = recipes.find(recipe => recipe.id === preselectedRecipe.id);
        if (latestRecipe) {
          setSelectedFood(latestRecipe);
        } else {
          setSelectedFood(preselectedRecipe);
        }
      } else {
        setSelectedFood(preselectedRecipe);
      }
      setStep('select');
    }
  }, [isOpen, preselectedRecipe, recipes]);

  const handleUSDAFoodSelect = async (recipe: any) => {
    console.log('FoodLoggingWidget - USDA food selected:', recipe);
    console.log('FoodLoggingWidget - Current mode:', mode);
    console.log('FoodLoggingWidget - onAddIngredient callback:', onAddIngredient);
    
    // If this is a USDA food, fetch serving details
    if (recipe.fdcId) {
      try {
        const foodDetails = await getUSDAFoodDetails(recipe.fdcId);
        console.log('FoodLoggingWidget - USDA food details:', foodDetails);
        
        // Extract available servings from foodPortions
        const servings = foodDetails.foodPortions || [];
        console.log('FoodLoggingWidget - Available servings:', servings);
        
        setUSDAServings(servings);
        setSelectedServingIndex(0);
      } catch (error) {
        console.error('FoodLoggingWidget - Error fetching USDA food details:', error);
        toast.error('Failed to load serving size options. Using default.');
        setUSDAServings([]);
        setSelectedServingIndex(0);
      }
    }
    
    setSelectedFood(recipe);
    setStep('select');
    setIsUSDAModalOpen(false);
  };

  const handleEnhancedFoodSelect = (enhancedFood: EnhancedFoodItem) => {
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

  const handleBarcodeFoodFound = (enhancedFood: EnhancedFoodItem) => {
    handleEnhancedFoodSelect(enhancedFood);
    setIsBarcodeScannerOpen(false);
  };

  const handleRestaurantFoodLog = (restaurantFood: any, servings: number, mealType: string, date: Date, time: Date) => {
    console.log('FoodLoggingWidget - Restaurant food logged:', restaurantFood);
    
    // Convert restaurant food to the format expected by onLogFood
    const foodItem = {
      id: restaurantFood.id || `restaurant-${Date.now()}`,
      title: restaurantFood.name,
      description: `${restaurantFood.restaurant} - ${restaurantFood.description}`,
      calories: restaurantFood.calories,
      protein: restaurantFood.protein,
      carbs: restaurantFood.carbs,
      fat: restaurantFood.fat,
      fiber: restaurantFood.fiber || 0,
      sugar: restaurantFood.sugar || 0,
      sodium: restaurantFood.sodium || 0,
      servingSize: restaurantFood.servingSize,
      servings: 1,
      prepTime: 0,
      cookTime: 0,
      ingredients: [],
      instructions: ['Restaurant food'],
      tags: [restaurantFood.category || 'restaurant'],
      dietType: [],
      origin: restaurantFood.restaurant,
      mealTime: ['any'],
      difficulty: 'easy',
      imageUrl: restaurantFood.imageUrl || '/api/placeholder/400/300',
      createdBy: 'restaurant',
      isShared: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      source: 'restaurant'
    };

    // Add the restaurant food to the recipe library
    const { addRecipe } = useRecipeStore.getState();
    addRecipe(foodItem);

    onLogFood({
      recipe: foodItem,
      mealType: mealType,
      servings: servings,
      date: date,
      time: time
    });
    
    setIsEatOutModalOpen(false);
    onClose();
  };

  const handleLogFood = () => {
    if (!selectedFood) return;
    
    console.log('FoodLoggingWidget - handleLogFood called');
    console.log('FoodLoggingWidget - selectedFood:', selectedFood);
    console.log('FoodLoggingWidget - mode:', mode);
    console.log('FoodLoggingWidget - onAddIngredient:', onAddIngredient);
    
    // Handle different modes
    if (mode === 'ingredient' && onAddIngredient) {
      console.log('FoodLoggingWidget - Calling onAddIngredient with:', selectedFood, ingredientQuantity, ingredientUnit);
      // For ingredient mode, pass the food item with quantity and unit
      // Use USDA serving description if available, otherwise use custom unit
      let unit = ingredientUnit;
      let servingWeight = 100; // Default USDA serving weight
      
      if (selectedFood?.fdcId && usdaServings.length > 0) {
        const selectedServing = usdaServings[selectedServingIndex];
        unit = selectedServing.description;
        servingWeight = selectedServing.gramWeight;
      }
      
      const ingredientData = {
        ...selectedFood,
        quantity: ingredientQuantity,
        unit: unit,
        servingWeight: servingWeight // Pass the gram weight for the selected serving
      };
      onAddIngredient(ingredientData);
      onClose();
      return;
    }
    
    if (mode === 'grocery' && onAddToGroceryList) {
      // For grocery mode, pass the food item with quantity
      onAddToGroceryList(selectedFood, servings.toString());
      onClose();
      return;
    }
    
    // Default behavior for 'log' mode
    // Combine the selected date with the selected time
    const combinedDateTime = new Date(
      logDate.getFullYear(),
      logDate.getMonth(),
      logDate.getDate(),
      logTime.getHours(),
      logTime.getMinutes(),
      0,
      0
    );
    
    console.log('FoodLoggingWidget - logDate:', logDate);
    console.log('FoodLoggingWidget - logDate.toDateString():', logDate.toDateString());
    console.log('FoodLoggingWidget - logTime:', logTime);
    console.log('FoodLoggingWidget - logTime.toTimeString():', logTime.toTimeString());
    console.log('FoodLoggingWidget - combinedDateTime:', combinedDateTime);
    console.log('FoodLoggingWidget - combinedDateTime.toDateString():', combinedDateTime.toDateString());
    console.log('FoodLoggingWidget - combinedDateTime.toTimeString():', combinedDateTime.toTimeString());
    
    // Ensure we have the full recipe object from store if available
    let recipeToLog = selectedFood;
    if (selectedFood?.id) {
      const fullRecipe = recipes.find(r => r.id === selectedFood.id);
      if (fullRecipe) {
        recipeToLog = fullRecipe;
      }
    }
    
    // Validate recipe has required fields
    if (!recipeToLog || !recipeToLog.id || !recipeToLog.title) {
      console.error('FoodLoggingWidget - Invalid recipe object:', recipeToLog);
      toast.error('Invalid recipe data. Please try selecting the recipe again.');
      return;
    }
    
    onLogFood({
      recipe: recipeToLog,
      mealType: mealType,
      servings: servings,
      date: combinedDateTime,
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
                {mode === 'log' 
                  ? `Choose what to log for ${selectedDate.toLocaleDateString()}`
                  : mode === 'ingredient'
                  ? 'Search and add ingredients to your recipe'
                  : 'Search and add foods to your grocery list'
                }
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

                        {mode !== 'ingredient' && (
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
                                  if (value === '') {
                                    setServings(1.0);
                                    return;
                                  }
                                  const numValue = parseFloat(value);
                                  if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                                    setServings(numValue);
                                  }
                                }}
                                className="w-full"
                              />
                              <div className="mt-2">
                                <p className="text-xs text-gray-500">
                                  Enter any value from 0 to 100: 0.2, 0.166, 2.5, 25.5, etc.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {mode !== 'ingredient' && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Date Consumed
                              </label>
                              <Input
                                type="date"
                                value={logDate.toISOString().split('T')[0]}
                                onChange={(e) => {
                                  const [year, month, day] = e.target.value.split('-').map(Number);
                                  const newDate = new Date(year, month - 1, day);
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
                                  const newTime = new Date(logDate.getFullYear(), logDate.getMonth(), logDate.getDate(), hours, minutes);
                                  setLogTime(newTime);
                                }}
                                className="w-full"
                              />
                            </div>
                          </div>
                        )}

                        {mode === 'ingredient' && (
                          <div className="bg-blue-50 p-3 rounded border border-blue-200">
                            <h4 className="font-medium text-blue-900 mb-3">Ingredient Details:</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-sm font-medium text-blue-700 mb-1">
                                  Quantity
                                </label>
                                <Input
                                  type="number"
                                  value={ingredientQuantity}
                                  onChange={(e) => setIngredientQuantity(parseFloat(e.target.value) || 1)}
                                  min="0.1"
                                  step="0.1"
                                  className="border-blue-300 focus:border-blue-500 focus:ring-blue-500"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-blue-700 mb-1">
                                  {selectedFood?.fdcId && usdaServings.length > 0 ? 'USDA Serving Size' : 'Unit'}
                                </label>
                                {selectedFood?.fdcId && usdaServings.length > 0 ? (
                                  <select
                                    value={selectedServingIndex}
                                    onChange={(e) => setSelectedServingIndex(parseInt(e.target.value))}
                                    className="w-full p-2 border border-blue-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                  >
                                    {usdaServings.map((serving, index) => (
                                      <option key={index} value={index}>
                                        {serving.description} ({serving.gramWeight}g)
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <select
                                    value={ingredientUnit}
                                    onChange={(e) => setIngredientUnit(e.target.value)}
                                    className="w-full p-2 border border-blue-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                  >
                                    <option value="cup">cup</option>
                                    <option value="g">grams (g)</option>
                                    <option value="oz">ounces (oz)</option>
                                    <option value="lb">pounds (lb)</option>
                                    <option value="tbsp">tablespoon (tbsp)</option>
                                    <option value="tsp">teaspoon (tsp)</option>
                                    <option value="ml">milliliters (ml)</option>
                                    <option value="liter">liter</option>
                                    <option value="item">item</option>
                                    <option value="serving">serving</option>
                                  </select>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="bg-white p-3 rounded border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-2">
                            {mode === 'ingredient' 
                              ? (() => {
                                  if (selectedFood?.fdcId && usdaServings.length > 0) {
                                    const selectedServing = usdaServings[selectedServingIndex];
                                    return `Total for ${ingredientQuantity} ${selectedServing.description}:`;
                                  }
                                  return `Total for ${ingredientQuantity} ${ingredientUnit}:`;
                                })()
                              : `Total for ${servings} serving${servings !== 1 ? 's' : ''}:`
                            }
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                            {mode === 'ingredient' ? (() => {
                              // Calculate the multiplier based on USDA serving or custom unit
                              let multiplier;
                              let displayLabel;
                              
                              if (selectedFood?.fdcId && usdaServings.length > 0) {
                                // Use USDA serving sizes
                                const selectedServing = usdaServings[selectedServingIndex];
                                multiplier = (selectedServing.gramWeight / 100) * ingredientQuantity;
                                displayLabel = `${ingredientQuantity} ${selectedServing.description}`;
                              } else {
                                // Use custom unit
                                multiplier = ingredientUnit === 'serving' 
                                  ? ingredientQuantity 
                                  : convertToGrams(ingredientQuantity, ingredientUnit, selectedFood.title || selectedFood.name) / 100;
                                displayLabel = `${ingredientQuantity} ${ingredientUnit}`;
                              }
                              
                              return (
                                <>
                                  <span><strong>{Math.round(selectedFood.calories * multiplier)}</strong> cal</span>
                                  <span><strong>{Math.round(selectedFood.protein * multiplier * 10) / 10}</strong>g protein</span>
                                  <span><strong>{Math.round(selectedFood.carbs * multiplier * 10) / 10}</strong>g carbs</span>
                                  <span><strong>{Math.round(selectedFood.fat * multiplier * 10) / 10}</strong>g fat</span>
                                </>
                              );
                            })() : (
                              <>
                                <span><strong>{Math.round(selectedFood.calories * servings)}</strong> cal</span>
                                <span><strong>{Math.round(selectedFood.protein * servings * 10) / 10}</strong>g protein</span>
                                <span><strong>{Math.round(selectedFood.carbs * servings * 10) / 10}</strong>g carbs</span>
                                <span><strong>{Math.round(selectedFood.fat * servings * 10) / 10}</strong>g fat</span>
                              </>
                            )}
                          </div>
                          
                          {/* Micronutrients */}
                          {(selectedFood.fiber || selectedFood.sugar || selectedFood.sodium) && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm text-gray-600 mt-2 pt-2 border-t border-gray-200">
                              {mode === 'ingredient' ? (() => {
                                // Calculate the multiplier based on USDA serving or custom unit
                                let multiplier;
                                if (selectedFood?.fdcId && usdaServings.length > 0) {
                                  const selectedServing = usdaServings[selectedServingIndex];
                                  multiplier = (selectedServing.gramWeight / 100) * ingredientQuantity;
                                } else {
                                  multiplier = ingredientUnit === 'serving' 
                                    ? ingredientQuantity 
                                    : convertToGrams(ingredientQuantity, ingredientUnit, selectedFood.title || selectedFood.name) / 100;
                                }
                                
                                return (
                                  <>
                                    {selectedFood.fiber && (
                                      <span><strong>{Math.round(selectedFood.fiber * multiplier * 10) / 10}</strong>g fiber</span>
                                    )}
                                    {selectedFood.sugar && (
                                      <span><strong>{Math.round(selectedFood.sugar * multiplier * 10) / 10}</strong>g sugar</span>
                                    )}
                                    {selectedFood.sodium && (
                                      <span><strong>{Math.round(selectedFood.sodium * multiplier * 10) / 10}</strong>mg sodium</span>
                                    )}
                                  </>
                                );
                              })() : (
                                <>
                                  {selectedFood.fiber && (
                                    <span><strong>{Math.round(selectedFood.fiber * servings * 10) / 10}</strong>g fiber</span>
                                  )}
                                  {selectedFood.sugar && (
                                    <span><strong>{Math.round(selectedFood.sugar * servings * 10) / 10}</strong>g sugar</span>
                                  )}
                                  {selectedFood.sodium && (
                                    <span><strong>{Math.round(selectedFood.sodium * servings * 10) / 10}</strong>mg sodium</span>
                                  )}
                                </>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex space-x-3 pt-2">
                          <Button 
                            onClick={handleLogFood}
                            className="flex-1"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            {mode === 'ingredient' 
                              ? 'Add to Recipe' 
                              : mode === 'grocery' 
                              ? 'Add to Grocery List'
                              : 'Log This Food'
                            }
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
                      {mode === 'log' ? 'What would you like to log?' : 'What would you like to add?'}
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* USDA Database - Primary search option */}
                      <Card className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-blue-300 border-green-200">
                        <CardContent 
                          className="p-6 text-center"
                          onClick={() => {
                            console.log('FoodLoggingWidget - Opening USDA modal, mode:', mode);
                            setIsUSDAModalOpen(true);
                          }}
                        >
                          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="h-8 w-8 text-green-600" />
                          </div>
                          <h4 className="font-semibold text-gray-900 mb-2">Food Search</h4>
                          <p className="text-sm text-gray-600">
                            Search 1M+ foods with flexible matching
                          </p>
                          <div className="mt-3 text-xs text-green-600 font-medium">
                            Try: "skimmed milk", "chicken", "apple"
                          </div>
                        </CardContent>
                      </Card>

                      {/* Eat Out - Restaurant foods */}
                      <Card className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-blue-300 border-orange-200">
                        <CardContent 
                          className="p-6 text-center"
                          onClick={() => setIsEatOutModalOpen(true)}
                        >
                          <div className="h-16 w-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Utensils className="h-8 w-8 text-orange-600" />
                          </div>
                          <h4 className="font-semibold text-gray-900 mb-2">Eat Out</h4>
                          <p className="text-sm text-gray-600">
                            Restaurant foods & custom items
                          </p>
                          <div className="mt-3 text-xs text-orange-600 font-medium">
                            McDonald's, Burger King, etc.
                          </div>
                        </CardContent>
                      </Card>

                      {/* Barcode Scanner */}
                      <Card className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-blue-300">
                        <CardContent 
                          className="p-6 text-center"
                          onClick={() => setIsBarcodeScannerOpen(true)}
                        >
                          <div className="h-16 w-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="h-8 w-8 text-purple-600" />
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

                      {/* Recipes - only for meal logging */}
                      {mode === 'log' && (
                        <Card className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-blue-300">
                          <CardContent 
                            className="p-6 text-center"
                            onClick={() => {
                              onClose();
                              navigate('/recipes');
                            }}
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
                      )}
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

      <BarcodeScanner
        isOpen={isBarcodeScannerOpen}
        onClose={() => setIsBarcodeScannerOpen(false)}
        onFoodFound={handleBarcodeFoodFound}
      />

      <EatOutModal
        isOpen={isEatOutModalOpen}
        onClose={() => setIsEatOutModalOpen(false)}
        onLogFood={handleRestaurantFoodLog}
      />
    </>
  );
}
