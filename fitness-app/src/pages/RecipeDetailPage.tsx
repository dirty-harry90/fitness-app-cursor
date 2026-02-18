import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Clock, 
  Users, 
  ChefHat, 
  Heart, 
  Share2, 
  Printer,
  Plus,
  Minus,
  Bookmark,
  Copy,
  Edit,
  Save,
  X,
  Trash2,
  Lightbulb,
  Utensils,
  Camera,
  Upload,
  Search
} from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import FoodLoggingWidget from '@/components/FoodLoggingWidget';
import USDAFoodSearchModal from '@/components/USDAFoodSearchModal';
import RecipeCreator from '@/components/RecipeCreator';
import { Recipe, NutritionFacts, Ingredient } from '@/types';
import { useMealLogStore, useRecipeStore } from '@/types/store';
import { calculateActualNutrition, getFoodKeyFromDescription } from '@/utils/unitConversions';

// Mock recipe data (in a real app, this would come from an API)
const mockRecipe: Recipe = {
  id: '1',
  title: 'Mediterranean Quinoa Bowl',
  description: 'A healthy and colorful quinoa bowl packed with Mediterranean flavors, fresh vegetables, and protein-rich ingredients. This nutritious meal is perfect for lunch or dinner and provides a complete balance of macronutrients.',
  ingredients: [
    { id: '1', name: 'Quinoa', quantity: 1, unit: 'cup', calories: 220, protein: 8, carbs: 40, fat: 4 },
    { id: '2', name: 'Cucumber', quantity: 1, unit: 'medium', calories: 16, protein: 1, carbs: 4, fat: 0 },
    { id: '3', name: 'Cherry Tomatoes', quantity: 1, unit: 'cup', calories: 30, protein: 1, carbs: 7, fat: 0 },
    { id: '4', name: 'Red Onion', quantity: 0.25, unit: 'medium', calories: 10, protein: 0, carbs: 2, fat: 0 },
    { id: '5', name: 'Feta Cheese', quantity: 50, unit: 'grams', calories: 130, protein: 7, carbs: 1, fat: 11 },
    { id: '6', name: 'Kalamata Olives', quantity: 10, unit: 'pieces', calories: 50, protein: 0, carbs: 1, fat: 5 },
    { id: '7', name: 'Olive Oil', quantity: 2, unit: 'tbsp', calories: 240, protein: 0, carbs: 0, fat: 27 },
    { id: '8', name: 'Lemon Juice', quantity: 2, unit: 'tbsp', calories: 7, protein: 0, carbs: 2, fat: 0 },
    { id: '9', name: 'Fresh Parsley', quantity: 0.25, unit: 'cup', calories: 4, protein: 0, carbs: 1, fat: 0 },
    { id: '10', name: 'Dried Oregano', quantity: 1, unit: 'tsp', calories: 3, protein: 0, carbs: 1, fat: 0 }
  ],
  instructions: [
    'Rinse quinoa under cold water until water runs clear.',
    'Cook quinoa according to package instructions (typically 1 cup quinoa to 2 cups water).',
    'Bring water to boil, add quinoa, reduce heat to low, cover and simmer for 15 minutes.',
    'Remove from heat and let stand 5 minutes, then fluff with a fork and let cool.',
    'While quinoa cools, prepare the vegetables.',
    'Dice cucumber into small cubes, removing seeds if desired.',
    'Halve the cherry tomatoes.',
    'Thinly slice the red onion.',
    'Crumble the feta cheese into bite-sized pieces.',
    'Pit and halve the Kalamata olives.',
    'Chop fresh parsley finely.',
    'In a large bowl, combine cooled quinoa with all prepared vegetables.',
    'In a small bowl, whisk together olive oil, lemon juice, and dried oregano.',
    'Season the dressing with salt and pepper to taste.',
    'Pour dressing over the quinoa mixture and toss gently to combine.',
    'Add crumbled feta cheese and mix lightly.',
    'Garnish with fresh parsley and additional olives if desired.',
    'Serve immediately or chill for 30 minutes for better flavor melding.',
    'Can be stored in refrigerator for up to 3 days.'
  ],
  prepTime: 15,
  cookTime: 20,
  servings: 2,
  calories: 710,
  protein: 17,
  carbs: 59,
  fat: 47,
  fiber: 8,
  sugar: 12,
  sodium: 520,
  cholesterol: 33,
  saturatedFat: 12,
  transFat: 0,
  tags: ['healthy', 'vegetarian', 'mediterranean', 'gluten-free'],
  dietType: ['vegetarian', 'mediterranean', 'gluten-free'],
  origin: 'Mediterranean',
  mealTime: ['lunch', 'dinner'],
  mealType: 'lunch',
  difficulty: 'easy',
  imageUrl: '/api/placeholder/600/400',
  createdBy: 'chef1',
  author: 'Chef Maria',
  isShared: true,
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-01-15')
};

export default function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addMealLog } = useMealLogStore();
  const { getRecipeById, deleteRecipe, updateRecipe, addRecipe } = useRecipeStore();
  
  // Get recipe from store or fallback to mock
  let recipe = id ? getRecipeById(id) || mockRecipe : mockRecipe;
  
  // If recipe doesn't exist in store but we have an ID, add it to the store
  useEffect(() => {
    if (id && !getRecipeById(id)) {
      addRecipe(mockRecipe);
      console.log('Added mock recipe to store for editing');
    }
  }, [id, getRecipeById, addRecipe]);
  
  const [servings, setServings] = useState(recipe.servings);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);
  const [isIngredientSearchModalOpen, setIsIngredientSearchModalOpen] = useState(false);
  const [isUSDAIngredientModalOpen, setIsUSDAIngredientModalOpen] = useState(false);
  const [isOpenFoodFactsIngredientModalOpen, setIsOpenFoodFactsIngredientModalOpen] = useState(false);
  const [isRecipeCreatorOpen, setIsRecipeCreatorOpen] = useState(false);
  const [recipeImage, setRecipeImage] = useState<string>(recipe.imageUrl || '');
  
  // Editable instructions
  const [instructions, setInstructions] = useState<string[]>(recipe.instructions);
  const [userTips, setUserTips] = useState('');
  
  // Editable recipe info
  const [recipeInfo, setRecipeInfo] = useState({
    prepTime: recipe.prepTime,
    cookTime: recipe.cookTime,
    difficulty: recipe.difficulty,
    origin: recipe.origin,
    servings: recipe.servings
  });

  // Editable ingredients
  const [ingredients, setIngredients] = useState<Ingredient[]>(recipe.ingredients);

  // Sync ingredients state when recipe changes
  useEffect(() => {
    setIngredients(recipe.ingredients);
  }, [recipe.id, recipe.ingredients]);

  // Utility function to convert various units to grams
  const convertToGrams = (quantity: number, unit: string): number => {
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

  // Calculate total nutrition for the recipe based on current ingredients
  // This uses the same calculation method as RecipeCreator for consistency
  // Using useMemo to calculate once and reuse the result
  const totalNutrition = React.useMemo(() => {
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalFiber = 0;
    let totalSugar = 0;
    let totalSodium = 0;

    console.log('Calculating nutrition for ingredients:', ingredients);

    ingredients.forEach((ingredient, index) => {
      // Convert quantity to grams based on unit
      const quantityInGrams = convertToGrams(ingredient.quantity, ingredient.unit);
      
      console.log(`Ingredient ${index + 1}: ${ingredient.name}`, {
        quantity: ingredient.quantity,
        unit: ingredient.unit,
        calories: ingredient.calories
      });
      
      // The ingredient nutrition values are already calculated for the specific quantity
      // Just add them directly (no conversion needed)
      totalCalories += ingredient.calories;
      totalProtein += ingredient.protein;
      totalCarbs += ingredient.carbs;
      totalFat += ingredient.fat;
      totalFiber += ingredient.fiber || 0;
      totalSugar += ingredient.sugar || 0;
      totalSodium += ingredient.sodium || 0;
    });

    console.log('Total calculated nutrition:', {
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
      servings,
      perServingCalories: totalCalories / servings
    });

    // Return per-serving values (same as RecipeCreator)
      return {
      calories: Math.round((totalCalories / servings) * 100) / 100,
      protein: Math.round((totalProtein / servings) * 100) / 100,
      carbs: Math.round((totalCarbs / servings) * 100) / 100,
      fat: Math.round((totalFat / servings) * 100) / 100,
      fiber: Math.round((totalFiber / servings) * 100) / 100,
      sugar: Math.round((totalSugar / servings) * 100) / 100,
      sodium: Math.round((totalSodium / servings) * 100) / 100
    };
  }, [ingredients, servings]);
  
  const nutritionFacts: NutritionFacts = {
    servings: servings,
    caloriesPerServing: Math.round(totalNutrition.calories),
    totalFat: Math.round(totalNutrition.fat * servings),
    saturatedFat: Math.round((recipe.saturatedFat / recipe.servings) * servings), // Keep original for detailed nutrients
    transFat: Math.round((recipe.transFat / recipe.servings) * servings),
    cholesterol: Math.round((recipe.cholesterol / recipe.servings) * servings),
    sodium: Math.round(totalNutrition.sodium * servings),
    totalCarbohydrate: Math.round(totalNutrition.carbs * servings),
    dietaryFiber: Math.round(totalNutrition.fiber * servings),
    totalSugars: Math.round(totalNutrition.sugar * servings),
    protein: Math.round(totalNutrition.protein * servings),
    vitaminA: 15,
    vitaminC: 65,
    calcium: 15,
    iron: 10
  };

  // Calculate daily value percentages (based on 2000 calorie diet)
  const getDailyValuePercent = (nutrient: string, amount: number): number => {
    const dailyValues: { [key: string]: number } = {
      totalFat: 65,
      saturatedFat: 20,
      cholesterol: 300,
      sodium: 2300,
      totalCarbohydrate: 300,
      dietaryFiber: 25,
      protein: 50
    };
    
    const dailyValue = dailyValues[nutrient];
    return dailyValue ? Math.round((amount / dailyValue) * 100) : 0;
  };

  const adjustServings = (increment: boolean) => {
    if (increment) {
      setServings(prev => prev + 1);
    } else if (servings > 1) {
      setServings(prev => prev - 1);
    }
  };

  const addInstruction = () => {
    setInstructions(prev => [...prev, '']);
  };

  const removeInstruction = (index: number) => {
    setInstructions(prev => prev.filter((_, i) => i !== index));
  };

  const updateInstruction = (index: number, value: string) => {
    setInstructions(prev => prev.map((inst, i) => i === index ? value : inst));
  };

  // Handle adding ingredient from search
  const handleAddIngredientFromSearch = (selectedFood: any) => {
    const newIngredient: Ingredient = {
      id: `ingredient-${Date.now()}`,
      name: selectedFood.title || selectedFood.name,
      quantity: 1,
      unit: 'g',
      calories: selectedFood.calories || 0,
      protein: selectedFood.protein || 0,
      carbs: selectedFood.carbs || 0,
      fat: selectedFood.fat || 0,
      fiber: selectedFood.fiber || 0,
      sugar: selectedFood.sugar || 0,
      sodium: selectedFood.sodium || 0
    };
    
    setIngredients(prev => [...prev, newIngredient]);
    setIsUSDAIngredientModalOpen(false);
    setIsOpenFoodFactsIngredientModalOpen(false);
  };

  // Handle removing ingredient
  const handleRemoveIngredient = (ingredientId: string) => {
    setIngredients(prev => prev.filter(ing => ing.id !== ingredientId));
  };

  // Handle updating ingredient quantity
  const handleUpdateIngredientQuantity = (ingredientId: string, newQuantity: number) => {
    setIngredients(prev => prev.map(ing => 
      ing.id === ingredientId ? { ...ing, quantity: newQuantity } : ing
    ));
  };

  const handleSaveRecipe = () => {
    // Use the already calculated nutrition (calculated once via useMemo)
    const updatedNutrition = totalNutrition;
    
    if (id) {
      const existingRecipe = getRecipeById(id);
      if (existingRecipe) {
        const updatedRecipe: Partial<Recipe> = {
          instructions: instructions,
          ingredients: ingredients,
          servings: servings,
          prepTime: recipeInfo.prepTime,
          cookTime: recipeInfo.cookTime,
          difficulty: recipeInfo.difficulty,
          // Update nutrition values based on current ingredients
          calories: updatedNutrition.calories,
          protein: updatedNutrition.protein,
          carbs: updatedNutrition.carbs,
          fat: updatedNutrition.fat,
          fiber: updatedNutrition.fiber,
          sugar: updatedNutrition.sugar,
          sodium: updatedNutrition.sodium,
          updatedAt: new Date()
        };
        updateRecipe(id, updatedRecipe);
        console.log('Updated recipe with all changes:', updatedRecipe);
        alert('Recipe updated successfully! Nutrition recalculated.');
      } else {
        const newRecipe: Recipe = {
          ...mockRecipe,
          id: id,
          instructions: instructions,
          ingredients: ingredients,
          servings: servings,
          prepTime: recipeInfo.prepTime,
          cookTime: recipeInfo.cookTime,
          difficulty: recipeInfo.difficulty,
          // Update nutrition values based on current ingredients
          calories: updatedNutrition.calories,
          protein: updatedNutrition.protein,
          carbs: updatedNutrition.carbs,
          fat: updatedNutrition.fat,
          fiber: updatedNutrition.fiber,
          sugar: updatedNutrition.sugar,
          sodium: updatedNutrition.sodium,
          updatedAt: new Date()
        };
        addRecipe(newRecipe);
        console.log('Added new recipe with all data:', newRecipe);
        alert('Recipe created successfully! Nutrition calculated.');
      }
    } else {
      console.log('Saving recipe data:', { instructions, ingredients, nutrition: updatedNutrition });
      alert('Recipe data saved successfully!');
    }
  };

  const handleSaveRecipeInfo = () => {
    if (id) {
      const existingRecipe = getRecipeById(id);
      if (existingRecipe) {
        const updatedRecipe: Partial<Recipe> = {
          prepTime: recipeInfo.prepTime,
          cookTime: recipeInfo.cookTime,
          difficulty: recipeInfo.difficulty,
          origin: recipeInfo.origin,
          servings: recipeInfo.servings,
          updatedAt: new Date()
        };
        updateRecipe(id, updatedRecipe);
        console.log('Updated recipe info:', recipeInfo);
        alert('Recipe info updated successfully!');
      } else {
        const newRecipe: Recipe = {
          ...mockRecipe,
          id: id,
          prepTime: recipeInfo.prepTime,
          cookTime: recipeInfo.cookTime,
          difficulty: recipeInfo.difficulty,
          origin: recipeInfo.origin,
          servings: recipeInfo.servings,
          updatedAt: new Date()
        };
        addRecipe(newRecipe);
        console.log('Added new recipe with info:', recipeInfo);
        alert('Recipe created and info saved successfully!');
      }
    } else {
    console.log('Saving recipe info:', recipeInfo);
    alert('Recipe info saved successfully!');
    }
  };

  // Ingredient editing functions
  const addIngredient = () => {
    try {
      console.log('Adding new ingredient...');
    const newIngredient: Ingredient = {
      id: Date.now().toString(),
      name: '',
      quantity: 1,
      unit: '',
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0
    };
      console.log('New ingredient created:', newIngredient);
      setIngredients(prev => {
        const updated = [...prev, newIngredient];
        console.log('Updated ingredients list:', updated);
        return updated;
      });
      console.log('Ingredient added successfully!');
    } catch (error) {
      console.error('Error adding ingredient:', error);
      alert('Error adding ingredient. Please try again.');
    }
  };

  const removeIngredient = (ingredientId: string) => {
    setIngredients(prev => prev.filter(ing => ing.id !== ingredientId));
  };

  const updateIngredient = (ingredientId: string, field: keyof Ingredient, value: any) => {
    setIngredients(prev => prev.map(ing =>
      ing.id === ingredientId ? { ...ing, [field]: value } : ing
    ));
  };



  // Handle logging this recipe as a meal
  const handleLogFood = (foodData: {
    recipe: any;
    mealType: string;
    servings: number;
    date: Date;
    time: Date;
  }) => {
    console.log('RecipeDetailPage - handleLogFood called with:', foodData);
    console.log('RecipeDetailPage - foodData.recipe:', foodData.recipe);
    console.log('RecipeDetailPage - foodData.date:', foodData.date);
    console.log('RecipeDetailPage - foodData.date.toDateString():', foodData.date.toDateString());
    console.log('RecipeDetailPage - foodData.time:', foodData.time);
    console.log('RecipeDetailPage - Current date:', new Date().toDateString());
    
    const mealLog = {
      id: `meal-${Date.now()}`,
      userId: 'default-user',
      recipeId: foodData.recipe.id,
      recipe: foodData.recipe,
      mealType: foodData.mealType as 'breakfast' | 'lunch' | 'dinner' | 'snack',
      servings: foodData.servings,
      date: foodData.date,
      time: foodData.time,
      createdAt: new Date()
    };

    console.log('RecipeDetailPage - created mealLog:', mealLog);

    try {
      addMealLog(mealLog);
      console.log('RecipeDetailPage - Successfully added meal log:', mealLog);
      alert(`Successfully logged ${foodData.recipe.title} as ${foodData.mealType}!\n\nLogged for: ${foodData.date.toDateString()}\nTime: ${foodData.time.toTimeString()}\n\nNote: Check today's date in the diary to see your logged meal.`);
    } catch (error) {
      console.error('RecipeDetailPage - Error adding meal log:', error);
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

  // Handle deleting this recipe
  const handleEditRecipe = () => {
    // Open RecipeCreator with this recipe's data
    setIsRecipeCreatorOpen(true);
  };

  const handleSaveRecipeFromCreator = (updatedRecipe: Recipe) => {
    // Update the recipe in the store
    if (id) {
      // Update existing recipe - convert to partial update
      const { id: recipeId, ...recipeUpdate } = updatedRecipe;
      updateRecipe(id, recipeUpdate);
      console.log('Recipe updated successfully:', recipeUpdate);
      alert('Recipe updated successfully!');
    } else {
      addRecipe(updatedRecipe);
      console.log('New recipe added:', updatedRecipe);
      alert('Recipe created successfully!');
    }
    setIsRecipeCreatorOpen(false);
    
    // Refresh page to show updated data
    window.location.reload();
  };

  const handleDeleteRecipe = () => {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${recipe.title}"? This action cannot be undone.`);
    if (confirmDelete && id) {
      deleteRecipe(id);
      navigate('/recipes');
      alert('Recipe deleted successfully!');
    }
  };

  // Handle saving ingredient changes
  const handleSaveIngredients = () => {
    if (id) {
      // Check if recipe exists in store
      const existingRecipe = getRecipeById(id);
      if (existingRecipe) {
      const updatedRecipe: Partial<Recipe> = {
        ingredients: ingredients,
        updatedAt: new Date()
      };
      updateRecipe(id, updatedRecipe);
      console.log('Updated recipe ingredients:', ingredients);
      alert('Ingredients updated successfully!');
      } else {
        // Recipe doesn't exist in store, add it first
        const newRecipe: Recipe = {
          ...mockRecipe,
          id: id,
          ingredients: ingredients,
          updatedAt: new Date()
        };
        addRecipe(newRecipe);
        console.log('Added new recipe with ingredients:', ingredients);
        alert('Recipe created and ingredients saved successfully!');
      }
    } else {
      console.log('Saving ingredients:', ingredients);
      alert('Ingredients saved successfully!');
    }
  };

  // Handle image upload
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (limit to 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file');
        return;
      }

      // Convert to base64 for storage
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setRecipeImage(result);
        
        // Update recipe in store
        if (id && updateRecipe) {
          updateRecipe(id, { imageUrl: result, updatedAt: new Date() });
          alert('Recipe image updated successfully!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const getAdjustedIngredient = (ingredient: any) => {
    const multiplier = servings / recipeInfo.servings;
    return {
      ...ingredient,
      quantity: (ingredient.quantity * multiplier).toFixed(ingredient.quantity < 1 ? 2 : 1)
    };
  };

  // Calculate actual nutrition for an ingredient based on its quantity
  const getIngredientActualNutrition = (ingredient: Ingredient) => {
    // Simple calculation: multiply base nutrition by quantity
    return {
      calories: ingredient.calories * ingredient.quantity,
      protein: ingredient.protein * ingredient.quantity,
      carbs: ingredient.carbs * ingredient.quantity,
      fat: ingredient.fat * ingredient.quantity,
      gramsUsed: 100 * ingredient.quantity // Approximate grams used
    };
  };


  const handleCopyRecipe = async () => {
    const recipeText = `
${mockRecipe.title}

Ingredients (${servings} servings):
${ingredients.map(ing => {
  const adjusted = getAdjustedIngredient(ing);
  return `• ${adjusted.quantity} ${ing.unit} ${ing.name}`;
}).join('\n')}

Instructions:
${instructions.map((instruction, index) => 
  `${index + 1}. ${instruction}`
).join('\n')}

Prep Time: ${recipe.prepTime} min
Cook Time: ${recipe.cookTime} min
Total Time: ${recipe.prepTime + recipe.cookTime} min

${userTips ? `Tips: ${userTips}` : ''}
`;

    try {
      await navigator.clipboard.writeText(recipeText);
      // In a real app, you'd show a toast notification
      alert('Recipe copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy recipe:', err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/recipes')} className="flex items-center space-x-2">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Recipes</span>
        </Button>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => setIsFavorite(!isFavorite)}>
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsBookmarked(!isBookmarked)}>
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-blue-500 text-blue-500' : ''}`} />
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopyRecipe}>
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm">
            <Share2 className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm">
            <Printer className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={handleEditRecipe}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Recipe
          </Button>
          <Button 
            className="bg-green-600 hover:bg-green-700" 
            size="sm" 
            onClick={() => setIsFoodModalOpen(true)}
          >
            <Utensils className="h-4 w-4 mr-2" />
            Log Recipe
          </Button>
          <Button 
            variant="outline"
            size="sm" 
            onClick={handleDeleteRecipe}
            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Recipe
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recipe Header */}
          <Card>
            <div className="relative h-64 md:h-80 bg-gray-200 rounded-t-lg overflow-hidden group">
              <img
                src={recipeImage || '/api/placeholder/600/400'}
                alt={recipe.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              
              {/* Image Upload Overlay */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="recipe-image-update"
                />
                <label
                  htmlFor="recipe-image-update"
                  className="cursor-pointer bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white hover:bg-white/30 transition-colors"
                >
                  <div className="flex flex-col items-center">
                    <Camera className="h-8 w-8 mb-2" />
                    <span className="text-sm font-medium">Change Image</span>
                  </div>
                </label>
              </div>
              
              <div className="absolute bottom-4 left-4 text-white">
                <h1 className="text-2xl md:text-3xl font-bold mb-2">{recipe.title}</h1>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{recipeInfo.prepTime + recipeInfo.cookTime} min</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>{servings} servings</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <ChefHat className="h-4 w-4" />
                    <span>{Math.round(totalNutrition.calories)} cal</span>
                  </div>
                </div>
              </div>
            </div>
            
            <CardContent className="p-6">
              <div className="space-y-4">
                {/* Description */}
                <p className="text-gray-700 leading-relaxed">{recipe.description}</p>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {recipe.dietType.map(diet => (
                    <Badge key={diet} className="bg-green-100 text-green-800">
                      {diet}
                    </Badge>
                  ))}
                  <Badge variant="outline">{recipe.origin}</Badge>
                  <Badge className="bg-blue-100 text-blue-800">{recipe.difficulty}</Badge>
                  {recipe.mealTime.map(meal => (
                    <Badge key={meal} variant="secondary">
                      {meal}
                    </Badge>
                  ))}
                </div>

              </div>
            </CardContent>
          </Card>

          {/* Ingredients */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Ingredients ({ingredients.length} items)</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {ingredients.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p>No ingredients added yet. Click "Add Ingredient" to get started!</p>
                </div>
              )}
              <div className="space-y-3">
                {ingredients.map(ingredient => {
                  const adjusted = getAdjustedIngredient(ingredient);
                  return (
                    <div key={ingredient.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="space-y-2">
                        {/* Basic Info Row */}
                        <div className="grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-2">
                            <Input
                              type="number"
                              value={ingredient.quantity}
                              onChange={(e) => updateIngredient(ingredient.id, 'quantity', parseFloat(e.target.value) || 0)}
                              className="w-full"
                              step="0.1"
                              placeholder="Qty"
                              disabled
                            />
                          </div>
                          <div className="col-span-2">
                            <Input
                              value={ingredient.unit}
                              onChange={(e) => updateIngredient(ingredient.id, 'unit', e.target.value)}
                              className="w-full"
                              placeholder="Unit"
                              disabled
                            />
                          </div>
                          <div className="col-span-7">
                            <Input
                              value={ingredient.name}
                              onChange={(e) => updateIngredient(ingredient.id, 'name', e.target.value)}
                              className="w-full"
                              placeholder="Ingredient name"
                              disabled
                            />
                          </div>
                        </div>
                        
                        {/* Nutrition Row - Per 100g values */}
                        <div className="grid grid-cols-4 gap-2">
                          <Input
                            type="number"
                            value={ingredient.calories}
                            onChange={(e) => updateIngredient(ingredient.id, 'calories', parseInt(e.target.value) || 0)}
                            className="w-full"
                            placeholder="Calories/100g"
                            disabled
                          />
                          <Input
                            type="number"
                            value={ingredient.protein}
                            onChange={(e) => updateIngredient(ingredient.id, 'protein', parseInt(e.target.value) || 0)}
                            className="w-full"
                            placeholder="Protein/100g"
                            disabled
                          />
                          <Input
                            type="number"
                            value={ingredient.carbs}
                            onChange={(e) => updateIngredient(ingredient.id, 'carbs', parseInt(e.target.value) || 0)}
                            className="w-full"
                            placeholder="Carbs/100g"
                            disabled
                          />
                          <Input
                            type="number"
                            value={ingredient.fat}
                            onChange={(e) => updateIngredient(ingredient.id, 'fat', parseInt(e.target.value) || 0)}
                            className="w-full"
                            placeholder="Fat/100g"
                            disabled
                          />
                        </div>
                        
                        {/* Actual Nutrition Display */}
                        <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
                          {(() => {
                            const actualNutrition = getIngredientActualNutrition(ingredient);
                            return `Actual nutrition for ${ingredient.quantity} ${ingredient.unit}: ${Math.round(actualNutrition.calories)} cal, ${Math.round(actualNutrition.protein * 10) / 10}g protein, ${Math.round(actualNutrition.carbs * 10) / 10}g carbs, ${Math.round(actualNutrition.fat * 10) / 10}g fat (${Math.round(actualNutrition.gramsUsed)}g total)`;
                          })()}
                        </div>
                      </div>
                      <div className="mt-2 text-sm text-gray-600">
                        Display: {adjusted.quantity} {ingredient.unit} {ingredient.name}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Nutrition Summary */}
              <div className="mt-4 p-3 bg-indigo-50 rounded-lg">
                <h4 className="font-medium text-indigo-900 mb-2">Current Recipe Totals</h4>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-indigo-900">{Math.round(totalNutrition.calories)}</div>
                    <div className="text-indigo-600">Calories</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-indigo-900">{totalNutrition.protein.toFixed(1)}g</div>
                    <div className="text-indigo-600">Protein</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-indigo-900">{totalNutrition.carbs.toFixed(1)}g</div>
                    <div className="text-indigo-600">Carbs</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-indigo-900">{totalNutrition.fat.toFixed(1)}g</div>
                    <div className="text-indigo-600">Fat</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Instructions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Instructions</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {instructions.map((instruction, index) => (
                  <div key={index} className="flex space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-medium text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="p-3 border border-gray-200 bg-gray-50 rounded-lg text-gray-800">
                        {instruction}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">

          {/* Recipe Info */}
          <Card>
            <CardHeader>
              <CardTitle>Recipe Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Author</span>
                <span className="font-medium">{recipe.author || 'You'}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Prep Time</span>
                <div className="flex items-center space-x-1">
                  <Input
                    type="number"
                    value={recipeInfo.prepTime}
                    onChange={(e) => setRecipeInfo(prev => ({ ...prev, prepTime: parseInt(e.target.value) || 0 }))}
                    className="w-16"
                    min="0"
                    disabled
                  />
                  <span className="text-sm text-gray-500">min</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Cook Time</span>
                <div className="flex items-center space-x-1">
                  <Input
                    type="number"
                    value={recipeInfo.cookTime}
                    onChange={(e) => setRecipeInfo(prev => ({ ...prev, cookTime: parseInt(e.target.value) || 0 }))}
                    className="w-16"
                    min="0"
                    disabled
                  />
                  <span className="text-sm text-gray-500">min</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Time</span>
                <span className="font-medium text-indigo-600">{recipeInfo.prepTime + recipeInfo.cookTime} min</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Difficulty</span>
                <select
                  value={recipeInfo.difficulty}
                  onChange={(e) => setRecipeInfo(prev => ({ ...prev, difficulty: e.target.value as 'easy' | 'medium' | 'hard' }))}
                  className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  disabled
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Origin</span>
                <Input
                  value={recipeInfo.origin}
                  onChange={(e) => setRecipeInfo(prev => ({ ...prev, origin: e.target.value }))}
                  className="w-32"
                  placeholder="e.g., Italian"
                  disabled
                />
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Default Servings</span>
                <Input
                  type="number"
                  value={recipeInfo.servings}
                  onChange={(e) => {
                    const newServings = parseInt(e.target.value) || 1;
                    setRecipeInfo(prev => ({ ...prev, servings: newServings }));
                    setServings(newServings);
                  }}
                  className="w-16"
                  min="1"
                  disabled
                />
              </div>
            </CardContent>
          </Card>

          {/* User Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lightbulb className="h-5 w-5 text-yellow-600" />
                <span>Tips & Notes</span>
              </CardTitle>
              <CardDescription>Add your personal tips and comments</CardDescription>
            </CardHeader>
            <CardContent>
              <textarea
                value={userTips}
                onChange={(e) => setUserTips(e.target.value)}
                className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                placeholder="Share your tips, modifications, or comments about this recipe. What worked well? What would you change? Any substitutions you made?"
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Nutrition Facts */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Nutrition Facts</CardTitle>
              <CardDescription>Per serving</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-2xl font-bold">
                  <span>Calories</span>
                  <span>{Math.round(totalNutrition.calories)}</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Total Fat</span>
                      <span>{totalNutrition.fat.toFixed(1)}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Saturated Fat</span>
                      <span>{((totalNutrition.fat * 0.3) || 0).toFixed(1)}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Trans Fat</span>
                      <span>0g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cholesterol</span>
                      <span>0mg</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Sodium</span>
                      <span>{Math.round(totalNutrition.sodium)}mg</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Carbohydrate</span>
                      <span>{totalNutrition.carbs.toFixed(1)}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Dietary Fiber</span>
                      <span>{totalNutrition.fiber.toFixed(1)}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Sugars</span>
                      <span>{totalNutrition.sugar.toFixed(1)}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Protein</span>
                      <span>{totalNutrition.protein.toFixed(1)}g</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>

      {/* Food Logging Widget */}
      <FoodLoggingWidget
        isOpen={isFoodModalOpen}
        onClose={() => setIsFoodModalOpen(false)}
        onLogFood={handleLogFood}
        selectedDate={new Date()}
        title="Log Recipe as Meal"
        preselectedRecipe={{
          id: recipe.id,
          title: recipe.title,
          description: recipe.description,
          calories: Math.round(totalNutrition.calories * servings),
          protein: Math.round(totalNutrition.protein * servings * 100) / 100,
          carbs: Math.round(totalNutrition.carbs * servings * 100) / 100,
          fat: Math.round(totalNutrition.fat * servings * 100) / 100,
          fiber: Math.round(totalNutrition.fiber * servings * 100) / 100,
          sugar: Math.round(totalNutrition.sugar * servings * 100) / 100,
          sodium: Math.round(totalNutrition.sodium * servings * 100) / 100,
          cholesterol: 0, // Not calculated in current system
          saturatedFat: 0, // Not calculated in current system
          transFat: 0, // Not calculated in current system
          tags: recipe.tags || [],
          mealType: recipe.mealType || 'lunch',
          author: recipe.author || 'Unknown',
          servings: recipe.servings,
          prepTime: recipe.prepTime,
          cookTime: recipe.cookTime,
          difficulty: recipe.difficulty,
          origin: recipe.origin,
          imageUrl: recipe.imageUrl,
          ingredients: recipe.ingredients,
          instructions: recipe.instructions
        }}
        mode="log"
      />

      {/* Ingredient Search Modal */}
      {isIngredientSearchModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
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
                Search for foods to add as ingredients to your recipe. You can search USDA database or Open Food Facts.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div 
                className="p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-green-300 hover:bg-green-50 transition-colors"
                onClick={() => {
                  setIsIngredientSearchModalOpen(false);
                  setIsUSDAIngredientModalOpen(true);
                }}
              >
                <div className="text-center">
                  <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Search className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">USDA Database</h3>
                  <p className="text-sm text-gray-600">Official US nutrition data for whole foods</p>
                </div>
              </div>

              <div 
                className="p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-purple-300 hover:bg-purple-50 transition-colors"
                onClick={() => {
                  setIsIngredientSearchModalOpen(false);
                  setIsOpenFoodFactsIngredientModalOpen(true);
                }}
              >
                <div className="text-center">
                  <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Search className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Open Food Facts</h3>
                  <p className="text-sm text-gray-600">Global database with packaged foods and brands</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USDA Ingredient Search Modal */}
      <USDAFoodSearchModal
        isOpen={isUSDAIngredientModalOpen}
        onClose={() => setIsUSDAIngredientModalOpen(false)}
        onSelectFood={handleAddIngredientFromSearch}
        title="Search USDA Database for Ingredients"
        dataSource="usda"
      />

      {/* Open Food Facts Ingredient Search Modal */}
      <USDAFoodSearchModal
        isOpen={isOpenFoodFactsIngredientModalOpen}
        onClose={() => setIsOpenFoodFactsIngredientModalOpen(false)}
        onSelectFood={handleAddIngredientFromSearch}
        title="Search Open Food Facts for Ingredients"
        dataSource="openfoodfacts"
      />

      {/* Recipe Creator Modal for Editing */}
      <RecipeCreator
        isOpen={isRecipeCreatorOpen}
        onClose={() => setIsRecipeCreatorOpen(false)}
        onSaveRecipe={handleSaveRecipeFromCreator}
        recipeToEdit={recipe}
      />
    </div>
  );
}