import React, { useState, useMemo } from 'react';
import { X, Search, Plus, Camera, Utensils } from 'lucide-react';
import { restaurantFoods, restaurants, categories, RestaurantFoodItem } from '@/data/restaurantFoods';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card, { CardContent } from '@/components/ui/Card';
import Select from '@/components/ui/Select';
import { useRecipeStore } from '@/types/store';
import toast from 'react-hot-toast';

interface EatOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogFood: (foodItem: RestaurantFoodItem, servings: number, mealType: string, date: Date, time: Date) => void;
}

export default function EatOutModal({ isOpen, onClose, onLogFood }: EatOutModalProps) {
  const [activeTab, setActiveTab] = useState<'browse' | 'custom'>('browse');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRestaurant, setSelectedRestaurant] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [customFoods, setCustomFoods] = useState<RestaurantFoodItem[]>([]);
  
  // Custom food form state
  const [customFood, setCustomFood] = useState({
    name: '',
    description: '',
    restaurant: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '',
    sugar: '',
    sodium: '',
    servingSize: '',
    category: 'other' as const,
    imageUrl: ''
  });

  // Logging state
  const [selectedFood, setSelectedFood] = useState<RestaurantFoodItem | null>(null);
  const [servings, setServings] = useState(1);
  const [mealType, setMealType] = useState('lunch');
  const [logDate, setLogDate] = useState(new Date());
  const [logTime, setLogTime] = useState(new Date());

  // Get all unique restaurants including custom ones
  const allRestaurants = useMemo(() => {
    const restaurants = new Set([...restaurantFoods.map(food => food.restaurant), ...customFoods.map(food => food.restaurant)]);
    return Array.from(restaurants).sort();
  }, [customFoods]);

  // Filter foods based on search and filters
  const filteredFoods = useMemo(() => {
    const allFoods = [...restaurantFoods, ...customFoods];
    return allFoods.filter(food => {
      const matchesSearch = food.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           food.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           food.restaurant.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRestaurant = selectedRestaurant === 'all' || food.restaurant === selectedRestaurant;
      const matchesCategory = selectedCategory === 'all' || food.category === selectedCategory;
      
      return matchesSearch && matchesRestaurant && matchesCategory;
    });
  }, [searchTerm, selectedRestaurant, selectedCategory, customFoods]);

  const handleCustomFoodSubmit = () => {
    console.log('Custom food form data:', customFood);
    
    // Validate required fields
    const requiredFields = ['name', 'calories', 'protein', 'carbs', 'fat'];
    const missingFields = requiredFields.filter(field => !customFood[field as keyof typeof customFood]);
    
    if (missingFields.length > 0) {
      toast.error(`Please fill in: ${missingFields.join(', ')}`);
      return;
    }

    // Validate numeric fields
    if (isNaN(parseInt(customFood.calories)) || isNaN(parseFloat(customFood.protein)) || 
        isNaN(parseFloat(customFood.carbs)) || isNaN(parseFloat(customFood.fat))) {
      toast.error('Please enter valid numbers for nutritional values');
      return;
    }

    const newFood: RestaurantFoodItem = {
      id: `custom-${Date.now()}`,
      name: customFood.name,
      description: customFood.description,
      restaurant: customFood.restaurant || 'Custom',
      calories: parseInt(customFood.calories),
      protein: parseFloat(customFood.protein),
      carbs: parseFloat(customFood.carbs),
      fat: parseFloat(customFood.fat),
      fiber: customFood.fiber ? parseFloat(customFood.fiber) : undefined,
      sugar: customFood.sugar ? parseFloat(customFood.sugar) : undefined,
      sodium: customFood.sodium ? parseFloat(customFood.sodium) : undefined,
      servingSize: customFood.servingSize || '1 serving',
      category: customFood.category,
      imageUrl: customFood.imageUrl || undefined
    };

    console.log('Created new food:', newFood);

    // Add the custom food to the recipe library
    const { addRecipe } = useRecipeStore.getState();
    const recipeItem = {
      id: newFood.id,
      title: newFood.name,
      description: `${newFood.restaurant} - ${newFood.description}`,
      calories: newFood.calories,
      protein: newFood.protein,
      carbs: newFood.carbs,
      fat: newFood.fat,
      fiber: newFood.fiber || 0,
      sugar: newFood.sugar || 0,
      sodium: newFood.sodium || 0,
      servingSize: newFood.servingSize,
      servings: 1,
      prepTime: 0,
      cookTime: 0,
      ingredients: [],
      instructions: ['Custom restaurant food'],
      tags: [newFood.category || 'custom'],
      dietType: [],
      origin: newFood.restaurant,
      mealTime: ['any'],
      difficulty: 'easy',
      imageUrl: customFood.imageUrl || '/api/placeholder/400/300',
      createdBy: 'custom',
      isShared: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      source: 'custom'
    };
    
    console.log('Adding recipe to store:', recipeItem);
    addRecipe(recipeItem);

    // Add to custom foods state so it appears in the browse tab
    setCustomFoods(prev => [...prev, newFood]);

    setSelectedFood(newFood);
    setActiveTab('browse');
    
    // Reset the form
    resetCustomForm();
    
    // Show success message
    toast.success(`${newFood.name} added to your food library!`);
    
    console.log('Custom food added successfully');
  };

  const handleLogFood = () => {
    if (!selectedFood) return;

    const combinedDateTime = new Date(logDate);
    combinedDateTime.setHours(logTime.getHours(), logTime.getMinutes(), logTime.getSeconds());

    onLogFood(selectedFood, servings, mealType, combinedDateTime, combinedDateTime);
    
    // Reset form
    setSelectedFood(null);
    setServings(1);
    setMealType('lunch');
    setLogDate(new Date());
    setLogTime(new Date());
    onClose();
  };

  const resetCustomForm = () => {
    setCustomFood({
      name: '',
      description: '',
      restaurant: '',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
      fiber: '',
      sugar: '',
      sodium: '',
      servingSize: '',
      category: 'other',
      imageUrl: ''
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-2">
            <Utensils className="h-6 w-6 text-orange-600" />
            <h2 className="text-2xl font-bold text-gray-900">Eat Out</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('browse')}
            className={`px-6 py-3 font-medium text-sm ${
              activeTab === 'browse'
                ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Browse Restaurant Foods
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`px-6 py-3 font-medium text-sm ${
              activeTab === 'custom'
                ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Add Custom Food
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {activeTab === 'browse' ? (
            <div className="space-y-6">
              {/* Search and Filters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search foods..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <select 
                  value={selectedRestaurant} 
                  onChange={(e) => setSelectedRestaurant(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Restaurants</option>
                  {allRestaurants.map(restaurant => (
                    <option key={restaurant} value={restaurant}>
                      {restaurant}
                    </option>
                  ))}
                </select>

                <select 
                  value={selectedCategory} 
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Food Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredFoods.map((food) => (
                  <Card 
                    key={food.id} 
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedFood?.id === food.id ? 'ring-2 ring-orange-500 bg-orange-50' : ''
                    }`}
                    onClick={() => setSelectedFood(food)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        {food.imageUrl && (
                          <img 
                            src={food.imageUrl} 
                            alt={food.name}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="font-medium text-gray-900 truncate">{food.name}</h3>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                                {food.restaurant}
                              </span>
                              {customFoods.some(cf => cf.id === food.id) && (
                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                  Custom
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {food.description}
                          </p>
                          <div className="flex justify-between items-center mt-2">
                            <div className="flex space-x-3 text-xs text-gray-500">
                              <span>{food.calories} cal</span>
                              <span>{food.protein}g protein</span>
                              <span>{food.carbs}g carbs</span>
                              <span>{food.fat}g fat</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredFoods.length === 0 && (
                <div className="text-center py-8">
                  <Utensils className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No foods found matching your criteria</p>
                  <p className="text-sm text-gray-400 mt-2">Try adjusting your search or filters</p>
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="text-center">
                <Camera className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Add Custom Food Item</h3>
                <p className="text-gray-600">Add a food item that's not in our database</p>
              </div>

              {/* Image URL Section */}
              <div>
                <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-1">Food Image URL (Optional)</label>
                <Input
                  id="imageUrl"
                  value={customFood.imageUrl}
                  onChange={(e) => setCustomFood({ ...customFood, imageUrl: e.target.value })}
                  placeholder="https://example.com/food-image.jpg"
                />
                <p className="text-xs text-gray-500 mt-1">Enter a URL to an image of the food item</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Food Name *</label>
                  <Input
                    id="name"
                    value={customFood.name}
                    onChange={(e) => setCustomFood({ ...customFood, name: e.target.value })}
                    placeholder="e.g., Double Whopper"
                  />
                </div>

                <div>
                  <label htmlFor="restaurant" className="block text-sm font-medium text-gray-700 mb-1">Restaurant</label>
                  <Input
                    id="restaurant"
                    value={customFood.restaurant}
                    onChange={(e) => setCustomFood({ ...customFood, restaurant: e.target.value })}
                    placeholder="e.g., Burger King"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <Input
                  id="description"
                  value={customFood.description}
                  onChange={(e) => setCustomFood({ ...customFood, description: e.target.value })}
                  placeholder="Brief description of the food item"
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="calories" className="block text-sm font-medium text-gray-700 mb-1">Calories *</label>
                  <Input
                    id="calories"
                    type="number"
                    value={customFood.calories}
                    onChange={(e) => setCustomFood({ ...customFood, calories: e.target.value })}
                    placeholder="500"
                  />
                </div>

                <div>
                  <label htmlFor="protein" className="block text-sm font-medium text-gray-700 mb-1">Protein (g) *</label>
                  <Input
                    id="protein"
                    type="number"
                    step="0.1"
                    value={customFood.protein}
                    onChange={(e) => setCustomFood({ ...customFood, protein: e.target.value })}
                    placeholder="25"
                  />
                </div>

                <div>
                  <label htmlFor="carbs" className="block text-sm font-medium text-gray-700 mb-1">Carbs (g) *</label>
                  <Input
                    id="carbs"
                    type="number"
                    step="0.1"
                    value={customFood.carbs}
                    onChange={(e) => setCustomFood({ ...customFood, carbs: e.target.value })}
                    placeholder="45"
                  />
                </div>

                <div>
                  <label htmlFor="fat" className="block text-sm font-medium text-gray-700 mb-1">Fat (g) *</label>
                  <Input
                    id="fat"
                    type="number"
                    step="0.1"
                    value={customFood.fat}
                    onChange={(e) => setCustomFood({ ...customFood, fat: e.target.value })}
                    placeholder="33"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="fiber" className="block text-sm font-medium text-gray-700 mb-1">Fiber (g)</label>
                  <Input
                    id="fiber"
                    type="number"
                    step="0.1"
                    value={customFood.fiber}
                    onChange={(e) => setCustomFood({ ...customFood, fiber: e.target.value })}
                    placeholder="3"
                  />
                </div>

                <div>
                  <label htmlFor="sugar" className="block text-sm font-medium text-gray-700 mb-1">Sugar (g)</label>
                  <Input
                    id="sugar"
                    type="number"
                    step="0.1"
                    value={customFood.sugar}
                    onChange={(e) => setCustomFood({ ...customFood, sugar: e.target.value })}
                    placeholder="9"
                  />
                </div>

                <div>
                  <label htmlFor="sodium" className="block text-sm font-medium text-gray-700 mb-1">Sodium (mg)</label>
                  <Input
                    id="sodium"
                    type="number"
                    value={customFood.sodium}
                    onChange={(e) => setCustomFood({ ...customFood, sodium: e.target.value })}
                    placeholder="1010"
                  />
                </div>

                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select 
                    id="category"
                    value={customFood.category} 
                    onChange={(e) => setCustomFood({ ...customFood, category: e.target.value as any })}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="servingSize" className="block text-sm font-medium text-gray-700 mb-1">Serving Size</label>
                <Input
                  id="servingSize"
                  value={customFood.servingSize}
                  onChange={(e) => setCustomFood({ ...customFood, servingSize: e.target.value })}
                  placeholder="e.g., 1 sandwich, 1 large"
                />
              </div>

              <div className="flex space-x-3">
                <Button onClick={handleCustomFoodSubmit} className="flex-1">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Food
                </Button>
                <Button variant="outline" onClick={resetCustomForm}>
                  Reset
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Logging Form */}
        {selectedFood && (
          <div className="border-t p-6 bg-gray-50">
            <div className="max-w-2xl mx-auto">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Log This Food</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="servings" className="block text-sm font-medium text-gray-700 mb-1">Servings</label>
                  <Input
                    id="servings"
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={servings}
                    onChange={(e) => setServings(parseFloat(e.target.value) || 1)}
                  />
                </div>

                <div>
                  <label htmlFor="mealType" className="block text-sm font-medium text-gray-700 mb-1">Meal Type</label>
                  <select 
                    id="mealType"
                    value={mealType} 
                    onChange={(e) => setMealType(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="logDate" className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <Input
                    id="logDate"
                    type="date"
                    value={logDate.toISOString().split('T')[0]}
                    onChange={(e) => setLogDate(new Date(e.target.value))}
                  />
                </div>

                <div>
                  <label htmlFor="logTime" className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                  <Input
                    id="logTime"
                    type="time"
                    value={logTime.toTimeString().slice(0, 5)}
                    onChange={(e) => {
                      const [hours, minutes] = e.target.value.split(':');
                      const newTime = new Date(logTime);
                      newTime.setHours(parseInt(hours), parseInt(minutes));
                      setLogTime(newTime);
                    }}
                  />
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg border mb-4">
                <h4 className="font-medium text-gray-900 mb-2">{selectedFood.name}</h4>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Calories:</span>
                    <span className="ml-2 font-medium">{Math.round(selectedFood.calories * servings)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Protein:</span>
                    <span className="ml-2 font-medium">{Math.round(selectedFood.protein * servings)}g</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Carbs:</span>
                    <span className="ml-2 font-medium">{Math.round(selectedFood.carbs * servings)}g</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Fat:</span>
                    <span className="ml-2 font-medium">{Math.round(selectedFood.fat * servings)}g</span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <Button onClick={handleLogFood} className="flex-1">
                  Log Food
                </Button>
                <Button variant="outline" onClick={() => setSelectedFood(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
