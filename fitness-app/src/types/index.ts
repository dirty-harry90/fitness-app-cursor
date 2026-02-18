// User and Authentication Types
export interface User {
  id: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  gender?: string;
  height?: number; // in cm
  weight?: number; // in kg
  dateOfBirth?: Date;
  profilePicture?: string;
  fitnessGoals?: string[];
  timezone?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Food and Ingredient Types
export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  servingSize?: number;
  servingUnit?: string;
  unit?: string; // For grocery list compatibility
  category?: string; // For grocery list compatibility
  brand?: string;
  ingredients?: string;
  allergens?: string[];
  additives?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

// Enhanced food item with additional data source information
export interface EnhancedFoodItem extends FoodItem {
  source: 'usda' | 'open_food_facts' | 'manual';
  barcode?: string;
  nutritionGrade?: string;
  ecoScore?: string;
  novaGroup?: number;
}

// Recipe Types
export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}

export interface Recipe {
  id: string;
  title: string;
  description?: string;
  ingredients: Ingredient[];
  instructions: string[];
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number; // in grams
  sugar: number; // in grams
  sodium: number; // in mg
  cholesterol: number; // in mg
  saturatedFat: number; // in grams
  transFat: number; // in grams
  tags: string[];
  dietType: DietType[];
  origin: string;
  mealTime: MealTime[];
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  difficulty: 'easy' | 'medium' | 'hard';
  imageUrl?: string;
  createdBy: string; // user ID
  author: string; // author name for display
  isShared: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type DietType = 
  | 'vegetarian' 
  | 'vegan' 
  | 'keto' 
  | 'paleo' 
  | 'gluten-free' 
  | 'dairy-free' 
  | 'low-carb' 
  | 'high-protein' 
  | 'mediterranean';

export type MealTime = 
  | 'breakfast' 
  | 'lunch' 
  | 'dinner' 
  | 'snack' 
  | 'dessert' 
  | 'appetizer';

export interface NutritionFacts {
  servings: number;
  caloriesPerServing: number;
  totalFat: number;
  saturatedFat: number;
  transFat: number;
  cholesterol: number;
  sodium: number;
  totalCarbohydrate: number;
  dietaryFiber: number;
  totalSugars: number;
  protein: number;
  vitaminA?: number;
  vitaminC?: number;
  calcium?: number;
  iron?: number;
}

// Exercise Types - removed duplicate interface

export type ExerciseCategory = 
  | 'Gym& Weightlifting'
  | 'Outdoor activity';

// Minimal recipe snapshot for meal logs (saves storage space)
export interface MinimalRecipe {
  id: string;
  title: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}

// Meal and Workout Logging Types
export interface MealLog {
  id: string;
  userId: string;
  recipeId: string;
  recipe: Recipe | MinimalRecipe; // Allow minimal recipe for storage optimization
  date: Date;
  time: Date; // Time when the meal was actually consumed
  mealType: MealType;
  servings: number;
  notes?: string;
  createdAt: Date;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface WorkoutLog {
  id: string;
  userId: string;
  exerciseId: string;
  exercise: Exercise;
  date: Date;
  duration: number; // in minutes
  sets?: number;
  reps?: number;
  weight?: number;
  notes?: string;
  createdAt: Date;
}

// Calendar and Planning Types
export interface CalendarEvent {
  id: string;
  type: 'meal' | 'workout';
  title: string;
  date: Date;
  startTime?: Date;
  endTime?: Date;
  data: MealLog | WorkoutLog;
  color: string;
}

export interface PlannedMeal {
  id: string;
  userId: string;
  recipeId: string;
  recipe: Recipe;
  date: Date;
  mealType: MealType;
  servings: number;
  notes?: string;
  scheduledTime?: string; // Time in HH:mm format
  isCompleted?: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

// Enhanced meal scheduling types
export interface MealSchedule {
  id: string;
  userId: string;
  recipeId: string;
  recipe: Recipe;
  date: Date;
  mealType: MealType;
  scheduledTime: string; // Time in HH:mm format
  servings: number;
  notes?: string;
  isCompleted: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MealScheduleTemplate {
  id: string;
  userId: string;
  name: string;
  description?: string;
  meals: {
    recipeId: string;
    recipe: Recipe;
    mealType: MealType;
    scheduledTime: string;
    servings: number;
    notes?: string;
  }[];
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BulkMealSchedule {
  recipeId: string;
  recipe: Recipe;
  mealType: MealType;
  scheduledTime: string;
  servings: number;
  notes?: string;
  dates: Date[]; // Multiple dates to schedule this meal
}


export interface PlannedWorkout {
  id: string;
  userId: string;
  exerciseId: string;
  exercise: Exercise;
  date: Date;
  startTime?: Date;
  endTime?: Date;
  notes?: string;
  createdAt: Date;
}

// Grocery List Types
export interface GroceryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  isPurchased: boolean;
  recipeIds: string[]; // which recipes this item comes from
}

export interface GroceryList {
  id: string;
  userId: string;
  name: string;
  startDate: Date;
  endDate: Date;
  items: GroceryItem[];
  createdAt: Date;
  updatedAt: Date;
}

// Analytics Types
export interface DailyStats {
  date: Date;
  caloriesConsumed: number;
  caloriesBurned: number;
  protein: number;
  carbs: number;
  fat: number;
  workoutTime: number; // in minutes
  mealsLogged: number;
  workoutsLogged: number;
}

export interface WeeklyStats {
  weekStart: Date;
  weekEnd: Date;
  totalCaloriesConsumed: number;
  totalCaloriesBurned: number;
  averageProtein: number;
  averageCarbs: number;
  averageFat: number;
  totalWorkoutTime: number;
  averageMealsPerDay: number;
  averageWorkoutsPerDay: number;
}

// Sharing Types
export interface SharedContent {
  id: string;
  type: 'recipe' | 'exercise';
  contentId: string;
  sharedBy: string;
  sharedWith: string[];
  isPublic: boolean;
  createdAt: Date;
}

// UI State Types
export interface CalendarView {
  type: 'day' | 'week' | 'month';
  date: Date;
}

export interface FilterOptions {
  mealTypes?: MealType[];
  exerciseCategories?: ExerciseCategory[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  tags?: string[];
}

// Weight Tracking Types
export interface WeightLog {
  id: string;
  userId: string;
  weight: number; // in kg
  date: Date;
  notes?: string;
  createdAt: Date;
}

// Muscle Mass Tracking Types
export interface MuscleMassLog {
  id: string;
  userId: string;
  muscleMass: number; // in kg
  date: Date;
  notes?: string;
  createdAt: Date;
}

// Body Fat Tracking Types
export interface BodyFatLog {
  id: string;
  userId: string;
  bodyFatPercent: number; // in %
  date: Date;
  notes?: string;
  createdAt: Date;
}

// Journal Entry Types
export interface JournalEntry {
  id: string;
  userId: string;
  date: Date;
  workoutDescription: string;
  duration: string;
  workoutNotes: string;
  reflection: string;
  goals: string;
  weight?: number;
  progressPhotos?: string[]; // Array of photo URLs or base64 strings
  createdAt: Date;
  updatedAt: Date;
}

// Form Types
export interface RecipeFormData {
  title: string;
  description: string;
  ingredients: Omit<Ingredient, 'id'>[];
  instructions: string[];
  prepTime: number;
  cookTime: number;
  servings: number;
  tags: string[];
  imageUrl?: string;
}

export interface ExerciseFormData {
  title: string;
  description: string;
  instructions: string[];
  category: ExerciseCategory;
  muscleGroups: string[];
  equipment: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: number;
  estimatedCaloriesBurned: number;
  imageUrl?: string;
  videoUrl?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Workout Types
export interface ExerciseSet {
  id: string;
  setNumber: number;
  weight?: number; // in pounds or kg
  reps?: number;
  duration?: number; // in minutes for cardio
  speed?: number; // in mph or km/h for cardio
  distance?: number; // in miles or km for cardio
  restTime?: number; // in seconds between sets
  notes?: string;
}

export interface Exercise {
  id: string;
  name: string;
  bodyPart: string;
  category: ExerciseCategory;
  genre: string; // Added genre field for filtering
  type: 'weight-based' | 'repetitive' | 'motion-based-cardio' | 'duration-based-cardio';
  description?: string;
  instructions?: string[];
  equipment?: string[];
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration?: number;
  estimatedCaloriesBurned?: number;
  imageUrl?: string;
  createdBy?: string;
  isShared?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  sets?: ExerciseSet[];
  notes?: string;
}

export interface WorkoutRoutine {
  id: string;
  name: string;
  description?: string;
  exercises: Exercise[];
  estimatedDuration: number; // in minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: string; // e.g., 'upper body', 'legs', 'full body', 'cardio'
  tags: string[];
  createdBy: string; // user ID
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkoutSession {
  id: string;
  userId: string;
  routineId?: string; // if logged from a routine
  routineName?: string; // cached routine name
  date: Date;
  startTime: Date;
  endTime?: Date;
  exercises: Exercise[];
  totalDuration?: number; // in minutes
  notes?: string;
  createdAt: Date;
}
