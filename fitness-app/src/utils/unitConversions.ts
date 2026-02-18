// Unit conversion utilities for recipe nutrition calculations
// All conversions are to grams since USDA nutrition data is per 100g

interface UnitConversion {
  [key: string]: {
    [food: string]: number; // grams per unit
  } | number; // grams per unit for all foods
}

// Unit conversions to grams
// For liquid ingredients, 1 cup = 240ml, but weight varies by density
// For dry ingredients, weight varies significantly by ingredient
export const UNIT_CONVERSIONS: UnitConversion = {
  // Volume measurements
  'cup': {
    // Liquids (approximate)
    'milk': 244,           // 1 cup milk ≈ 244g
    'water': 240,          // 1 cup water = 240g
    'oil': 224,            // 1 cup oil ≈ 224g
    
    // Dry goods (varies significantly)
    'oats': 241,           // 1 cup dry oats ≈ 241g (USDA: 937.5 cal ÷ 389 cal/100g = 241g)
    'oatmeal': 241,        // Same as oats
    'rolled oats': 241,    // Same as oats
    'rice': 185,           // 1 cup cooked rice ≈ 185g
    'flour': 120,          // 1 cup all-purpose flour ≈ 120g
    
    // Nuts and nut butters
    'peanut': 258,         // 1 cup peanut butter ≈ 258g
    
    // Fruits (pieces or chopped)
    'apple': 125,          // 1 cup chopped apple ≈ 125g
    'banana': 150,         // 1 cup sliced banana ≈ 150g
    'grape': 151,          // 1 cup grapes ≈ 151g
    
    // Default for unknown foods (assume similar to water)
    'default': 240
  },
  
  'tbsp': {
    'peanut': 16,          // 1 tbsp peanut butter ≈ 16g
    'oil': 14,             // 1 tbsp oil ≈ 14g
    'milk': 15,            // 1 tbsp milk ≈ 15g
    'default': 15
  },
  
  'tsp': {
    'oil': 4.7,           // 1 tsp oil ≈ 4.7g
    'default': 5
  },
  
  // Weight measurements (direct conversion)
  'g': 1,                 // 1g = 1g
  'kg': 1000,             // 1kg = 1000g
  'oz': 28.35,            // 1oz ≈ 28.35g
  'lb': 453.59,           // 1lb ≈ 453.59g
  
  // Piece measurements (approximate)
  'piece': {
    'apple': 182,          // 1 medium apple ≈ 182g
    'banana': 118,         // 1 medium banana ≈ 118g
    'egg': 50,             // 1 large egg ≈ 50g
    'default': 100
  },
  
  'slice': {
    'bread': 28,           // 1 slice bread ≈ 28g
    'cheese': 28,          // 1 slice cheese ≈ 28g
    'default': 30
  },
  
  'clove': {
    'garlic': 3,           // 1 clove garlic ≈ 3g
    'default': 3
  },
  
  // Default fallback
  'default': 100
};

/**
 * Convert a quantity and unit to grams for nutrition calculation
 * @param quantity - The amount (e.g., 2)
 * @param unit - The unit (e.g., 'cup', 'tbsp', 'g')
 * @param foodKey - The food identifier for specific conversions (e.g., 'peanut', 'milk')
 * @returns The equivalent weight in grams
 */
export function convertToGrams(quantity: number, unit: string, foodKey: string): number {
  const unitLower = unit.toLowerCase();
  const foodLower = foodKey.toLowerCase();
  
  // Get conversion factor
  const conversionData = UNIT_CONVERSIONS[unitLower];
  
  if (!conversionData) {
    // Unknown unit, use default
    console.warn(`Unknown unit: ${unit}. Using default conversion.`);
    return quantity * (UNIT_CONVERSIONS.default as number);
  }
  
  if (typeof conversionData === 'number') {
    // Simple numeric conversion (like 'g', 'oz')
    return quantity * conversionData;
  }
  
  // Object with food-specific conversions
  // Try exact match first, then partial matches
  let foodConversion = conversionData[foodLower];
  
  if (!foodConversion && typeof conversionData === 'object') {
    // Try partial matches for common foods
    const foodKeys = Object.keys(conversionData);
    const matchingKey = foodKeys.find(key => 
      foodLower.includes(key) || key.includes(foodLower)
    );
    if (matchingKey) {
      foodConversion = conversionData[matchingKey];
    }
  }
  
  // Fallback to default
  if (!foodConversion) {
    foodConversion = conversionData.default;
  }
  
  if (typeof foodConversion === 'number') {
    return quantity * foodConversion;
  }
  
  // Fallback
  console.warn(`No conversion found for ${unit} of ${foodKey}. Using default.`);
  return quantity * (UNIT_CONVERSIONS.default as number);
}

/**
 * Calculate nutrition values based on USDA per-100g data and actual ingredient weight
 * @param usdaNutrition - Nutrition values per 100g from USDA
 * @param quantity - The amount of the ingredient
 * @param unit - The unit of measurement
 * @param foodKey - The food identifier
 * @returns Adjusted nutrition values for the actual amount
 */
export function calculateActualNutrition(
  usdaNutrition: { calories: number; protein: number; carbs: number; fat: number; fiber?: number; sugar?: number },
  quantity: number,
  unit: string,
  foodKey: string
) {
  const gramsUsed = convertToGrams(quantity, unit, foodKey);
  const per100gMultiplier = gramsUsed / 100;
  
  return {
    calories: usdaNutrition.calories * per100gMultiplier,
    protein: usdaNutrition.protein * per100gMultiplier,
    carbs: usdaNutrition.carbs * per100gMultiplier,
    fat: usdaNutrition.fat * per100gMultiplier,
    fiber: (usdaNutrition.fiber || 0) * per100gMultiplier,
    sugar: (usdaNutrition.sugar || 0) * per100gMultiplier,
    gramsUsed: gramsUsed
  };
}

/**
 * Get a food key from a food description for unit conversion lookups
 * @param description - The food description (e.g., "Peanut butter, smooth style, without salt")
 * @returns A simple key for unit conversion lookup (e.g., "peanut")
 */
export function getFoodKeyFromDescription(description: string): string {
  const desc = description.toLowerCase();
  
  // Map common patterns to food keys
  if (desc.includes('peanut butter') || desc.includes('peanut')) return 'peanut';
  if (desc.includes('milk')) return 'milk';
  if (desc.includes('oats') || desc.includes('oatmeal')) return 'oats';
  if (desc.includes('apple')) return 'apple';
  if (desc.includes('banana')) return 'banana';
  if (desc.includes('grape')) return 'grape';
  if (desc.includes('rice')) return 'rice';
  if (desc.includes('chicken')) return 'chicken';
  if (desc.includes('bread')) return 'bread';
  if (desc.includes('oil')) return 'oil';
  if (desc.includes('garlic')) return 'garlic';
  if (desc.includes('egg')) return 'egg';
  if (desc.includes('cheese')) return 'cheese';
  if (desc.includes('flour')) return 'flour';
  
  // Default fallback
  return 'default';
}
