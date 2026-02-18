import React, { useState, useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import {
  X,
  Search,
  Clock,
  Users,
  ChefHat,
  Utensils,
  Star,
  Filter,
  Plus
} from 'lucide-react';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { cn } from '@/utils';
import { Recipe, MealType } from '@/types';

interface RecipeSchedulingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSchedule: (recipe: Recipe, date: Date, time: string, mealType: MealType, servings: number, notes?: string) => void;
  selectedDate: Date;
  selectedTime: string;
  recipes: Recipe[];
}

export default function RecipeSchedulingModal({
  isOpen,
  onClose,
  onSchedule,
  selectedDate,
  selectedTime,
  recipes
}: RecipeSchedulingModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMealType, setSelectedMealType] = useState<MealType>('breakfast');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [servings, setServings] = useState(1);
  const [notes, setNotes] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDiets, setSelectedDiets] = useState<string[]>([]);

  // Filter recipes based on search and filters
  const filteredRecipes = useMemo(() => {
    return recipes.filter(recipe => {
      // Search filter
      const matchesSearch = recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          recipe.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          recipe.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      // Diet filter
      const matchesDiet = selectedDiets.length === 0 ||
                         selectedDiets.some(diet => recipe.dietType.includes(diet as any));

      // Meal time filter - show recipes that are suitable for the selected meal type
      const matchesMealTime = recipe.mealTime.includes(selectedMealType);

      return matchesSearch && matchesDiet && matchesMealTime;
    });
  }, [recipes, searchQuery, selectedDiets, selectedMealType]);

  // Get unique diet types for filtering
  const availableDiets = useMemo(() => {
    const diets = new Set<string>();
    recipes.forEach(recipe => {
      recipe.dietType.forEach(diet => diets.add(diet));
    });
    return Array.from(diets);
  }, [recipes]);

  const handleSchedule = () => {
    if (selectedRecipe) {
      onSchedule(selectedRecipe, selectedDate, selectedTime, selectedMealType, servings, notes);
      onClose();
      // Reset form
      setSelectedRecipe(null);
      setServings(1);
      setNotes('');
      setSearchQuery('');
    }
  };

  const toggleDietFilter = (diet: string) => {
    setSelectedDiets(prev => 
      prev.includes(diet) 
        ? prev.filter(d => d !== diet)
        : [...prev, diet]
    );
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMealTypeColor = (mealType: MealType) => {
    switch (mealType) {
      case 'breakfast': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'lunch': return 'bg-green-100 text-green-800 border-green-200';
      case 'dinner': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'snack': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Schedule Recipe</h3>
              <p className="text-sm text-gray-500 mt-1">
                {format(selectedDate, 'EEEE, MMMM d, yyyy')} at {format(parseISO(`2024-01-01T${selectedTime}:00`), 'h:mm a')}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden flex-col lg:flex-row">
          {/* Recipe Selection Panel */}
          <div className="flex-1 flex flex-col min-h-0">
            {/* Search and Filters */}
            <div className="p-4 border-b border-gray-200">
              <div className="space-y-4">
                {/* Meal Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Meal Type</label>
                  <div className="flex flex-wrap gap-2">
                    {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map(mealType => (
                      <button
                        key={mealType}
                        onClick={() => setSelectedMealType(mealType)}
                        className={cn(
                          "px-3 py-1 rounded-full text-sm font-medium border transition-colors",
                          selectedMealType === mealType
                            ? getMealTypeColor(mealType)
                            : "border-gray-300 text-gray-600 hover:bg-gray-50"
                        )}
                      >
                        {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search recipes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Filters */}
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center space-x-2"
                  >
                    <Filter className="h-4 w-4" />
                    <span>Filters</span>
                    {selectedDiets.length > 0 && (
                      <Badge className="ml-1 bg-blue-600">
                        {selectedDiets.length}
                      </Badge>
                    )}
                  </Button>
                </div>

                {/* Filter Panel */}
                {showFilters && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-sm text-gray-700 mb-2">Diet Types</h4>
                    <div className="flex flex-wrap gap-2">
                      {availableDiets.map(diet => (
                        <button
                          key={diet}
                          onClick={() => toggleDietFilter(diet)}
                          className={cn(
                            "px-2 py-1 text-xs rounded border transition-colors",
                            selectedDiets.includes(diet)
                              ? "bg-blue-100 text-blue-800 border-blue-200"
                              : "border-gray-300 text-gray-600 hover:bg-gray-100"
                          )}
                        >
                          {diet}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Recipe List */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredRecipes.map(recipe => (
                  <Card
                    key={recipe.id}
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-md",
                      selectedRecipe?.id === recipe.id && "ring-2 ring-blue-500 bg-blue-50"
                    )}
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
                          <img
                            src={recipe.imageUrl || '/api/placeholder/64/64'}
                            alt={recipe.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm text-gray-900 truncate">
                            {recipe.title}
                          </h4>
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                            {recipe.description}
                          </p>
                          <div className="flex items-center space-x-3 mt-2 text-xs text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Clock className="h-3 w-3" />
                              <span>{recipe.prepTime + recipe.cookTime}min</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Users className="h-3 w-3" />
                              <span>{recipe.servings}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <ChefHat className="h-3 w-3" />
                              <span>{recipe.calories}cal</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 mt-2">
                            <Badge className={getDifficultyColor(recipe.difficulty)} variant="secondary">
                              {recipe.difficulty}
                            </Badge>
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3 w-3 ${i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredRecipes.length === 0 && (
                <div className="text-center py-8">
                  <ChefHat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No recipes found</h4>
                  <p className="text-gray-500">
                    Try adjusting your search terms or filters to find suitable recipes for {selectedMealType}.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Scheduling Panel */}
          {selectedRecipe && (
            <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-gray-200 p-4 lg:p-6 bg-gray-50">
              <h4 className="font-medium text-gray-900 mb-4">Schedule Details</h4>
              
              <div className="space-y-4">
                {/* Selected Recipe Info */}
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden">
                      <img
                        src={selectedRecipe.imageUrl || '/api/placeholder/48/48'}
                        alt={selectedRecipe.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-medium text-sm text-gray-900 truncate">
                        {selectedRecipe.title}
                      </h5>
                      <p className="text-xs text-gray-500">
                        {selectedRecipe.calories} cal • {selectedRecipe.prepTime + selectedRecipe.cookTime} min
                      </p>
                    </div>
                  </div>
                </div>

                {/* Servings */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Servings
                  </label>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setServings(Math.max(1, servings - 1))}
                      disabled={servings <= 1}
                    >
                      -
                    </Button>
                    <span className="w-8 text-center font-medium">{servings}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setServings(servings + 1)}
                    >
                      +
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Total: {Math.round(selectedRecipe.calories * servings)} calories
                  </p>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-20 p-2 text-sm border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Add any notes about this meal..."
                  />
                </div>

                {/* Schedule Button */}
                <Button
                  onClick={handleSchedule}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Schedule Recipe
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
