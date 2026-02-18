import React, { useState, useEffect } from 'react';
import { X, Search, Clock, Info, ExternalLink, AlertTriangle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { searchUSDAFoods, convertUSDAToRecipe, getAPIKeyInfo, USDAFood, USDASearchResult } from '@/services/usdaApi';
import { FoodApiService, FoodDataSource } from '@/services/foodApiService';

interface USDAFoodSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFood: (recipe: any) => void;
  title?: string;
  dataSource?: 'usda' | 'openfoodfacts' | 'both';
}

export default function USDAFoodSearchModal({ 
  isOpen, 
  onClose, 
  onSelectFood,
  title = "Search Food Database",
  dataSource = "both"
}: USDAFoodSearchModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFood, setSelectedFood] = useState<any>(null);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setSearchResults(null);
      setSelectedFood(null);
      setError(null);
    }
  }, [isOpen]);

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    
    try {
      let results;
      
      if (dataSource === 'openfoodfacts') {
        // Use only Open Food Facts
        const searchResults = await FoodApiService.searchFood({
          query: query.trim(),
          limit: 20,
          dataSource: FoodDataSource.OPEN_FOOD_FACTS
        });
        
        // Transform results to match expected format
        results = {
          foods: searchResults.items.map(item => ({
            fdcId: item.id,
            description: item.name,
            dataType: 'Open Food Facts',
            brandName: item.brand || null,
            brandOwner: item.brand || null,
            foodNutrients: [
              { nutrientId: 1008, nutrientName: 'Energy', nutrientNumber: '208', unitName: 'kcal', value: item.calories },
              { nutrientId: 1003, nutrientName: 'Protein', nutrientNumber: '203', unitName: 'g', value: item.protein },
              { nutrientId: 1005, nutrientName: 'Carbohydrate, by difference', nutrientNumber: '205', unitName: 'g', value: item.carbs },
              { nutrientId: 1004, nutrientName: 'Total lipid (fat)', nutrientNumber: '204', unitName: 'g', value: item.fat }
            ],
            ingredients: item.ingredients || null
          })),
          totalHits: searchResults.total,
          currentPage: 1,
          totalPages: Math.ceil(searchResults.total / 20)
        };
      } else if (dataSource === 'both') {
        // Use the enhanced FoodApiService with both USDA and Open Food Facts
        const searchResults = await FoodApiService.searchFood({
          query: query.trim(),
          limit: 20
        });
        
        // Transform results to match expected format
        results = {
          foods: searchResults.items.map(item => ({
            fdcId: item.id,
            description: item.name,
            dataType: item.source === 'usda' ? 'Foundation' : 'Open Food Facts',
            brandName: item.brand || null,
            brandOwner: item.brand || null,
            foodNutrients: [
              { nutrientId: 1008, nutrientName: 'Energy', nutrientNumber: '208', unitName: 'kcal', value: item.calories },
              { nutrientId: 1003, nutrientName: 'Protein', nutrientNumber: '203', unitName: 'g', value: item.protein },
              { nutrientId: 1005, nutrientName: 'Carbohydrate, by difference', nutrientNumber: '205', unitName: 'g', value: item.carbs },
              { nutrientId: 1004, nutrientName: 'Total lipid (fat)', nutrientNumber: '204', unitName: 'g', value: item.fat }
            ],
            ingredients: item.ingredients || null
          })),
          totalHits: searchResults.total,
          currentPage: 1,
          totalPages: Math.ceil(searchResults.total / 20)
        };
      } else {
        // Use only USDA
        results = await searchUSDAFoods({
          query: query.trim(),
          pageSize: 20,
          dataType: ['Foundation', 'SR Legacy', 'Branded']
        });
      }
      
      if (!results.foods || results.foods.length === 0) {
        const sourceName = dataSource === 'openfoodfacts' ? 'Open Food Facts' : 'USDA';
        setError(`No foods found for "${query.trim()}" in ${sourceName} database. Try different keywords or check spelling.`);
        setSearchResults(null);
      } else {
        setSearchResults(results);
      }
    } catch (err) {
      const sourceName = dataSource === 'openfoodfacts' ? 'Open Food Facts' : 'USDA';
      setError(`Failed to search ${sourceName} database. Please try again. Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
      console.error('Search error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchQuery);
  };

  const handleSelectFood = (food: USDAFood) => {
    setSelectedFood(food);
  };

  const handleConfirmSelection = () => {
    if (selectedFood) {
      const recipe = convertUSDAToRecipe(selectedFood);
      onSelectFood(recipe);
      onClose();
    }
  };

  if (!isOpen) return null;

  const apiInfo = getAPIKeyInfo();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-600">
              {dataSource === 'openfoodfacts' 
                ? 'Search global packaged foods and brands from Open Food Facts' 
                : dataSource === 'usda'
                ? 'Search over 1 million foods from USDA FoodData Central'
                : 'Search foods from multiple databases'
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

        {/* Search */}
        <div className="p-6 border-b">
          <form onSubmit={handleSearchSubmit} className="flex space-x-3">
            <div className="flex-1">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  dataSource === 'openfoodfacts' 
                    ? "Search for packaged foods (e.g., 'coca cola', 'nutella', 'cadbury')"
                    : dataSource === 'usda'
                    ? "Search for foods (e.g., 'apple', 'chicken breast', 'whole milk')"
                    : "Search for foods (e.g., 'apple', 'chicken breast', 'whole milk')"
                }
                className="w-full"
              />
            </div>
            <Button 
              type="submit" 
              disabled={isLoading || !searchQuery.trim()}
              className="whitespace-nowrap"
            >
              <Search className="h-4 w-4 mr-2" />
              {isLoading ? 'Searching...' : 'Search'}
            </Button>
          </form>


          {/* API Info */}
          <div className="mt-3 p-3 bg-green-50 rounded-lg">
            <div className="flex items-center space-x-2 text-sm text-green-800">
              <Info className="h-4 w-4" />
              <span>Searching real {dataSource === 'openfoodfacts' ? 'Open Food Facts' : 'USDA'} database</span>
              <a 
                href={apiInfo.documentation} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-green-600 hover:text-green-800 underline flex items-center"
              >
                USDA API docs <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </div>
            <p className="text-xs text-green-700 mt-1">
              {dataSource === 'openfoodfacts' 
                ? 'Try: coca cola, nutella, cadbury, oreo, pepsi, ferrero rocher'
                : dataSource === 'usda'
                ? 'Try: apple, chicken, bread, milk, banana, grape, rice, water'
                : 'Try: apple, chicken, bread, milk, banana, grape, rice, water'
              }
            </p>
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-hidden flex">
          {/* Food List */}
          <div className="w-1/2 border-r overflow-y-auto">
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2 text-red-800">
                  <AlertTriangle className="h-5 w-5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Search Error</p>
                    <p className="text-sm">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {isLoading && (
              <div className="p-4 text-center">
                <div className="inline-flex items-center space-x-2 text-gray-600">
                  <Clock className="h-4 w-4 animate-spin" />
                  <span>
                    {dataSource === 'openfoodfacts' 
                      ? 'Searching Open Food Facts database...'
                      : dataSource === 'usda'
                      ? 'Searching USDA database...'
                      : 'Searching food databases...'
                    }
                  </span>
                </div>
              </div>
            )}

            {searchResults && !isLoading && (
              <div className="p-4">
                <p className="text-sm text-gray-600 mb-4">
                  Found {searchResults.totalHits} foods
                </p>
                <div className="space-y-2">
                  {searchResults.foods.map((food: any) => (
                    <div
                      key={food.fdcId}
                      onClick={() => handleSelectFood(food)}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedFood?.fdcId === food.fdcId
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <h4 className="font-medium text-gray-900 text-sm">
                        {food.description}
                      </h4>
                      {food.brandOwner && (
                        <p className="text-xs text-gray-600 mt-1">
                          {food.brandName} by {food.brandOwner}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {food.dataType}
                        </span>
                        <span className="text-xs text-gray-500">
                          FDC: {food.fdcId}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!searchResults && !isLoading && !error && (
              <div className="p-4 text-center text-gray-500">
                <Search className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p>Enter a search term to find foods</p>
                <p className="text-sm mt-1">
                  {dataSource === 'openfoodfacts' 
                    ? 'Try searching for "coca cola", "nutella", or "oreo"'
                    : dataSource === 'usda'
                    ? 'Try searching for "chicken", "apple", or "bread"'
                    : 'Try searching for "chicken", "apple", or "bread"'
                  }
                </p>
              </div>
            )}
          </div>

          {/* Food Details */}
          <div className="w-1/2 overflow-y-auto">
            {selectedFood ? (
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-3">
                  {selectedFood.description}
                </h3>
                
                {selectedFood.brandOwner && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm">
                      <span className="font-medium">Brand:</span> {selectedFood.brandName || 'N/A'}
                    </p>
                    <p className="text-sm">
                      <span className="font-medium">Manufacturer:</span> {selectedFood.brandOwner}
                    </p>
                  </div>
                )}

                <h4 className="font-medium text-gray-900 mb-2">Nutrition (per 100g)</h4>
                <div className="space-y-2 mb-4">
                  {selectedFood.foodNutrients
                    .filter((nutrient: any) => ['208', '203', '205', '204'].includes(nutrient.nutrientNumber))
                    .map((nutrient: any) => (
                      <div key={nutrient.nutrientId} className="flex justify-between text-sm">
                        <span className="text-gray-600">{nutrient.nutrientName}</span>
                        <span className="font-medium">
                          {nutrient.value.toFixed(1)} {nutrient.unitName}
                        </span>
                      </div>
                    ))}
                </div>

                {selectedFood.ingredients && (
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-900 mb-2">Ingredients</h4>
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                      {selectedFood.ingredients}
                    </p>
                  </div>
                )}

                <Button 
                  onClick={handleConfirmSelection}
                  className="w-full"
                >
                  Add This Food
                </Button>
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500">
                <p>Select a food to see details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
