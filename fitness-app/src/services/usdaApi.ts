// USDA FoodData Central API Integration
// Based on: https://fdc.nal.usda.gov/api-guide.html

const USDA_API_BASE_URL = 'https://api.nal.usda.gov/fdc/v1';
const DEMO_API_KEY = 'DEMO_KEY'; // For initial testing - users should get their own key

// USDA API key from https://fdc.nal.usda.gov/api-guide.html
const YOUR_API_KEY = 'SBdheUFnPChs3reV1E078o4KcLd4feUW5mhJdYri';

// Get API key from environment or use demo key
function getApiKey(): string {
  // Replace 'DEMO_KEY' with your actual API key to fix the 500 error
  return YOUR_API_KEY === 'DEMO_KEY' ? DEMO_API_KEY : YOUR_API_KEY;
}

export interface USDAFood {
  fdcId: number;
  description: string;
  dataType: string;
  brandOwner?: string;
  brandName?: string;
  ingredients?: string;
  foodNutrients: USDANutrient[];
}

export interface USDANutrient {
  nutrientId: number;
  nutrientName: string;
  nutrientNumber: string;
  unitName: string;
  value: number;
}

export interface USDASearchResult {
  foods: USDAFood[];
  totalHits: number;
  currentPage: number;
  totalPages: number;
}

export interface USDASearchParams {
  query: string;
  dataType?: string[];
  pageSize?: number;
  pageNumber?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Search for foods using the USDA API
export async function searchUSDAFoods(params: USDASearchParams): Promise<USDASearchResult> {
  const {
    query,
    dataType = ['Foundation', 'SR Legacy', 'Branded'],
    pageSize = 25,
    pageNumber = 1,
    sortBy = 'description',
    sortOrder = 'asc'
  } = params;

  console.log('Searching for:', query);
  
  try {
    // Try real API call first with simplified parameters
    const searchParams = new URLSearchParams({
      query: query,
      pageSize: pageSize.toString(),
      api_key: getApiKey()
    });

    // Only add dataType if specified and not empty
    if (dataType && dataType.length > 0) {
      dataType.forEach(type => {
        searchParams.append('dataType', type);
      });
    }

    const apiUrl = `${USDA_API_BASE_URL}/foods/search?${searchParams}`;
    console.log('USDA API URL:', apiUrl);

    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        mode: 'cors'
      });

      if (response.ok) {
        const data = await response.json();
        console.log('USDA API response:', data);
        return data;
      } else {
        console.warn('USDA API error:', response.status, response.statusText);
        
        // Provide specific error messages for different status codes
        if (response.status === 500) {
          throw new Error('USDA API server error (500). This is often caused by using the demo API key which has limited functionality. Please get a free API key from https://fdc.nal.usda.gov/api-guide.html');
        } else if (response.status === 429) {
          throw new Error('USDA API rate limit exceeded. Please wait a moment and try again.');
        } else if (response.status === 403) {
          throw new Error('USDA API access denied. The demo API key may not have sufficient permissions. Please get a free API key from https://fdc.nal.usda.gov/api-guide.html');
        } else if (response.status === 400) {
          throw new Error('Bad request to USDA API. This may be due to invalid parameters or API key issues.');
        } else {
          throw new Error(`USDA API error: ${response.status} ${response.statusText}`);
        }
      }
    } catch (apiError) {
      console.warn('USDA API failed:', apiError);
      
      // If we get a network error or other fetch error, provide a helpful message
      if (apiError instanceof TypeError && apiError.message.includes('fetch')) {
        throw new Error('Network error connecting to USDA API. Please check your internet connection.');
      }
      
      throw new Error(`Failed to search USDA database: ${apiError}`);
    }
  } catch (error) {
    console.error('Error searching foods:', error);
    throw error;
  }
}

// Convert USDA food to our recipe format
export function convertUSDAToRecipe(usdaFood: USDAFood): any {
  const nutrients = usdaFood.foodNutrients.reduce((acc, nutrient) => {
    acc[nutrient.nutrientId] = nutrient.value;
    return acc;
  }, {} as Record<number, number>);

  // Debug logging to see what nutrients we're getting
  console.log('USDA Food nutrients for', usdaFood.description, ':', usdaFood.foodNutrients);
  console.log('Processed nutrients:', nutrients);

  // Try multiple possible energy nutrient IDs
  let calories = 0;
  if (nutrients[1008]) {
    calories = nutrients[1008]; // Energy (kcal)
  } else if (nutrients[1062]) {
    calories = nutrients[1062]; // Energy (kJ) - convert to kcal
  } else {
    // If no direct energy value, calculate from macros
    const protein = nutrients[1003] || 0;
    const carbs = nutrients[1005] || 0;
    const fat = nutrients[1004] || 0;
    calories = (protein * 4) + (carbs * 4) + (fat * 9);
    console.log('Calculated calories from macros:', calories, 'from protein:', protein, 'carbs:', carbs, 'fat:', fat);
  }

  return {
    id: `usda-${usdaFood.fdcId}`,
    title: usdaFood.description,
    description: `${usdaFood.dataType} food from USDA database`,
    calories: calories,
    protein: nutrients[1003] || 0, // Protein
    carbs: nutrients[1005] || 0, // Carbohydrate, by difference
    fat: nutrients[1004] || 0, // Total lipid (fat)
    fiber: nutrients[1079] || 0, // Fiber, total dietary
    sugar: nutrients[2000] || 0, // Sugars, total including NLEA
    sodium: nutrients[1093] || 0, // Sodium, Na
    servingSize: 100, // USDA data is per 100g
    servingUnit: 'g',
    brand: usdaFood.brandOwner || usdaFood.brandName,
    ingredients: usdaFood.ingredients,
    dataSource: 'usda',
    fdcId: usdaFood.fdcId
  };
}

export interface USDAServing {
  id: number;
  description: string;
  gramWeight: number;
  sequenceNumber: number;
}

export interface USDAFoodDetail {
  fdcId: number;
  description: string;
  dataType: string;
  brandOwner?: string;
  brandName?: string;
  ingredients?: string;
  foodNutrients: USDANutrient[];
  foodPortions?: USDAServing[];
}

// Get detailed food information including serving sizes
export async function getUSDAFoodDetails(fdcId: number): Promise<USDAFoodDetail> {
  try {
    const apiUrl = `${USDA_API_BASE_URL}/food/${fdcId}?api_key=${getApiKey()}`;
    console.log('Fetching USDA food details for FDC ID:', fdcId);
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      mode: 'cors'
    });

    if (response.ok) {
      const data = await response.json();
      console.log('USDA API food details response:', data);
      return data;
    } else {
      console.warn('USDA API error:', response.status, response.statusText);
      throw new Error(`Failed to get food details: ${response.status}`);
    }
  } catch (error) {
    console.error('Error fetching food details:', error);
    throw error;
  }
}

// Get API key information
export function getAPIKeyInfo() {
  return {
    key: getApiKey(),
    isDemo: getApiKey() === 'DEMO_KEY',
    message: getApiKey() === 'DEMO_KEY' 
      ? 'Using demo API key with limited functionality. The 500 error is likely due to demo key restrictions. Get your own free API key at https://fdc.nal.usda.gov/api-guide.html to fix this issue.'
      : 'Using USDA API key - should work properly now!'
  };
}