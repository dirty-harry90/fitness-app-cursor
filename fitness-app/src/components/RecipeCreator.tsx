import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Search, ChefHat, Clock, Users, Save, ArrowLeft, ArrowRight, Trash2, Camera } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import FoodLoggingWidget from '@/components/FoodLoggingWidget';
import { Recipe, Ingredient } from '@/types';
import { EnhancedFoodItem } from '@/services/foodApiService';
import { calculateActualNutrition, convertToGrams as convertToGramsUtils } from '@/utils/unitConversions';
import { useUserStore } from '@/types/store';
import { DietType, MealTime } from '@/types';

interface RecipeCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveRecipe: (recipe: Recipe) => void;
  recipeToEdit?: Recipe;
}

interface RecipeIngredient {
  id: string;
  usdaFood: any;
  quantity: number;
  unit: string;
  notes?: string;
}

export default function RecipeCreator({ isOpen, onClose, onSaveRecipe, recipeToEdit }: RecipeCreatorProps) {
  const { user } = useUserStore();
  const [step, setStep] = useState<'info' | 'ingredients' | 'instructions' | 'review'>('info');
  const [isIngredientSearchModalOpen, setIsIngredientSearchModalOpen] = useState(false);

  // Get user display name (same logic as HomePage)
  let displayName = 'User';
  try {
    const saved = localStorage.getItem('profile-data');
    const parsed = saved ? JSON.parse(saved) : null as any;
    const firstName = user?.firstName || parsed?.firstName;
    const lastName = user?.lastName || parsed?.lastName;
    const combined = [firstName, lastName].filter(Boolean).join(' ').trim();
    displayName = combined || user?.name || parsed?.name || 'User';
  } catch {}

  // Update author field when component mounts or displayName changes
  useEffect(() => {
    setRecipeInfo(prev => ({ ...prev, author: displayName }));
  }, [displayName]);
  
  // Recipe basic information
  const [recipeInfo, setRecipeInfo] = useState({
    title: '',
    description: '',
    prepTime: 15,
    cookTime: 30,
    servings: 4,
    difficulty: 'easy',
    dietType: [] as string[],
    mealTime: [] as string[],
    origin: '',
    tags: [] as string[],
    imageUrl: '',
    mealType: 'breakfast', // breakfast, lunch, dinner, snack
    author: displayName
  });

  // Recipe ingredients
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([]);
  
  // Recipe instructions
  const [instructions, setInstructions] = useState<string[]>(['']);

  // Reset or populate state when modal opens/closes
  React.useEffect(() => {
    if (!isOpen) {
      setStep('info');
      setRecipeInfo({
        title: '',
        description: '',
        prepTime: 15,
        cookTime: 30,
        servings: 4,
        difficulty: 'easy',
        dietType: [],
        mealTime: [],
        origin: '',
        tags: [],
        imageUrl: '',
        mealType: 'breakfast',
        author: displayName
      });
      setIngredients([]);
      setInstructions(['']);
      setIsIngredientSearchModalOpen(false);
    } else if (isOpen && recipeToEdit) {
      // Populate fields with existing recipe data for editing
      setRecipeInfo({
        title: recipeToEdit.title,
        description: recipeToEdit.description,
        prepTime: recipeToEdit.prepTime,
        cookTime: recipeToEdit.cookTime,
        servings: recipeToEdit.servings,
        difficulty: recipeToEdit.difficulty,
        dietType: recipeToEdit.dietType || [],
        mealTime: recipeToEdit.mealTime || [],
        origin: recipeToEdit.origin || '',
        tags: recipeToEdit.tags || [],
        imageUrl: recipeToEdit.imageUrl || '',
        mealType: recipeToEdit.mealType || 'breakfast',
        author: recipeToEdit.author || displayName
      });
      
      // Convert recipe ingredients to RecipeIngredient format
      const convertedIngredients: RecipeIngredient[] = recipeToEdit.ingredients.map(ing => ({
        id: ing.id,
        usdaFood: {
          title: ing.name,
          name: ing.name,
          calories: ing.calories / ing.quantity || 0,
          protein: ing.protein / ing.quantity || 0,
          carbs: ing.carbs / ing.quantity || 0,
          fat: ing.fat / ing.quantity || 0,
          fiber: (ing as any).fiber / ing.quantity || 0,
          sugar: (ing as any).sugar / ing.quantity || 0,
          sodium: (ing as any).sodium / ing.quantity || 0
        },
        quantity: ing.quantity,
        unit: ing.unit,
        notes: ''
      }));
      setIngredients(convertedIngredients);
      
      // Set instructions
      setInstructions(recipeToEdit.instructions || ['']);
    }
  }, [isOpen, recipeToEdit, displayName]);

  // Handle food selection from unified widget
  const handleAddIngredientFromWidget = (ingredientData: any) => {
    console.log('RecipeCreator - handleAddIngredientFromWidget called with:', ingredientData);
    
    // Ensure the servingWeight is preserved from the ingredient data
    const usdaFoodWithServingWeight = {
      ...ingredientData,
      servingWeight: ingredientData.servingWeight || ingredientData.servingSize || 100
    };
    
    const newIngredient: RecipeIngredient = {
      id: `ingredient-${Date.now()}`,
      usdaFood: usdaFoodWithServingWeight,
      quantity: ingredientData.quantity || 1,
      unit: ingredientData.unit || 'serving',
      notes: ''
    };
    console.log('RecipeCreator - Creating new ingredient:', newIngredient);
    setIngredients(prev => {
      const updated = [...prev, newIngredient];
      console.log('RecipeCreator - Updated ingredients:', updated);
      return updated;
    });
    setIsIngredientSearchModalOpen(false);
    alert(`Successfully added ${ingredientData.title || ingredientData.name} (${ingredientData.quantity} ${ingredientData.unit}) to your recipe ingredients!`);
  };

  // Remove ingredient
  const removeIngredient = (ingredientId: string) => {
    setIngredients(prev => prev.filter(ing => ing.id !== ingredientId));
  };

  // Update ingredient quantity
  const updateIngredientQuantity = (ingredientId: string, quantity: number) => {
    setIngredients(prev => prev.map(ing => 
      ing.id === ingredientId ? { ...ing, quantity } : ing
    ));
  };

  // Update ingredient unit
  const updateIngredientUnit = (ingredientId: string, unit: string) => {
    setIngredients(prev => prev.map(ing => 
      ing.id === ingredientId ? { ...ing, unit } : ing
    ));
  };

  // Add instruction step
  const addInstruction = () => {
    setInstructions(prev => [...prev, '']);
  };

  // Update instruction
  const updateInstruction = (index: number, instruction: string) => {
    setInstructions(prev => prev.map((inst, i) => i === index ? instruction : inst));
  };

  // Remove instruction
  const removeInstruction = (index: number) => {
    setInstructions(prev => prev.filter((_, i) => i !== index));
  };

  // Unit conversion helper (simplified for backward compatibility)
  const convertToGrams = (quantity: number, unit: string, foodKey?: string): number => {
    if (foodKey) {
      return convertToGramsUtils(quantity, unit, foodKey);
    }
    
    const conversions: { [key: string]: number } = {
      'g': 1,           // grams
      'kg': 1000,       // kilograms
      'mg': 0.001,      // milligrams
      'oz': 28.3495,    // ounces
      'lb': 453.592,    // pounds
      'cup': 250,       // cups (approximate)
      'tbsp': 15,       // tablespoons
      'tsp': 5,         // teaspoons
      'ml': 1,          // milliliters (approximate for water)
      'l': 1000,        // liters
      'serving': 100,   // serving (default to 100g)
      'piece': 100,     // piece (default to 100g)
      'slice': 30,      // slice (approximate)
      'medium': 118,    // medium banana (118g)
      'large': 136,     // large banana (136g)
      'small': 81,      // small banana (81g)
      'banana': 118     // banana (medium size default)
    };
    
    return quantity * (conversions[unit] || 1);
  };

  // Calculate total nutrition
  const totalNutrition = React.useMemo(() => {
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalFiber = 0;
    let totalSugar = 0;
    let totalSodium = 0;

    ingredients.forEach(ingredient => {
      const food = ingredient.usdaFood;
      const quantity = ingredient.quantity;
      const unit = ingredient.unit;
      
      // Use the USDA serving weight if available, otherwise use custom conversion
      let quantityInGrams;
      if (food.servingWeight) {
        // Use the specific serving weight from USDA (e.g., 50.3g for 1 egg)
        quantityInGrams = quantity * food.servingWeight;
      } else {
        // Fallback to custom unit conversion
        quantityInGrams = convertToGrams(quantity, unit, food.title || food.name || '');
      }
      
      const servingSize = 100; // USDA data is always per 100g
      
      // Convert from per-100g values to actual quantity in grams
      totalCalories += ((food.calories || 0) / servingSize) * quantityInGrams;
      totalProtein += ((food.protein || 0) / servingSize) * quantityInGrams;
      totalCarbs += ((food.carbs || 0) / servingSize) * quantityInGrams;
      totalFat += ((food.fat || 0) / servingSize) * quantityInGrams;
      totalFiber += ((food.fiber || 0) / servingSize) * quantityInGrams;
      totalSugar += ((food.sugar || 0) / servingSize) * quantityInGrams;
      totalSodium += ((food.sodium || 0) / servingSize) * quantityInGrams;
    });

    return {
      calories: Math.round(totalCalories * 100) / 100,
      protein: Math.round(totalProtein * 100) / 100,
      carbs: Math.round(totalCarbs * 100) / 100,
      fat: Math.round(totalFat * 100) / 100,
      fiber: Math.round(totalFiber * 100) / 100,
      sugar: Math.round(totalSugar * 100) / 100,
      sodium: Math.round(totalSodium * 100) / 100
    };
  }, [ingredients]);

  // Handle save recipe
  const handleSaveRecipe = () => {
    if (!recipeInfo.title.trim()) {
      alert('Please enter a recipe title');
      return;
    }

    if (ingredients.length === 0) {
      alert('Please add at least one ingredient');
      return;
    }

    const filteredInstructions = instructions.filter(inst => inst.trim());
    if (filteredInstructions.length === 0) {
      alert('Please add at least one instruction');
      return;
    }

    // Use existing recipe ID if editing
    const recipeId = recipeToEdit ? recipeToEdit.id : `recipe-${Date.now()}`;

    const recipe: Recipe = {
      id: recipeId,
      title: recipeInfo.title,
      description: recipeInfo.description,
      imageUrl: recipeInfo.imageUrl,
      calories: Math.round((totalNutrition.calories / recipeInfo.servings) * 100) / 100,
      protein: Math.round((totalNutrition.protein / recipeInfo.servings) * 100) / 100,
      carbs: Math.round((totalNutrition.carbs / recipeInfo.servings) * 100) / 100,
      fat: Math.round((totalNutrition.fat / recipeInfo.servings) * 100) / 100,
      fiber: Math.round((totalNutrition.fiber / recipeInfo.servings) * 100) / 100,
      sugar: Math.round((totalNutrition.sugar / recipeInfo.servings) * 100) / 100,
      sodium: Math.round((totalNutrition.sodium / recipeInfo.servings) * 100) / 100,
      servings: recipeInfo.servings,
      prepTime: recipeInfo.prepTime,
      cookTime: recipeInfo.cookTime,
      ingredients: ingredients.map(ing => {
        // Use USDA serving weight if available, otherwise use custom conversion
        let quantityInGrams;
        if (ing.usdaFood.servingWeight) {
          quantityInGrams = ing.quantity * ing.usdaFood.servingWeight;
        } else {
          quantityInGrams = convertToGrams(ing.quantity, ing.unit, ing.usdaFood.title || ing.usdaFood.name || '');
        }
        
        const servingSize = 100; // USDA data is always per 100g
        
        return {
          id: ing.id,
          name: ing.usdaFood.title || ing.usdaFood.name,
          quantity: ing.quantity,
          unit: ing.unit,
          calories: Math.round(((ing.usdaFood.calories || 0) / servingSize) * quantityInGrams * 100) / 100,
          protein: Math.round(((ing.usdaFood.protein || 0) / servingSize) * quantityInGrams * 100) / 100,
          carbs: Math.round(((ing.usdaFood.carbs || 0) / servingSize) * quantityInGrams * 100) / 100,
          fat: Math.round(((ing.usdaFood.fat || 0) / servingSize) * quantityInGrams * 100) / 100
        };
      }),
      instructions: filteredInstructions,
      tags: recipeInfo.tags,
      dietType: recipeInfo.dietType as DietType[],
      mealTime: recipeInfo.mealTime as MealTime[],
      mealType: recipeInfo.mealType as 'breakfast' | 'lunch' | 'dinner' | 'snack',
      origin: recipeInfo.origin || 'Custom',
      difficulty: recipeInfo.difficulty as 'easy' | 'medium' | 'hard',
      createdBy: recipeToEdit?.createdBy || 'current-user',
      author: recipeInfo.author,
      isShared: recipeToEdit?.isShared || false,
      createdAt: recipeToEdit?.createdAt || new Date(),
      updatedAt: new Date(),
      cholesterol: 0,
      saturatedFat: 0,
      transFat: 0
    };

    onSaveRecipe(recipe);
    onClose();
  };

  const nextStep = () => {
    if (step === 'info') setStep('ingredients');
    else if (step === 'ingredients') setStep('instructions');
    else if (step === 'instructions') setStep('review');
  };

  const handleFinishRecipe = () => {
    // Save and close
    handleSaveRecipe();
  };

  const prevStep = () => {
    if (step === 'ingredients') setStep('info');
    else if (step === 'instructions') setStep('ingredients');
    else if (step === 'review') setStep('instructions');
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center space-x-4">
              <ChefHat className="h-6 w-6 text-blue-600" />
              <div>
                <h2 className="text-xl font-semibold">{recipeToEdit ? 'Edit Recipe' : 'Create New Recipe'}</h2>
                <p className="text-sm text-gray-600">
                  Step {step === 'info' ? 1 : step === 'ingredients' ? 2 : step === 'instructions' ? 3 : 4} of 4: {
                    step === 'info' ? 'Recipe Info' :
                    step === 'ingredients' ? 'Add Ingredients' :
                    step === 'instructions' ? 'Add Instructions' : 'Review Recipe'
                  }
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {step === 'info' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Recipe Title *
                    </label>
                    <Input
                      value={recipeInfo.title}
                      onChange={(e) => setRecipeInfo(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Enter recipe title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Author *
                    </label>
                    <Input
                      value={recipeInfo.author}
                      onChange={(e) => setRecipeInfo(prev => ({ ...prev, author: e.target.value }))}
                      placeholder="Enter author name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Difficulty
                    </label>
                    <Select
                      value={recipeInfo.difficulty}
                      onChange={(value) => setRecipeInfo(prev => ({ ...prev, difficulty: value }))}
                      options={[
                        { value: 'easy', label: 'Easy' },
                        { value: 'medium', label: 'Medium' },
                        { value: 'hard', label: 'Hard' }
                      ]}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={recipeInfo.description}
                    onChange={(e) => setRecipeInfo(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Describe your recipe..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Clock className="h-4 w-4 inline mr-1" />
                      Prep Time (min)
                    </label>
                    <Input
                      type="number"
                      value={recipeInfo.prepTime}
                      onChange={(e) => setRecipeInfo(prev => ({ ...prev, prepTime: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Clock className="h-4 w-4 inline mr-1" />
                      Cook Time (min)
                    </label>
                    <Input
                      type="number"
                      value={recipeInfo.cookTime}
                      onChange={(e) => setRecipeInfo(prev => ({ ...prev, cookTime: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Users className="h-4 w-4 inline mr-1" />
                      Servings
                    </label>
                    <Input
                      type="number"
                      value={recipeInfo.servings}
                      onChange={(e) => setRecipeInfo(prev => ({ ...prev, servings: parseInt(e.target.value) || 1 }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meal Type
                    </label>
                    <Select
                      value={recipeInfo.mealType}
                      onChange={(value) => setRecipeInfo(prev => ({ ...prev, mealType: value }))}
                      options={[
                        { value: 'breakfast', label: 'Breakfast' },
                        { value: 'lunch', label: 'Lunch' },
                        { value: 'dinner', label: 'Dinner' },
                        { value: 'snack', label: 'Snack' }
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cuisine Origin
                    </label>
                    <Input
                      value={recipeInfo.origin}
                      onChange={(e) => setRecipeInfo(prev => ({ ...prev, origin: e.target.value }))}
                      placeholder="e.g., Italian, Mexican, Asian"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recipe Image URL
                  </label>
                  <Input
                    value={recipeInfo.imageUrl}
                    onChange={(e) => setRecipeInfo(prev => ({ ...prev, imageUrl: e.target.value }))}
                    placeholder="https://example.com/recipe-image.jpg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dietary Tags
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Keto', 'Paleo', 'Low-Carb', 'High-Protein', 'Nut-Free', 'Soy-Free'].map(tag => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          const currentTags = recipeInfo.tags;
                          const newTags = currentTags.includes(tag) 
                            ? currentTags.filter(t => t !== tag)
                            : [...currentTags, tag];
                          setRecipeInfo(prev => ({ ...prev, tags: newTags }));
                        }}
                        className={`px-3 py-1 rounded-full text-sm border ${
                          recipeInfo.tags.includes(tag)
                            ? 'bg-blue-100 border-blue-300 text-blue-700'
                            : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 'ingredients' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Ingredients</h3>
                  <Button onClick={() => setIsIngredientSearchModalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Ingredient
                  </Button>
                </div>

                {ingredients.length === 0 ? (
                  <div className="text-center py-8">
                    <ChefHat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No ingredients added yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {ingredients.map((ingredient) => (
                      <Card key={ingredient.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium">{ingredient.usdaFood.title || ingredient.usdaFood.name}</h4>
                              <div className="text-sm text-gray-600 space-y-1">
                                <p>
                                  {(() => {
                                    // Use USDA serving weight if available, otherwise use custom conversion
                                    let quantityInGrams;
                                    if (ingredient.usdaFood.servingWeight) {
                                      quantityInGrams = ingredient.quantity * ingredient.usdaFood.servingWeight;
                                    } else {
                                      quantityInGrams = convertToGrams(ingredient.quantity, ingredient.unit, ingredient.usdaFood.title || ingredient.usdaFood.name || '');
                                    }
                                    return (Math.round(((ingredient.usdaFood.calories || 0) / 100) * quantityInGrams * 100) / 100).toFixed(2);
                                  })()} cal
                                </p>
                                {(ingredient.usdaFood.fiber || ingredient.usdaFood.sugar || ingredient.usdaFood.sodium) && (
                                  <div className="flex space-x-4 text-xs text-gray-500">
                                    {(() => {
                                      // Use USDA serving weight if available, otherwise use custom conversion
                                      let quantityInGrams;
                                      if (ingredient.usdaFood.servingWeight) {
                                        quantityInGrams = ingredient.quantity * ingredient.usdaFood.servingWeight;
                                      } else {
                                        quantityInGrams = convertToGrams(ingredient.quantity, ingredient.unit, ingredient.usdaFood.title || ingredient.usdaFood.name || '');
                                      }
                                      return (
                                        <>
                                          {ingredient.usdaFood.fiber && (
                                            <span>{(Math.round(((ingredient.usdaFood.fiber || 0) / 100) * quantityInGrams * 100) / 100).toFixed(1)}g fiber</span>
                                          )}
                                          {ingredient.usdaFood.sugar && (
                                            <span>{(Math.round(((ingredient.usdaFood.sugar || 0) / 100) * quantityInGrams * 100) / 100).toFixed(1)}g sugar</span>
                                          )}
                                          {ingredient.usdaFood.sodium && (
                                            <span>{(Math.round(((ingredient.usdaFood.sodium || 0) / 100) * quantityInGrams * 100) / 100).toFixed(1)}mg sodium</span>
                                          )}
                                        </>
                                      );
                                    })()}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Input
                                type="number"
                                value={ingredient.quantity}
                                onChange={(e) => updateIngredientQuantity(ingredient.id, parseFloat(e.target.value) || 0)}
                                className="w-20"
                                min="0"
                                step="0.1"
                              />
                              <Select
                                value={ingredient.unit}
                                onChange={(value) => updateIngredientUnit(ingredient.id, value)}
                                options={[
                                  { value: 'serving', label: 'serving' },
                                  { value: 'g', label: 'g' },
                                  { value: 'oz', label: 'oz' },
                                  { value: 'lb', label: 'lb' },
                                  { value: 'cup', label: 'cup' },
                                  { value: 'tbsp', label: 'tbsp' },
                                  { value: 'tsp', label: 'tsp' },
                                  { value: 'ml', label: 'ml' },
                                  { value: 'liter', label: 'liter' },
                                  { value: 'item', label: 'item' },
                                  { value: 'piece', label: 'piece' }
                                ]}
                                className="w-24"
                              />
                              <button
                                onClick={() => removeIngredient(ingredient.id)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {ingredients.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Total Nutrition (per serving)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Calories:</span>
                          <span className="font-semibold ml-2">{(totalNutrition.calories / recipeInfo.servings).toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Protein:</span>
                          <span className="font-semibold ml-2">{(totalNutrition.protein / recipeInfo.servings).toFixed(2)}g</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Carbs:</span>
                          <span className="font-semibold ml-2">{(totalNutrition.carbs / recipeInfo.servings).toFixed(2)}g</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Fat:</span>
                          <span className="font-semibold ml-2">{(totalNutrition.fat / recipeInfo.servings).toFixed(2)}g</span>
                        </div>
                        {(totalNutrition.fiber > 0 || totalNutrition.sugar > 0 || totalNutrition.sodium > 0) && (
                          <>
                            {totalNutrition.fiber > 0 && (
                              <div>
                                <span className="text-gray-600">Fiber:</span>
                                <span className="font-semibold ml-2">{(totalNutrition.fiber / recipeInfo.servings).toFixed(2)}g</span>
                              </div>
                            )}
                            {totalNutrition.sugar > 0 && (
                              <div>
                                <span className="text-gray-600">Sugar:</span>
                                <span className="font-semibold ml-2">{(totalNutrition.sugar / recipeInfo.servings).toFixed(2)}g</span>
                              </div>
                            )}
                            {totalNutrition.sodium > 0 && (
                              <div>
                                <span className="text-gray-600">Sodium:</span>
                                <span className="font-semibold ml-2">{(totalNutrition.sodium / recipeInfo.servings).toFixed(2)}mg</span>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {step === 'instructions' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Instructions</h3>
                  <Button onClick={addInstruction}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Step
                  </Button>
                </div>

                <div className="space-y-4">
                  {instructions.map((instruction, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <textarea
                              value={instruction}
                              onChange={(e) => updateInstruction(index, e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              rows={2}
                              placeholder={`Step ${index + 1}...`}
                            />
                          </div>
                          {instructions.length > 1 && (
                            <button
                              onClick={() => removeInstruction(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {step === 'review' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold">Review Recipe</h3>
                
                <Card>
                  <CardHeader>
                    <CardTitle>{recipeInfo.title}</CardTitle>
                    <p className="text-gray-600">{recipeInfo.description}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                      <div>
                        <span className="text-gray-600">Prep Time:</span>
                        <span className="font-semibold ml-2">{recipeInfo.prepTime} min</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Cook Time:</span>
                        <span className="font-semibold ml-2">{recipeInfo.cookTime} min</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Servings:</span>
                        <span className="font-semibold ml-2">{recipeInfo.servings}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Difficulty:</span>
                        <span className="font-semibold ml-2 capitalize">{recipeInfo.difficulty}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Nutrition (per serving)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Calories:</span>
                        <span className="font-semibold ml-2">{(totalNutrition.calories / recipeInfo.servings).toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Protein:</span>
                        <span className="font-semibold ml-2">{(totalNutrition.protein / recipeInfo.servings).toFixed(2)}g</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Carbs:</span>
                        <span className="font-semibold ml-2">{(totalNutrition.carbs / recipeInfo.servings).toFixed(2)}g</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Fat:</span>
                        <span className="font-semibold ml-2">{(totalNutrition.fat / recipeInfo.servings).toFixed(2)}g</span>
                      </div>
                      {(totalNutrition.fiber > 0 || totalNutrition.sugar > 0 || totalNutrition.sodium > 0) && (
                        <>
                          {totalNutrition.fiber > 0 && (
                            <div>
                              <span className="text-gray-600">Fiber:</span>
                              <span className="font-semibold ml-2">{(totalNutrition.fiber / recipeInfo.servings).toFixed(2)}g</span>
                            </div>
                          )}
                          {totalNutrition.sugar > 0 && (
                            <div>
                              <span className="text-gray-600">Sugar:</span>
                              <span className="font-semibold ml-2">{(totalNutrition.sugar / recipeInfo.servings).toFixed(2)}g</span>
                            </div>
                          )}
                          {totalNutrition.sodium > 0 && (
                            <div>
                              <span className="text-gray-600">Sodium:</span>
                              <span className="font-semibold ml-2">{(totalNutrition.sodium / recipeInfo.servings).toFixed(2)}mg</span>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Ingredients ({ingredients.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {ingredients.map((ingredient) => {
                        // Use USDA serving weight if available, otherwise use custom conversion
                        let quantityInGrams;
                        if (ingredient.usdaFood.servingWeight) {
                          quantityInGrams = ingredient.quantity * ingredient.usdaFood.servingWeight;
                        } else {
                          quantityInGrams = convertToGrams(ingredient.quantity, ingredient.unit, ingredient.usdaFood.title || ingredient.usdaFood.name || '');
                        }
                        const servingSize = 100; // USDA data is always per 100g
                        const calories = ((ingredient.usdaFood.calories || 0) / servingSize) * quantityInGrams;
                        
                        return (
                          <div key={ingredient.id} className="flex justify-between">
                            <span>{ingredient.quantity} {ingredient.unit} {ingredient.usdaFood.title || ingredient.usdaFood.name}</span>
                            <span className="text-gray-600">{(Math.round(calories * 100) / 100).toFixed(2)} cal</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Instructions ({instructions.filter(inst => inst.trim()).length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {instructions.filter(inst => inst.trim()).map((instruction, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <span className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                            {index + 1}
                          </span>
                          <span>{instruction}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t">
            <Button
              onClick={prevStep}
              variant="outline"
              disabled={step === 'info'}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            
            <div className="flex space-x-3">
              <Button onClick={onClose} variant="outline">
                Cancel
              </Button>
              {step === 'review' ? (
                <Button onClick={handleFinishRecipe}>
                  <Save className="h-4 w-4 mr-2" />
                  {recipeToEdit ? 'Save Changes' : 'Save Recipe'}
                </Button>
              ) : (
                <Button onClick={nextStep}>
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Ingredient Search Modal */}
      {isIngredientSearchModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-5xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Search for Ingredients</h2>
              <button
                onClick={() => setIsIngredientSearchModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-gray-600 text-sm mb-4">
                Search for foods to add as ingredients to your recipe. You can scan barcodes or search the USDA database.
              </p>
            </div>

            <div className="text-center">
              <p className="text-gray-600 mb-4">
                Use the unified food search to find ingredients for your recipe.
              </p>
              <Button 
                onClick={() => {
                  setIsIngredientSearchModalOpen(false);
                }}
                className="bg-green-600 hover:bg-green-700"
              >
                <Search className="h-4 w-4 mr-2" />
                Open Food Search
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Food Search Widget */}
      <FoodLoggingWidget
        isOpen={isIngredientSearchModalOpen}
        onClose={() => setIsIngredientSearchModalOpen(false)}
        onLogFood={() => {}} // Not used in ingredient mode
        title="Add Ingredient to Recipe"
        mode="ingredient" // Use ingredient mode
        onAddIngredient={(foodItem) => {
          handleAddIngredientFromWidget(foodItem, '1');
        }}
      />
    </>
  );
}
