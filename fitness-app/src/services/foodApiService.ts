import { Ingredient, FoodItem } from '@/types';

// USDA API Configuration
const USDA_API_KEY = 'YOUR_USDA_API_KEY'; // You'll need to get this from USDA
const USDA_BASE_URL = 'https://api.nal.usda.gov/fdc/v1';

// Open Food Facts API Configuration
const OFF_BASE_URL = 'https://world.openfoodfacts.org/api/v0';

// Food data source types
export enum FoodDataSource {
  USDA = 'usda',
  OPEN_FOOD_FACTS = 'open_food_facts',
  MANUAL = 'manual'
}

// Enhanced Food Item interface with source information
export interface EnhancedFoodItem extends FoodItem {
  source: FoodDataSource;
  barcode?: string;
  brand?: string;
  ingredients?: string;
  additives?: string[];
  allergens?: string[];
  nutritionGrade?: string;
  ecoScore?: string;
  novaGroup?: number;
}

// Search parameters
export interface FoodSearchParams {
  query: string;
  limit?: number;
  offset?: number;
  dataSource?: FoodDataSource;
  category?: string;
}

// Search results
export interface FoodSearchResults {
  items: EnhancedFoodItem[];
  total: number;
  offset: number;
  limit: number;
  sources: FoodDataSource[];
}

/**
 * Unified Food API Service
 * Combines USDA and Open Food Facts APIs for comprehensive food data
 */
export class FoodApiService {
  
  /**
   * Search for food items across multiple sources
   */
  static async searchFood(params: FoodSearchParams): Promise<FoodSearchResults> {
    const { query, limit = 20, offset = 0, dataSource, category } = params;
    
    const results: EnhancedFoodItem[] = [];
    const sources: FoodDataSource[] = [];
    
    try {
      // Search USDA database if no specific source or USDA is requested
      if (!dataSource || dataSource === FoodDataSource.USDA) {
        try {
          const usdaResults = await this.searchUSDA(query, limit, offset);
          results.push(...usdaResults);
          sources.push(FoodDataSource.USDA);
        } catch (error) {
          console.warn('USDA search failed:', error);
        }
      }
      
      // Search Open Food Facts if no specific source or OFF is requested
      if (!dataSource || dataSource === FoodDataSource.OPEN_FOOD_FACTS) {
        try {
          const offResults = await this.searchOpenFoodFacts(query, limit, offset, category);
          results.push(...offResults);
          sources.push(FoodDataSource.OPEN_FOOD_FACTS);
        } catch (error) {
          console.warn('Open Food Facts search failed:', error);
        }
      }
      
      // Remove duplicates and sort by relevance
      const uniqueResults = this.removeDuplicates(results);
      const sortedResults = this.sortByRelevance(uniqueResults, query);
      
      return {
        items: sortedResults.slice(offset, offset + limit),
        total: sortedResults.length,
        offset,
        limit,
        sources
      };
      
    } catch (error) {
      console.error('Food search error:', error);
      throw new Error('Failed to search food items');
    }
  }
  
  /**
   * Get food item by barcode using Open Food Facts
   */
  static async getFoodByBarcode(barcode: string): Promise<EnhancedFoodItem | null> {
    try {
      const response = await fetch(`${OFF_BASE_URL}/product/${barcode}.json`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.status === 0 || !data.product) {
        return null;
      }
      
      return this.transformOpenFoodFactsProduct(data.product);
      
    } catch (error) {
      console.error('Barcode lookup error:', error);
      return null;
    }
  }
  
  /**
   * Get food categories from Open Food Facts
   */
  static async getFoodCategories(): Promise<string[]> {
    try {
      const response = await fetch(`${OFF_BASE_URL}/categories.json`);
      const data = await response.json();
      
      if (data.tags) {
        return data.tags.map((tag: any) => tag.name).slice(0, 50); // Top 50 categories
      }
      
      return [];
    } catch (error) {
      console.error('Categories fetch error:', error);
      return [];
    }
  }
  
  /**
   * Search USDA database
   */
  private static async searchUSDA(query: string, limit: number, offset: number): Promise<EnhancedFoodItem[]> {
    try {
      const response = await fetch(
        `${USDA_BASE_URL}/foods/search?query=${encodeURIComponent(query)}&pageSize=${limit}&pageNumber=${Math.floor(offset / limit) + 1}&api_key=${USDA_API_KEY}`
      );
      
      if (!response.ok) {
        throw new Error(`USDA API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      return data.foods?.map((food: any) => this.transformUSDAFood(food)) || [];
      
    } catch (error) {
      console.error('USDA search error:', error);
      return [];
    }
  }
  
  /**
   * Search Open Food Facts database
   */
  private static async searchOpenFoodFacts(query: string, limit: number, offset: number, category?: string): Promise<EnhancedFoodItem[]> {
    try {
      let url = `${OFF_BASE_URL}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=${limit}&page=${Math.floor(offset / limit) + 1}`;
      
      if (category) {
        url += `&tagtype_0=categories&tag_contains_0=contains&tag_0=${encodeURIComponent(category)}`;
      }
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Open Food Facts API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      return data.products?.map((product: any) => this.transformOpenFoodFactsProduct(product)) || [];
      
    } catch (error) {
      console.error('Open Food Facts search error:', error);
      return [];
    }
  }
  
  /**
   * Transform USDA food data to our format
   */
  private static transformUSDAFood(usdaFood: any): EnhancedFoodItem {
    const nutrients = usdaFood.foodNutrients || [];
    
    // Extract common nutrients - handle both nutrient structures
    const getNutrient = (nutrientNumber: string) => {
      const nutrient = nutrients.find((n: any) => 
        n.nutrientNumber === nutrientNumber || 
        n.nutrient?.id?.toString() === nutrientNumber ||
        n.nutrient?.number === nutrientNumber
      );
      return nutrient?.value || nutrient?.amount || 0;
    };
    
    const name = usdaFood.description;
    const isWater = name.toLowerCase().includes('water') && 
                   !name.toLowerCase().includes('coconut water') && 
                   !name.toLowerCase().includes('tonic water') &&
                   !name.toLowerCase().includes('soda water');
    
    return {
      id: `usda-${usdaFood.fdcId}`,
      name: name,
      source: FoodDataSource.USDA,
      calories: isWater ? 0 : getNutrient('208'), // Energy - force 0 for water
      protein: isWater ? 0 : getNutrient('203'), // Protein - force 0 for water
      carbs: isWater ? 0 : getNutrient('205'), // Carbohydrate, by difference - force 0 for water
      fat: isWater ? 0 : getNutrient('204'), // Total lipid (fat) - force 0 for water
      fiber: isWater ? 0 : getNutrient('1079'), // Fiber, total dietary - force 0 for water
      sugar: isWater ? 0 : getNutrient('2000'), // Sugars, total including NLEA - force 0 for water
      sodium: isWater ? 0 : getNutrient('1093'), // Sodium, Na - force 0 for water
      servingSize: 100, // USDA data is per 100g
      servingUnit: 'g',
      brand: usdaFood.brandOwner || undefined,
      ingredients: usdaFood.ingredients || undefined,
      allergens: usdaFood.allergens || [],
      additives: usdaFood.foodAdditives || [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }
  
  /**
   * Transform Open Food Facts product data to our format
   */
  private static transformOpenFoodFactsProduct(product: any): EnhancedFoodItem {
    const nutrition = product.nutriments || {};
    const name = product.product_name || product.product_name_en || 'Unknown Product';
    
    const isWater = name.toLowerCase().includes('water') && 
                   !name.toLowerCase().includes('coconut water') && 
                   !name.toLowerCase().includes('tonic water') &&
                   !name.toLowerCase().includes('soda water');
    
    return {
      id: `off-${product.code || Date.now()}`,
      name: name,
      source: FoodDataSource.OPEN_FOOD_FACTS,
      barcode: product.code,
      brand: product.brands || product.brand,
      calories: isWater ? 0 : (nutrition.energy_kcal_100g || nutrition['energy-kcal_100g'] || 0),
      protein: isWater ? 0 : (nutrition.proteins_100g || nutrition.proteins_100g || 0),
      carbs: isWater ? 0 : (nutrition.carbohydrates_100g || nutrition.carbohydrates_100g || 0),
      fat: isWater ? 0 : (nutrition.fat_100g || nutrition.fat_100g || 0),
      fiber: isWater ? 0 : (nutrition.fiber_100g || nutrition.fiber_100g || 0),
      sugar: isWater ? 0 : (nutrition.sugars_100g || nutrition.sugars_100g || 0),
      sodium: isWater ? 0 : (nutrition.sodium_100g || nutrition.sodium_100g || 0),
      servingSize: 100, // Open Food Facts data is per 100g
      servingUnit: 'g',
      ingredients: product.ingredients_text || product.ingredients_text_en,
      allergens: product.allergens_tags?.map((tag: string) => tag.replace('en:', '')) || [],
      additives: product.additives_tags?.map((tag: string) => tag.replace('en:', '')) || [],
      nutritionGrade: product.nutrition_grades,
      ecoScore: product.ecoscore_grade,
      novaGroup: product.nova_group,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }
  
  /**
   * Remove duplicate food items based on name similarity
   */
  private static removeDuplicates(items: EnhancedFoodItem[]): EnhancedFoodItem[] {
    const unique = new Map<string, EnhancedFoodItem>();
    
    for (const item of items) {
      const key = item.name.toLowerCase().trim();
      if (!unique.has(key)) {
        unique.set(key, item);
      } else {
        // Keep the one with more complete data
        const existing = unique.get(key)!;
        if (this.getDataCompleteness(item) > this.getDataCompleteness(existing)) {
          unique.set(key, item);
        }
      }
    }
    
    return Array.from(unique.values());
  }
  
  /**
   * Sort items by relevance to search query
   */
  private static sortByRelevance(items: EnhancedFoodItem[], query: string): EnhancedFoodItem[] {
    const queryLower = query.toLowerCase();
    
    return items.sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      
      // Exact match gets highest priority
      if (aName === queryLower) return -1;
      if (bName === queryLower) return 1;
      
      // Starts with query gets second priority
      if (aName.startsWith(queryLower)) return -1;
      if (bName.startsWith(queryLower)) return 1;
      
      // Contains query gets third priority
      if (aName.includes(queryLower)) return -1;
      if (bName.includes(queryLower)) return 1;
      
      // Otherwise sort by data completeness
      return this.getDataCompleteness(b) - this.getDataCompleteness(a);
    });
  }
  
  /**
   * Calculate data completeness score
   */
  private static getDataCompleteness(item: EnhancedFoodItem): number {
    let score = 0;
    
    if (item.calories > 0) score += 1;
    if (item.protein > 0) score += 1;
    if (item.carbs > 0) score += 1;
    if (item.fat > 0) score += 1;
    if (item.fiber && item.fiber > 0) score += 1;
    if (item.sugar && item.sugar > 0) score += 1;
    if (item.sodium && item.sodium > 0) score += 1;
    if (item.brand) score += 1;
    if (item.ingredients) score += 1;
    if (item.barcode) score += 1;
    
    return score;
  }
}

export default FoodApiService;
