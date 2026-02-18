import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Clock, 
  Users, 
  ChefHat,
  Heart,
  Plus,
  X,
  Utensils,
  Trash2,
  MoreVertical
} from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import FoodLoggingWidget from '@/components/FoodLoggingWidget';
import RecipeCreator from '@/components/RecipeCreator';
import { Recipe, DietType, MealTime } from '@/types';
import { useMealLogStore, useRecipeStore } from '@/types/store';

// Mock recipe data
const mockRecipes: Recipe[] = [
  {
    id: '1',
    title: 'Mediterranean Quinoa Bowl',
    description: 'A healthy and colorful quinoa bowl packed with Mediterranean flavors, fresh vegetables, and protein-rich ingredients.',
    ingredients: [
      { id: '1', name: 'Quinoa', quantity: 1, unit: 'cup', calories: 220, protein: 8, carbs: 40, fat: 4 },
      { id: '2', name: 'Cucumber', quantity: 1, unit: 'medium', calories: 16, protein: 1, carbs: 4, fat: 0 },
      { id: '3', name: 'Cherry Tomatoes', quantity: 1, unit: 'cup', calories: 30, protein: 1, carbs: 7, fat: 0 },
      { id: '4', name: 'Feta Cheese', quantity: 50, unit: 'grams', calories: 130, protein: 7, carbs: 1, fat: 11 },
      { id: '5', name: 'Olive Oil', quantity: 2, unit: 'tbsp', calories: 240, protein: 0, carbs: 0, fat: 27 },
      { id: '6', name: 'Lemon Juice', quantity: 2, unit: 'tbsp', calories: 7, protein: 0, carbs: 2, fat: 0 },
    ],
    instructions: [
      'Cook quinoa according to package instructions and let cool.',
      'Dice cucumber and halve cherry tomatoes.',
      'Crumble feta cheese.',
      'Mix olive oil and lemon juice for dressing.',
      'Combine all ingredients and toss with dressing.',
      'Serve chilled or at room temperature.'
    ],
    prepTime: 15,
    cookTime: 20,
    servings: 2,
    calories: 643,
    protein: 17,
    carbs: 54,
    fat: 42,
    fiber: 6,
    sugar: 8,
    sodium: 520,
    cholesterol: 33,
    saturatedFat: 12,
    transFat: 0,
    tags: ['healthy', 'vegetarian', 'mediterranean'],
    dietType: ['vegetarian', 'mediterranean'],
    origin: 'Mediterranean',
    mealTime: ['lunch', 'dinner'],
    difficulty: 'easy',
    imageUrl: '/api/placeholder/400/300',
    createdBy: 'chef1',
    mealType: 'lunch',
    author: 'Chef Maria',
    isShared: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  },
  {
    id: '2',
    title: 'Spicy Thai Basil Chicken',
    description: 'Authentic Thai stir-fry with ground chicken, holy basil, and chilies served over jasmine rice.',
    ingredients: [
      { id: '7', name: 'Ground Chicken', quantity: 500, unit: 'grams', calories: 750, protein: 85, carbs: 0, fat: 42 },
      { id: '8', name: 'Thai Basil', quantity: 1, unit: 'cup', calories: 5, protein: 1, carbs: 1, fat: 0 },
      { id: '9', name: 'Thai Chilies', quantity: 3, unit: 'pieces', calories: 5, protein: 0, carbs: 1, fat: 0 },
      { id: '10', name: 'Garlic', quantity: 4, unit: 'cloves', calories: 16, protein: 1, carbs: 4, fat: 0 },
      { id: '11', name: 'Fish Sauce', quantity: 2, unit: 'tbsp', calories: 10, protein: 2, carbs: 1, fat: 0 },
      { id: '12', name: 'Jasmine Rice', quantity: 1, unit: 'cup', calories: 680, protein: 13, carbs: 148, fat: 1 },
    ],
    instructions: [
      'Cook jasmine rice according to package instructions.',
      'Heat oil in a wok over high heat.',
      'Add minced garlic and chilies, stir-fry for 30 seconds.',
      'Add ground chicken and cook until done.',
      'Season with fish sauce and oyster sauce.',
      'Add Thai basil and stir until wilted.',
      'Serve over rice with fried egg on top.'
    ],
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    calories: 1466,
    protein: 102,
    carbs: 155,
    fat: 43,
    fiber: 2,
    sugar: 3,
    sodium: 1200,
    cholesterol: 185,
    saturatedFat: 12,
    transFat: 0,
    tags: ['spicy', 'asian', 'protein-rich'],
    dietType: ['high-protein'],
    origin: 'Thai',
    mealTime: ['lunch', 'dinner'],
    difficulty: 'medium',
    imageUrl: '/api/placeholder/400/300',
    createdBy: 'chef2',
    mealType: 'dinner',
    author: 'Chef Tony',
    isShared: true,
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16')
  },
  {
    id: '3',
    title: 'Keto Avocado Chocolate Mousse',
    description: 'Rich and creamy chocolate mousse made with avocados, perfect for keto diet.',
    ingredients: [
      { id: '13', name: 'Ripe Avocados', quantity: 2, unit: 'large', calories: 320, protein: 4, carbs: 17, fat: 29 },
      { id: '14', name: 'Cocoa Powder', quantity: 0.25, unit: 'cup', calories: 50, protein: 4, carbs: 12, fat: 3 },
      { id: '15', name: 'Stevia', quantity: 2, unit: 'tsp', calories: 0, protein: 0, carbs: 0, fat: 0 },
      { id: '16', name: 'Vanilla Extract', quantity: 1, unit: 'tsp', calories: 12, protein: 0, carbs: 1, fat: 0 },
      { id: '17', name: 'Coconut Cream', quantity: 0.25, unit: 'cup', calories: 180, protein: 2, carbs: 3, fat: 19 },
    ],
    instructions: [
      'Scoop avocado flesh into a blender.',
      'Add cocoa powder, stevia, and vanilla extract.',
      'Pour in coconut cream.',
      'Blend until completely smooth and creamy.',
      'Taste and adjust sweetness if needed.',
      'Chill in refrigerator for at least 2 hours.',
      'Serve in small bowls with berries if desired.'
    ],
    prepTime: 10,
    cookTime: 0,
    servings: 4,
    calories: 562,
    protein: 10,
    carbs: 33,
    fat: 51,
    fiber: 15,
    sugar: 5,
    sodium: 15,
    cholesterol: 0,
    saturatedFat: 22,
    transFat: 0,
    tags: ['dessert', 'keto', 'no-bake'],
    dietType: ['keto', 'vegan'],
    origin: 'Modern',
    mealTime: ['dessert', 'snack'],
    difficulty: 'easy',
    imageUrl: '/api/placeholder/400/300',
    createdBy: 'chef3',
    mealType: 'snack',
    author: 'Chef Sarah',
    isShared: true,
    createdAt: new Date('2024-01-17'),
    updatedAt: new Date('2024-01-17')
  },
  {
    id: '4',
    title: 'Classic Italian Margherita Pizza',
    description: 'Traditional Neapolitan pizza with fresh mozzarella, tomatoes, and basil.',
    ingredients: [
      { id: '18', name: 'Pizza Dough', quantity: 1, unit: 'ball', calories: 400, protein: 12, carbs: 80, fat: 4 },
      { id: '19', name: 'Tomato Sauce', quantity: 0.5, unit: 'cup', calories: 35, protein: 2, carbs: 8, fat: 0 },
      { id: '20', name: 'Fresh Mozzarella', quantity: 200, unit: 'grams', calories: 560, protein: 40, carbs: 8, fat: 42 },
      { id: '21', name: 'Fresh Basil', quantity: 10, unit: 'leaves', calories: 2, protein: 0, carbs: 0, fat: 0 },
      { id: '22', name: 'Olive Oil', quantity: 2, unit: 'tbsp', calories: 240, protein: 0, carbs: 0, fat: 27 },
    ],
    instructions: [
      'Preheat oven to 500°F (260°C).',
      'Roll out pizza dough on a floured surface.',
      'Transfer to a pizza stone or baking sheet.',
      'Spread tomato sauce evenly, leaving a border.',
      'Tear mozzarella into pieces and distribute.',
      'Drizzle with olive oil and season with salt.',
      'Bake for 10-12 minutes until crust is golden.',
      'Top with fresh basil leaves before serving.'
    ],
    prepTime: 20,
    cookTime: 12,
    servings: 4,
    calories: 1237,
    protein: 54,
    carbs: 96,
    fat: 73,
    fiber: 4,
    sugar: 12,
    sodium: 1800,
    cholesterol: 120,
    saturatedFat: 28,
    transFat: 0,
    tags: ['italian', 'vegetarian', 'pizza'],
    dietType: ['vegetarian'],
    origin: 'Italian',
    mealTime: ['lunch', 'dinner'],
    difficulty: 'medium',
    imageUrl: '/api/placeholder/400/300',
    createdBy: 'chef4',
    mealType: 'dinner',
    author: 'Chef Marco',
    isShared: true,
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18')
  },
  {
    id: '5',
    title: 'Healthy Green Smoothie Bowl',
    description: 'Nutritious breakfast bowl packed with spinach, fruits, and superfoods.',
    ingredients: [
      { id: '23', name: 'Frozen Banana', quantity: 1, unit: 'large', calories: 105, protein: 1, carbs: 27, fat: 0 },
      { id: '24', name: 'Fresh Spinach', quantity: 2, unit: 'cups', calories: 14, protein: 2, carbs: 2, fat: 0 },
      { id: '25', name: 'Mango Chunks', quantity: 0.5, unit: 'cup', calories: 50, protein: 1, carbs: 12, fat: 0 },
      { id: '26', name: 'Almond Milk', quantity: 0.5, unit: 'cup', calories: 20, protein: 1, carbs: 2, fat: 2 },
      { id: '27', name: 'Chia Seeds', quantity: 1, unit: 'tbsp', calories: 60, protein: 3, carbs: 5, fat: 4 },
      { id: '28', name: 'Granola', quantity: 0.25, unit: 'cup', calories: 120, protein: 3, carbs: 18, fat: 5 },
    ],
    instructions: [
      'Add banana, spinach, mango, and almond milk to blender.',
      'Blend until smooth and creamy.',
      'Pour into a bowl.',
      'Top with chia seeds and granola.',
      'Add fresh berries or coconut flakes if desired.',
      'Serve immediately.'
    ],
    prepTime: 5,
    cookTime: 0,
    servings: 1,
    calories: 369,
    protein: 11,
    carbs: 66,
    fat: 11,
    fiber: 12,
    sugar: 38,
    sodium: 95,
    cholesterol: 0,
    saturatedFat: 2,
    transFat: 0,
    tags: ['healthy', 'breakfast', 'vegan'],
    dietType: ['vegan', 'gluten-free'],
    origin: 'Modern',
    mealTime: ['breakfast', 'snack'],
    difficulty: 'easy',
    imageUrl: '/api/placeholder/400/300',
    createdBy: 'chef5',
    mealType: 'breakfast',
    author: 'Chef Emma',
    isShared: true,
    createdAt: new Date('2024-01-19'),
    updatedAt: new Date('2024-01-19')
  },
  {
    id: '6',
    title: 'Chinese Kung Pao Chicken',
    description: 'Spicy Sichuan dish with diced chicken, peanuts, and chili peppers.',
    ingredients: [
      { id: '29', name: 'Chicken Breast', quantity: 400, unit: 'grams', calories: 660, protein: 124, carbs: 0, fat: 14 },
      { id: '30', name: 'Roasted Peanuts', quantity: 0.5, unit: 'cup', calories: 320, protein: 14, carbs: 9, fat: 28 },
      { id: '31', name: 'Dried Red Chilies', quantity: 8, unit: 'pieces', calories: 20, protein: 1, carbs: 4, fat: 1 },
      { id: '32', name: 'Soy Sauce', quantity: 3, unit: 'tbsp', calories: 30, protein: 4, carbs: 3, fat: 0 },
      { id: '33', name: 'Rice Vinegar', quantity: 1, unit: 'tbsp', calories: 3, protein: 0, carbs: 1, fat: 0 },
    ],
    instructions: [
      'Cut chicken into small cubes and marinate.',
      'Heat oil in wok over high heat.',
      'Stir-fry chicken until golden.',
      'Add dried chilies and Sichuan peppercorns.',
      'Add sauce mixture and stir-fry.',
      'Add peanuts and green onions.',
      'Serve hot with steamed rice.'
    ],
    prepTime: 15,
    cookTime: 10,
    servings: 3,
    calories: 1033,
    protein: 143,
    carbs: 17,
    fat: 43,
    fiber: 4,
    sugar: 6,
    sodium: 1500,
    cholesterol: 220,
    saturatedFat: 9,
    transFat: 0,
    tags: ['spicy', 'chinese', 'protein-rich'],
    dietType: ['high-protein'],
    origin: 'Chinese',
    mealTime: ['lunch', 'dinner'],
    difficulty: 'medium',
    imageUrl: '/api/placeholder/400/300',
    createdBy: 'chef6',
    mealType: 'dinner',
    author: 'Chef Li',
    isShared: true,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20')
  }
];

export default function RecipesPage() {
  const navigate = useNavigate();
  const { addMealLog } = useMealLogStore();
  const { recipes, addRecipe, setRecipes, deleteRecipe, forceRestoreRecipes } = useRecipeStore();

  // Debug: Log recipes when they change
  useEffect(() => {
    console.log('RecipesPage: recipes changed, count:', recipes.length);
    if (recipes.length > 0) {
      console.log('Recipes:', recipes.map(r => ({ id: r.id, title: r.title })));
    } else {
      console.log('RecipesPage: No recipes found - checking localStorage...');
      const stored = localStorage.getItem('recipe-storage');
      console.log('localStorage recipe-storage:', stored);
    }
  }, [recipes]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);
  const [selectedRecipeForLogging, setSelectedRecipeForLogging] = useState<Recipe | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  
  // No automatic recipe loading - users will add their own recipes

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setOpenDropdownId(null);
    };

    if (openDropdownId) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [openDropdownId]);
  const [selectedFilters, setSelectedFilters] = useState<{
    dietType: DietType[];
    origin: string[];
    mealTime: MealTime[];
    difficulty: string[];
  }>({
    dietType: [],
    origin: [],
    mealTime: [],
    difficulty: []
  });
  const [showFilters, setShowFilters] = useState(false);

  // Get unique filter options from recipes
  const filterOptions = useMemo(() => {
    const origins = [...new Set(recipes.map(recipe => recipe.origin))];
    const dietTypes = [...new Set(recipes.flatMap(recipe => recipe.dietType))];
    const mealTimes = [...new Set(recipes.flatMap(recipe => recipe.mealTime))];
    const difficulties = [...new Set(recipes.map(recipe => recipe.difficulty))];
    
    return { origins, dietTypes, mealTimes, difficulties };
  }, [recipes]);

  // Handle saving new recipe
  const handleSaveRecipe = (newRecipe: Recipe) => {
    addRecipe(newRecipe);
    setIsCreateModalOpen(false);
    console.log('New recipe created:', newRecipe);
    alert(`Recipe "${newRecipe.title}" created successfully!`);
  };

  // Filter recipes based on search and filters
  const filteredRecipes = useMemo(() => {
    return recipes.filter(recipe => {
      // Search filter
      const matchesSearch = recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          recipe.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          recipe.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          recipe.origin.toLowerCase().includes(searchQuery.toLowerCase());

      // Diet type filter
      const matchesDietType = selectedFilters.dietType.length === 0 ||
                            selectedFilters.dietType.some(diet => recipe.dietType.includes(diet));

      // Origin filter
      const matchesOrigin = selectedFilters.origin.length === 0 ||
                          selectedFilters.origin.includes(recipe.origin);

      // Meal time filter
      const matchesMealTime = selectedFilters.mealTime.length === 0 ||
                            selectedFilters.mealTime.some(meal => recipe.mealTime.includes(meal));

      // Difficulty filter
      const matchesDifficulty = selectedFilters.difficulty.length === 0 ||
                              selectedFilters.difficulty.includes(recipe.difficulty);

      return matchesSearch && matchesDietType && matchesOrigin && matchesMealTime && matchesDifficulty;
    });
  }, [searchQuery, selectedFilters]);

  const toggleFilter = (category: keyof typeof selectedFilters, value: string) => {
    setSelectedFilters(prev => {
      if (category === 'dietType') {
        const currentValues = prev.dietType;
        const valueExists = currentValues.includes(value as DietType);
        return {
          ...prev,
          dietType: valueExists
            ? currentValues.filter(item => item !== value)
            : [...currentValues, value as DietType]
        };
      } else if (category === 'mealTime') {
        const currentValues = prev.mealTime;
        const valueExists = currentValues.includes(value as MealTime);
        return {
          ...prev,
          mealTime: valueExists
            ? currentValues.filter(item => item !== value)
            : [...currentValues, value as MealTime]
        };
      } else if (category === 'origin') {
        const currentValues = prev.origin;
        const valueExists = currentValues.includes(value);
        return {
          ...prev,
          origin: valueExists
            ? currentValues.filter(item => item !== value)
            : [...currentValues, value]
        };
      } else {
        const currentValues = prev.difficulty;
        const valueExists = currentValues.includes(value);
        return {
          ...prev,
          difficulty: valueExists
            ? currentValues.filter(item => item !== value)
            : [...currentValues, value]
        };
      }
    });
  };

  const clearAllFilters = () => {
    setSelectedFilters({
      dietType: [],
      origin: [],
      mealTime: [],
      difficulty: []
    });
  };

  const getTotalActiveFilters = () => {
    return Object.values(selectedFilters).flat().length;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleRecipeClick = (recipeId: string) => {
    navigate(`/recipes/${recipeId}`);
  };

  const handleLogRecipe = (recipe: Recipe) => {
    setSelectedRecipeForLogging(recipe);
    setIsFoodModalOpen(true);
  };

  const handleDeleteRecipe = (recipe: Recipe) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${recipe.title}"? This action cannot be undone.`);
    if (confirmDelete) {
      deleteRecipe(recipe.id);
      console.log('Deleted recipe:', recipe.title);
    }
  };

  // Handle logging recipe as a meal
  const handleLogFood = (foodData: {
    recipe: any;
    mealType: string;
    servings: number;
    date: Date;
    time: Date;
  }) => {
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

    try {
      console.log('RecipesPage - Attempting to add meal log:', mealLog);
      console.log('RecipesPage - Recipe object:', foodData.recipe);
      console.log('RecipesPage - Recipe has required fields?', {
        id: !!foodData.recipe?.id,
        title: !!foodData.recipe?.title,
        calories: typeof foodData.recipe?.calories,
        protein: typeof foodData.recipe?.protein,
        carbs: typeof foodData.recipe?.carbs,
        fat: typeof foodData.recipe?.fat
      });
      
      // Validate recipe object
      if (!foodData.recipe || !foodData.recipe.id) {
        throw new Error('Invalid recipe: missing recipe id');
      }
      
      if (!foodData.recipe.title) {
        throw new Error('Invalid recipe: missing recipe title');
      }
      
      addMealLog(mealLog);
      console.log('RecipesPage - Successfully added recipe to meal log:', mealLog);
      alert(`Successfully logged ${foodData.recipe.title} as ${foodData.mealType}!`);
      setIsFoodModalOpen(false);
      setSelectedRecipeForLogging(null);
    } catch (error) {
      console.error('RecipesPage - Error adding meal log:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('RecipesPage - Error details:', errorMessage);
      
      // User-friendly error messages
      if (errorMessage.includes('quota') || errorMessage.includes('Storage')) {
        alert(
          `Storage limit reached. The app has automatically cleaned up old meal logs.\n\n` +
          `Please try logging again. If the problem persists, you may need to manually clear old entries in Settings.`
        );
      } else {
        alert(`Error logging meal: ${errorMessage}\n\nPlease check the console for details.`);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recipe Collection</h1>
          <p className="text-gray-600">Discover delicious recipes from around the world</p>
        </div>
        <div className="flex space-x-2">
          <Button 
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Recipe
          </Button>
          {recipes.length === 0 && (
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                forceRestoreRecipes();
                alert('Default recipes restored!');
              }}
            >
              Restore Default Recipes
            </Button>
          )}
        </div>
      </div>

      {/* Search and Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search recipes, ingredients, or cuisines..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Filter Button */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2"
            >
              <Filter className="h-4 w-4" />
              <span>Filters</span>
              {getTotalActiveFilters() > 0 && (
                <Badge className="ml-1 bg-indigo-600">
                  {getTotalActiveFilters()}
                </Badge>
              )}
            </Button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-900">Filter Recipes</h3>
                <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                  Clear All
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Diet Type Filter */}
                <div>
                  <h4 className="font-medium text-sm text-gray-700 mb-2">Diet Type</h4>
                  <div className="space-y-2">
                    {filterOptions.dietTypes.map(diet => (
                      <label key={diet} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={selectedFilters.dietType.includes(diet)}
                          onChange={() => toggleFilter('dietType', diet)}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-600 capitalize">{diet}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Origin Filter */}
                <div>
                  <h4 className="font-medium text-sm text-gray-700 mb-2">Origin</h4>
                  <div className="space-y-2">
                    {filterOptions.origins.map(origin => (
                      <label key={origin} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={selectedFilters.origin.includes(origin)}
                          onChange={() => toggleFilter('origin', origin)}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-600">{origin}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Meal Time Filter */}
                <div>
                  <h4 className="font-medium text-sm text-gray-700 mb-2">Meal Time</h4>
                  <div className="space-y-2">
                    {filterOptions.mealTimes.map(meal => (
                      <label key={meal} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={selectedFilters.mealTime.includes(meal)}
                          onChange={() => toggleFilter('mealTime', meal)}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-600 capitalize">{meal}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Difficulty Filter */}
                <div>
                  <h4 className="font-medium text-sm text-gray-700 mb-2">Difficulty</h4>
                  <div className="space-y-2">
                    {filterOptions.difficulties.map(difficulty => (
                      <label key={difficulty} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={selectedFilters.difficulty.includes(difficulty)}
                          onChange={() => toggleFilter('difficulty', difficulty)}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-600 capitalize">{difficulty}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-gray-600">
          Showing {filteredRecipes.length} of {recipes.length} recipes
        </p>
        
        {/* Active Filters */}
        {getTotalActiveFilters() > 0 && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Active filters:</span>
            {Object.entries(selectedFilters).map(([category, values]) =>
              values.map(value => (
                <Badge
                  key={`${category}-${value}`}
                  variant="secondary"
                  className="flex items-center space-x-1"
                >
                  <span className="capitalize">{value}</span>
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => toggleFilter(category as keyof typeof selectedFilters, value)}
                  />
                </Badge>
              ))
            )}
          </div>
        )}
      </div>

      {/* Recipe Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredRecipes.map(recipe => (
          <Card
            key={recipe.id}
            className="cursor-pointer hover:shadow-lg transition-shadow duration-200 group"
            onClick={() => handleRecipeClick(recipe.id)}
          >
            {/* Recipe Image */}
            <div className="relative h-48 bg-gray-200 rounded-t-lg overflow-hidden">
              <img
                src={recipe.imageUrl || '/api/placeholder/400/300'}
                alt={recipe.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="absolute top-2 right-2 flex items-center gap-2">
                <Badge className={getDifficultyColor(recipe.difficulty)}>
                  {recipe.difficulty}
                </Badge>
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenDropdownId(openDropdownId === recipe.id ? null : recipe.id);
                    }}
                    className="p-1 rounded-full bg-black/20 text-white hover:bg-black/40 transition-colors"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                  
                  {openDropdownId === recipe.id && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border z-10">
                      <div className="py-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLogRecipe(recipe);
                            setOpenDropdownId(null);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                        >
                          <Utensils className="h-4 w-4" />
                          Log Recipe
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/recipes/${recipe.id}`);
                            setOpenDropdownId(null);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                        >
                          <ChefHat className="h-4 w-4" />
                          View Details
                        </button>
                        <hr className="my-1" />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteRecipe(recipe);
                            setOpenDropdownId(null);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete Recipe
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="absolute top-2 left-2">
                <Heart className="h-5 w-5 text-white hover:text-red-500 cursor-pointer" />
              </div>
            </div>

            <CardContent className="p-4">
              <div className="space-y-3">
                {/* Recipe Title */}
                <h3 className="font-semibold text-lg text-gray-900 group-hover:text-indigo-600 transition-colors">
                  {recipe.title}
                </h3>

                {/* Recipe Description */}
                <p className="text-sm text-gray-600 line-clamp-2">
                  {recipe.description}
                </p>

                {/* Recipe Stats */}
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{recipe.prepTime + recipe.cookTime} min</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>{recipe.servings} servings</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <ChefHat className="h-4 w-4" />
                    <span>{Math.round(recipe.calories)} cal</span>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1">
                  {recipe.dietType.slice(0, 2).map(diet => (
                    <Badge key={diet} variant="secondary" className="text-xs">
                      {diet}
                    </Badge>
                  ))}
                  <Badge variant="outline" className="text-xs">
                    {recipe.origin}
                  </Badge>
                  {recipe.dietType.length > 2 && (
                    <Badge variant="secondary" className="text-xs">
                      +{recipe.dietType.length - 2} more
                    </Badge>
                  )}
                </div>

                {/* Action Button */}
                <Button 
                  size="sm" 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent card click navigation
                    handleLogRecipe(recipe);
                  }}
                >
                  <Utensils className="h-4 w-4 mr-2" />
                  Log Recipe
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredRecipes.length === 0 && (
        <div className="text-center py-12">
          <ChefHat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No recipes found</h3>
          <p className="text-gray-500 mb-4">
            Try adjusting your search terms or filters to find more recipes.
          </p>
          <Button variant="outline" onClick={() => {
            setSearchQuery('');
            clearAllFilters();
          }}>
            Clear Search and Filters
          </Button>
        </div>
      )}

      {/* Food Logging Widget */}
      <FoodLoggingWidget
        isOpen={isFoodModalOpen}
        onClose={() => {
          setIsFoodModalOpen(false);
          setSelectedRecipeForLogging(null);
        }}
        onLogFood={handleLogFood}
        selectedDate={new Date()}
        title="Log Recipe as Meal"
        preselectedRecipe={selectedRecipeForLogging || null}
        mode="log"
      />

      {/* Create Recipe Modal */}
      <RecipeCreator
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSaveRecipe={handleSaveRecipe}
      />
    </div>
  );
}