import { useState, useEffect, useCallback } from 'react';
import { FoodApiService, EnhancedFoodItem, FoodDataSource, FoodSearchParams } from '@/services/foodApiService';
import { FoodItem } from '@/types';

export interface UseFoodDataReturn {
  searchFood: (params: FoodSearchParams) => Promise<EnhancedFoodItem[]>;
  getFoodByBarcode: (barcode: string) => Promise<EnhancedFoodItem | null>;
  getCategories: () => Promise<string[]>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

export function useFoodData(): UseFoodDataReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const searchFood = useCallback(async (params: FoodSearchParams): Promise<EnhancedFoodItem[]> => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await FoodApiService.searchFood(params);
      return results.items;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search food items';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getFoodByBarcode = useCallback(async (barcode: string): Promise<EnhancedFoodItem | null> => {
    setIsLoading(true);
    setError(null);

    try {
      return await FoodApiService.getFoodByBarcode(barcode);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch food by barcode';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getCategories = useCallback(async (): Promise<string[]> => {
    setIsLoading(true);
    setError(null);

    try {
      return await FoodApiService.getFoodCategories();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch categories';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    searchFood,
    getFoodByBarcode,
    getCategories,
    isLoading,
    error,
    clearError
  };
}

// Hook for converting EnhancedFoodItem to FoodItem
export function useFoodConversion() {
  const convertToFoodItem = useCallback((enhancedFood: EnhancedFoodItem): FoodItem => {
    return {
      id: enhancedFood.id,
      name: enhancedFood.name,
      calories: enhancedFood.calories,
      protein: enhancedFood.protein,
      carbs: enhancedFood.carbs,
      fat: enhancedFood.fat,
      fiber: enhancedFood.fiber,
      sugar: enhancedFood.sugar,
      sodium: enhancedFood.sodium,
      servingSize: enhancedFood.servingSize,
      servingUnit: enhancedFood.servingUnit,
      brand: enhancedFood.brand,
      ingredients: enhancedFood.ingredients,
      allergens: enhancedFood.allergens,
      additives: enhancedFood.additives,
      createdAt: enhancedFood.createdAt,
      updatedAt: enhancedFood.updatedAt
    };
  }, []);

  return { convertToFoodItem };
}

export default useFoodData;
