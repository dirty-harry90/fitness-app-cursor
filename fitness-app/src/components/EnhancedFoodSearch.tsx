import React, { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Camera, Database, Globe, AlertCircle, Loader2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { FoodApiService, EnhancedFoodItem, FoodDataSource, FoodSearchParams } from '@/services/foodApiService';
import { cn } from '@/utils';

interface EnhancedFoodSearchProps {
  onFoodSelect: (food: EnhancedFoodItem) => void;
  onBarcodeScan?: () => void;
  className?: string;
  placeholder?: string;
}

export default function EnhancedFoodSearch({ 
  onFoodSelect, 
  onBarcodeScan,
  className,
  placeholder = "Search for food items..."
}: EnhancedFoodSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<EnhancedFoodItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDataSource, setSelectedDataSource] = useState<FoodDataSource | ''>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Load categories on mount
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const cats = await FoodApiService.getFoodCategories();
      setCategories(cats);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const searchFood = useCallback(async (searchParams: FoodSearchParams) => {
    if (!searchParams.query.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const searchResults = await FoodApiService.searchFood(searchParams);
      setResults(searchResults.items);
    } catch (err) {
      console.error('Search error:', err);
      setError('Failed to search food items. Please try again.');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchFood({
        query,
        category: selectedCategory || undefined,
        dataSource: selectedDataSource || undefined,
        limit: 20
      });
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, selectedCategory, selectedDataSource, searchFood]);

  const handleFoodSelect = (food: EnhancedFoodItem) => {
    onFoodSelect(food);
    setQuery('');
    setResults([]);
    setHasSearched(false);
  };

  const getSourceIcon = (source: FoodDataSource) => {
    switch (source) {
      case FoodDataSource.USDA:
        return <Database className="h-3 w-3" />;
      case FoodDataSource.OPEN_FOOD_FACTS:
        return <Globe className="h-3 w-3" />;
      default:
        return null;
    }
  };

  const getSourceColor = (source: FoodDataSource) => {
    switch (source) {
      case FoodDataSource.USDA:
        return 'bg-blue-100 text-blue-800';
      case FoodDataSource.OPEN_FOOD_FACTS:
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatNutritionValue = (value: number, unit: string = 'g') => {
    return value > 0 ? `${value.toFixed(1)}${unit}` : 'N/A';
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Search Input */}
      <div className="relative">
        <div className="flex space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="pl-10 pr-4"
            />
          </div>
          
          {onBarcodeScan && (
            <Button
              variant="outline"
              onClick={onBarcodeScan}
              className="px-3"
            >
              <Camera className="h-4 w-4" />
            </Button>
          )}
          
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="px-3"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Loading Indicator */}
        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
          </div>
        )}
      </div>

      {/* Filters */}
      {showFilters && (
        <Card>
          <CardContent className="pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data Source
                </label>
                <Select
                  options={[
                    { value: '', label: 'All Sources' },
                    { value: FoodDataSource.USDA, label: 'USDA Database' },
                    { value: FoodDataSource.OPEN_FOOD_FACTS, label: 'Open Food Facts' }
                  ]}
                  value={selectedDataSource}
                  onChange={(value) => setSelectedDataSource(value as FoodDataSource | '')}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <Select
                  options={[
                    { value: '', label: 'All Categories' },
                    ...categories.slice(0, 20).map(cat => ({ value: cat, label: cat }))
                  ]}
                  value={selectedCategory}
                  onChange={(value) => setSelectedCategory(value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-md">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Search Results */}
      {hasSearched && (
        <div className="space-y-2">
          {results.length === 0 && !isLoading && (
            <div className="text-center py-8 text-gray-500">
              <Search className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>No food items found for "{query}"</p>
              <p className="text-sm">Try a different search term or check your filters</p>
            </div>
          )}
          
          {results.map((food) => (
            <Card 
              key={food.id} 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleFoodSelect(food)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-medium text-gray-900 truncate">
                        {food.name}
                      </h3>
                      <Badge 
                        variant="secondary" 
                        className={cn("text-xs", getSourceColor(food.source))}
                      >
                        {getSourceIcon(food.source)}
                        <span className="ml-1">{food.source.replace('_', ' ').toUpperCase()}</span>
                      </Badge>
                    </div>
                    
                    {food.brand && (
                      <p className="text-sm text-gray-600 mb-2">{food.brand}</p>
                    )}
                    
                    <div className="grid grid-cols-4 gap-2 text-xs text-gray-600">
                      <div>
                        <span className="font-medium">Calories:</span>
                        <br />
                        {formatNutritionValue(food.calories, 'kcal')}
                      </div>
                      <div>
                        <span className="font-medium">Protein:</span>
                        <br />
                        {formatNutritionValue(food.protein)}
                      </div>
                      <div>
                        <span className="font-medium">Carbs:</span>
                        <br />
                        {formatNutritionValue(food.carbs)}
                      </div>
                      <div>
                        <span className="font-medium">Fat:</span>
                        <br />
                        {formatNutritionValue(food.fat)}
                      </div>
                    </div>
                    
                    {food.barcode && (
                      <div className="mt-2 text-xs text-gray-500">
                        Barcode: {food.barcode}
                      </div>
                    )}
                    
                    {food.nutritionGrade && (
                      <div className="mt-2">
                        <Badge variant="outline" className="text-xs">
                          Nutri-Score: {food.nutritionGrade.toUpperCase()}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Data Source Info */}
      {hasSearched && results.length > 0 && (
        <div className="text-xs text-gray-500 text-center">
          Results from {results.some(r => r.source === FoodDataSource.USDA) && 'USDA'} 
          {results.some(r => r.source === FoodDataSource.USDA) && results.some(r => r.source === FoodDataSource.OPEN_FOOD_FACTS) && ' and '}
          {results.some(r => r.source === FoodDataSource.OPEN_FOOD_FACTS) && 'Open Food Facts'}
        </div>
      )}
    </div>
  );
}
