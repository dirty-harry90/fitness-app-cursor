import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  User, 
  Recipe, 
  Exercise, 
  MealLog, 
  MinimalRecipe,
  WorkoutLog, 
  WeightLog,
  MuscleMassLog,
  BodyFatLog,
  CalendarEvent, 
  PlannedMeal, 
  PlannedWorkout,
  GroceryList,
  DailyStats,
  CalendarView,
  FilterOptions,
  JournalEntry,
  MealSchedule,
  MealScheduleTemplate,
  BulkMealSchedule,
  WorkoutRoutine,
  WorkoutSession,
  ExerciseSet
} from './index';

// Calorie Log interface
export interface CalorieLog {
  id: string;
  userId: string;
  calories: number;
  date: Date;
  createdAt: Date;
  notes?: string;
}

// Macro Log interface
export interface MacroLog {
  id: string;
  userId: string;
  carbs: number;
  protein: number;
  fats: number;
  date: Date;
  createdAt: Date;
  notes?: string;
}

// User Store
interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  updateUser: (updates: Partial<User>) => void;
  login: (user: User) => void;
  logout: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      updateUser: (updates) => {
        const currentUser = get().user;
        if (currentUser) {
          const updatedUser = { ...currentUser, ...updates, updatedAt: new Date() };
          set({ user: updatedUser });
        }
      },
      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: 'user-storage',
    }
  )
);

// Recipe Store
interface RecipeState {
  recipes: Recipe[];
  selectedRecipe: Recipe | null;
  setRecipes: (recipes: Recipe[]) => void;
  addRecipe: (recipe: Recipe) => void;
  updateRecipe: (id: string, recipe: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;
  setSelectedRecipe: (recipe: Recipe | null) => void;
  getRecipeById: (id: string) => Recipe | undefined;
  restoreDefaultRecipes: () => void;
  forceRestoreRecipes: () => void;
}

// Define mock recipes for default initialization
const defaultRecipes: Recipe[] = [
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
    mealType: 'lunch',
    createdBy: 'chef1',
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
    mealType: 'dinner',
    createdBy: 'chef2',
    author: 'Chef Alex',
    isShared: true,
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16')
  },
  {
    id: '3',
    title: 'Protein-Packed Oatmeal Bowl',
    description: 'A hearty and nutritious oatmeal bowl with protein powder, banana, and peanut butter for sustained energy.',
    ingredients: [
      { id: '23', name: 'Rolled Oats', quantity: 1, unit: 'cup', calories: 389, protein: 16, carbs: 66, fat: 8 },
      { id: '24', name: 'Milk (2%)', quantity: 1, unit: 'cup', calories: 122, protein: 8, carbs: 12, fat: 5 },
      { id: '25', name: 'PB2 Powder', quantity: 2, unit: 'tbsp', calories: 45, protein: 6, carbs: 3, fat: 1 },
      { id: '26', name: 'Banana (medium)', quantity: 1, unit: 'medium', calories: 89, protein: 1, carbs: 23, fat: 0 },
      { id: '27', name: 'Honey', quantity: 1, unit: 'tbsp', calories: 64, protein: 0, carbs: 17, fat: 0 },
      { id: '28', name: 'Chia Seeds', quantity: 1, unit: 'tbsp', calories: 60, protein: 3, carbs: 5, fat: 4 }
    ],
    instructions: [
      'Cook oats with milk according to package instructions.',
      'Stir in PB2 powder until well combined.',
      'Slice banana and add to oatmeal.',
      'Drizzle with honey and sprinkle chia seeds.',
      'Mix well and serve warm.'
    ],
    prepTime: 5,
    cookTime: 10,
    servings: 1,
    calories: 769,
    protein: 34,
    carbs: 126,
    fat: 18,
    fiber: 12,
    sugar: 45,
    sodium: 200,
    cholesterol: 20,
    saturatedFat: 6,
    transFat: 0,
    tags: ['healthy', 'breakfast', 'protein-rich', 'high-fiber'],
    dietType: ['high-protein', 'vegetarian'],
    origin: 'Modern',
    mealTime: ['breakfast'],
    difficulty: 'easy',
    imageUrl: '/api/placeholder/400/300',
    mealType: 'breakfast',
    createdBy: 'user1',
    author: 'You',
    isShared: false,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20')
  },
  {
    id: '4',
    title: 'Miso Soup with Tofu',
    description: 'Traditional Japanese miso soup with silken tofu, wakame seaweed, and scallions.',
    ingredients: [
      { id: '29', name: 'Miso Paste', quantity: 2, unit: 'tbsp', calories: 70, protein: 4, carbs: 8, fat: 2 },
      { id: '30', name: 'Silken Tofu', quantity: 100, unit: 'grams', calories: 55, protein: 6, carbs: 1, fat: 3 },
      { id: '31', name: 'Wakame Seaweed', quantity: 5, unit: 'grams', calories: 8, protein: 1, carbs: 1, fat: 0 },
      { id: '32', name: 'Scallions', quantity: 2, unit: 'stalks', calories: 10, protein: 1, carbs: 2, fat: 0 },
      { id: '33', name: 'Dashi Stock', quantity: 2, unit: 'cups', calories: 20, protein: 2, carbs: 0, fat: 0 }
    ],
    instructions: [
      'Heat dashi stock in a pot over medium heat.',
      'Add wakame seaweed and let it rehydrate for 2 minutes.',
      'Cut tofu into small cubes and add to the soup.',
      'Reduce heat and dissolve miso paste in a small amount of hot stock.',
      'Add miso mixture back to the soup and stir gently.',
      'Garnish with sliced scallions and serve immediately.'
    ],
    prepTime: 10,
    cookTime: 15,
    servings: 2,
    calories: 163,
    protein: 14,
    carbs: 12,
    fat: 5,
    fiber: 3,
    sugar: 4,
    sodium: 1200,
    cholesterol: 0,
    saturatedFat: 1,
    transFat: 0,
    tags: ['healthy', 'soup', 'japanese', 'vegetarian', 'low-calorie'],
    dietType: ['vegetarian', 'vegan', 'gluten-free'],
    origin: 'Japanese',
    mealTime: ['lunch', 'dinner'],
    difficulty: 'easy',
    imageUrl: '/api/placeholder/400/300',
    mealType: 'lunch',
    createdBy: 'user1',
    author: 'You',
    isShared: false,
    createdAt: new Date('2024-01-19'),
    updatedAt: new Date('2024-01-19')
  },
  {
    id: '5',
    title: 'Healthy Green Smoothie Bowl',
    description: 'Nutritious breakfast bowl packed with spinach, fruits, and superfoods.',
    ingredients: [
      { id: '34', name: 'Frozen Banana', quantity: 1, unit: 'large', calories: 105, protein: 1, carbs: 27, fat: 0 },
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
    mealType: 'breakfast',
    createdBy: 'chef5',
    author: 'Chef Emma',
    isShared: true,
    createdAt: new Date('2024-01-19'),
    updatedAt: new Date('2024-01-19')
  },
  {
    id: '4',
    title: 'Classic Overnight Oats',
    description: 'Creamy overnight oats with your choice of toppings - perfect make-ahead breakfast.',
    ingredients: [
      { id: '29', name: 'Rolled Oats', quantity: 0.5, unit: 'cup', calories: 150, protein: 5, carbs: 27, fat: 3 },
      { id: '30', name: 'Milk', quantity: 0.5, unit: 'cup', calories: 75, protein: 4, carbs: 6, fat: 4 },
      { id: '31', name: 'Greek Yogurt', quantity: 2, unit: 'tbsp', calories: 35, protein: 6, carbs: 2, fat: 0 },
      { id: '32', name: 'Honey', quantity: 1, unit: 'tbsp', calories: 64, protein: 0, carbs: 17, fat: 0 },
      { id: '33', name: 'Vanilla Extract', quantity: 0.5, unit: 'tsp', calories: 6, protein: 0, carbs: 1, fat: 0 },
      { id: '34', name: 'Berries', quantity: 0.25, unit: 'cup', calories: 20, protein: 0, carbs: 5, fat: 0 },
    ],
    instructions: [
      'In a jar or container, combine oats, milk, yogurt, honey, and vanilla.',
      'Stir well to combine all ingredients.',
      'Cover and refrigerate overnight (at least 4 hours).',
      'In the morning, stir and add more milk if needed.',
      'Top with fresh berries and any other desired toppings.',
      'Enjoy cold or heat for 30 seconds in microwave if preferred.'
    ],
    prepTime: 5,
    cookTime: 0,
    servings: 1,
    calories: 350,
    protein: 15,
    carbs: 58,
    fat: 7,
    fiber: 8,
    sugar: 25,
    sodium: 85,
    cholesterol: 15,
    saturatedFat: 3,
    transFat: 0,
    tags: ['breakfast', 'oats', 'make-ahead', 'healthy'],
    dietType: ['vegetarian'],
    origin: 'Modern',
    mealTime: ['breakfast'],
    difficulty: 'easy',
    imageUrl: '/api/placeholder/400/300',
    mealType: 'breakfast',
    createdBy: 'chef4',
    author: 'Chef David',
    isShared: true,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20')
  },
  {
    id: '5',
    title: 'Protein-Packed Oatmeal Bowl',
    description: 'Hearty oatmeal loaded with protein powder, nuts, and fruits for a complete breakfast.',
    ingredients: [
      { id: '35', name: 'Steel Cut Oats', quantity: 0.5, unit: 'cup', calories: 170, protein: 6, carbs: 29, fat: 3 },
      { id: '36', name: 'Protein Powder', quantity: 1, unit: 'scoop', calories: 120, protein: 25, carbs: 2, fat: 1 },
      { id: '37', name: 'Almond Butter', quantity: 1, unit: 'tbsp', calories: 95, protein: 3, carbs: 3, fat: 9 },
      { id: '38', name: 'Banana', quantity: 1, unit: 'medium', calories: 105, protein: 1, carbs: 27, fat: 0 },
      { id: '39', name: 'Chopped Walnuts', quantity: 2, unit: 'tbsp', calories: 80, protein: 2, carbs: 2, fat: 8 },
      { id: '40', name: 'Cinnamon', quantity: 1, unit: 'tsp', calories: 6, protein: 0, carbs: 2, fat: 0 },
    ],
    instructions: [
      'Cook steel cut oats according to package directions (usually 20-25 minutes).',
      'Once oats are cooked, let cool slightly and stir in protein powder.',
      'Add a splash of water or milk if mixture becomes too thick.',
      'Top with sliced banana, almond butter, and chopped walnuts.',
      'Sprinkle with cinnamon and serve immediately.',
      'Optional: drizzle with honey or maple syrup for extra sweetness.'
    ],
    prepTime: 5,
    cookTime: 25,
    servings: 1,
    calories: 576,
    protein: 37,
    carbs: 65,
    fat: 21,
    fiber: 12,
    sugar: 28,
    sodium: 125,
    cholesterol: 0,
    saturatedFat: 3,
    transFat: 0,
    tags: ['breakfast', 'oats', 'high-protein', 'post-workout'],
    dietType: ['high-protein'],
    origin: 'Modern',
    mealTime: ['breakfast'],
    difficulty: 'easy',
    imageUrl: '/api/placeholder/400/300',
    mealType: 'breakfast',
    createdBy: 'chef5',
    author: 'Chef Emma',
    isShared: true,
    createdAt: new Date('2024-01-21'),
    updatedAt: new Date('2024-01-21')
  }
];

export const useRecipeStore = create<RecipeState>()(
  persist(
    (set, get) => ({
      recipes: [],
      selectedRecipe: null,
      setRecipes: (recipes) => set({ recipes }),
      addRecipe: (recipe) => set((state) => ({ recipes: [...state.recipes, recipe] })),
      updateRecipe: (id, updatedRecipe) => set((state) => ({
        recipes: state.recipes.map(recipe => 
          recipe.id === id ? { ...recipe, ...updatedRecipe } : recipe
        )
      })),
      deleteRecipe: (id) => set((state) => ({
        recipes: state.recipes.filter(recipe => recipe.id !== id)
      })),
      setSelectedRecipe: (recipe) => set({ selectedRecipe: recipe }),
      getRecipeById: (id) => get().recipes.find(recipe => recipe.id === id),
      // Helper function to restore default recipes
      restoreDefaultRecipes: () => set({ recipes: defaultRecipes }),
      // Helper function to clear all recipes
      clearAllRecipes: () => set({ recipes: [] }),
      // Helper function to force restore recipes (clears localStorage first)
      forceRestoreRecipes: () => {
        // Clear localStorage for this store
        localStorage.removeItem('recipe-storage');
        // Set default recipes
        set({ recipes: defaultRecipes });
      },
    }),
    {
      name: 'recipe-storage',
      version: 1, // Keep version stable to preserve data
    }
  )
);

// Exercise Store
interface ExerciseState {
  exercises: Exercise[];
  selectedExercise: Exercise | null;
  setExercises: (exercises: Exercise[]) => void;
  addExercise: (exercise: Exercise) => void;
  updateExercise: (id: string, exercise: Partial<Exercise>) => void;
  deleteExercise: (id: string) => void;
  setSelectedExercise: (exercise: Exercise | null) => void;
  getExerciseById: (id: string) => Exercise | undefined;
  reloadDefaultExercises: () => void;
}

// Import exercises directly to ensure they're available immediately
import { exercises as defaultExercises } from '@/data/exercises';

export const useExerciseStore = create<ExerciseState>()(
  persist(
    (set, get) => ({
      exercises: [], // Will be initialized properly in onRehydrateStorage
      selectedExercise: null,
      setExercises: (exercises) => set({ exercises }),
      addExercise: (exercise) => set((state) => ({ exercises: [...state.exercises, exercise] })),
      updateExercise: (id, updatedExercise) => set((state) => ({
        exercises: state.exercises.map(exercise => 
          exercise.id === id ? { ...exercise, ...updatedExercise } : exercise
        )
      })),
      deleteExercise: (id) => set((state) => ({
        exercises: state.exercises.filter(exercise => exercise.id !== id)
      })),
      setSelectedExercise: (exercise) => set({ selectedExercise: exercise }),
      getExerciseById: (id) => get().exercises.find(exercise => exercise.id === id),
      reloadDefaultExercises: () => {
        const existingExercises = get().exercises || [];
        const defaultExerciseIds = new Set(defaultExercises.map(ex => ex.id));
        const customExercises = existingExercises.filter(ex => !defaultExerciseIds.has(ex.id));
        const allExercises = [...defaultExercises, ...customExercises];
        set({ exercises: allExercises });
        console.log('Reloaded exercises:', allExercises.length);
      },
    }),
    {
      name: 'exercise-storage',
      onRehydrateStorage: () => (state) => {
        // Use only the new exercises from Google Sheet, ignore old stored exercises
        if (state) {
          state.setExercises(defaultExercises);
          console.log('Exercise store rehydrated with', defaultExercises.length, 'exercises from Google Sheet');
        }
      },
    }
  )
);

// Meal Log Store
interface MealLogState {
  mealLogs: MealLog[];
  plannedMeals: PlannedMeal[];
  mealSchedules: MealSchedule[];
  mealScheduleTemplates: MealScheduleTemplate[];
  addMealLog: (mealLog: MealLog) => void;
  updateMealLog: (id: string, mealLog: Partial<MealLog>) => void;
  deleteMealLog: (id: string) => void;
  addPlannedMeal: (plannedMeal: PlannedMeal) => void;
  updatePlannedMeal: (id: string, plannedMeal: Partial<PlannedMeal>) => void;
  deletePlannedMeal: (id: string) => void;
  getMealLogsByDate: (date: Date) => MealLog[];
  getPlannedMealsByDate: (date: Date) => PlannedMeal[];
  // Enhanced meal scheduling methods
  addMealSchedule: (mealSchedule: MealSchedule) => void;
  updateMealSchedule: (id: string, mealSchedule: Partial<MealSchedule>) => void;
  deleteMealSchedule: (id: string) => void;
  getMealSchedulesByDate: (date: Date) => MealSchedule[];
  getMealSchedulesByDateRange: (startDate: Date, endDate: Date) => MealSchedule[];
  completeMealSchedule: (id: string) => void;
  bulkScheduleMeals: (bulkSchedule: BulkMealSchedule) => void;
  // Meal schedule templates
  addMealScheduleTemplate: (template: MealScheduleTemplate) => void;
  updateMealScheduleTemplate: (id: string, template: Partial<MealScheduleTemplate>) => void;
  deleteMealScheduleTemplate: (id: string) => void;
  applyMealScheduleTemplate: (templateId: string, dates: Date[]) => void;
  getMealScheduleTemplates: () => MealScheduleTemplate[];
  clearAllMealSchedules: () => void;
}


export const useMealLogStore = create<MealLogState>()(
  persist(
    (set, get) => ({
      mealLogs: [],
      plannedMeals: [],
      mealSchedules: [],
      mealScheduleTemplates: [],
      addMealLog: (mealLog) => {
        console.log('Store - addMealLog called with:', mealLog);
        
        // Create a minimal recipe snapshot to save storage space
        // Only store essential fields needed for display (not full recipe with ingredients/instructions)
        const minimalRecipe: MinimalRecipe = {
          id: mealLog.recipe.id,
          title: mealLog.recipe.title,
          calories: mealLog.recipe.calories,
          protein: mealLog.recipe.protein,
          carbs: mealLog.recipe.carbs,
          fat: mealLog.recipe.fat,
          fiber: mealLog.recipe.fiber || 0,
          sugar: mealLog.recipe.sugar || 0,
          sodium: mealLog.recipe.sodium || 0,
        };
        
        const optimizedMealLog = {
          ...mealLog,
          recipe: minimalRecipe
        };
        
        try {
          set((state) => {
            // Only do cleanup if we have a lot of logs (more than 500) to prevent quota issues
            // Don't aggressively delete user data unless absolutely necessary
            let logsToKeep = state.mealLogs;
            
            if (state.mealLogs.length > 500) {
              // If we have many logs, keep last 180 days (6 months) instead of 90
              const oneEightyDaysAgo = new Date();
              oneEightyDaysAgo.setDate(oneEightyDaysAgo.getDate() - 180);
              logsToKeep = state.mealLogs.filter(log => 
                new Date(log.date) >= oneEightyDaysAgo
              );
              console.log('Store - Cleaned up old logs (kept last 180 days):', logsToKeep.length, 'remaining');
            }
            
            const newMealLogs = [...logsToKeep, optimizedMealLog];
            console.log('Store - updated mealLogs:', newMealLogs.length, 'total');
            return { mealLogs: newMealLogs };
          });
        } catch (error: any) {
          // Handle quota exceeded error gracefully
          if (error?.name === 'QuotaExceededError' || error?.message?.includes('quota')) {
            console.error('Store - localStorage quota exceeded. Attempting cleanup...');
            
            // More aggressive cleanup: keep only last 30 days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            
            set((state) => {
              const recentMealLogs = state.mealLogs.filter(log => 
                new Date(log.date) >= thirtyDaysAgo
              );
              
              // If still failing, remove oldest 25% of remaining logs
              if (recentMealLogs.length > 0) {
                const toKeep = Math.floor(recentMealLogs.length * 0.75);
                const keptLogs = recentMealLogs.slice(-toKeep);
                const newMealLogs = [...keptLogs, optimizedMealLog];
                console.log('Store - Aggressive cleanup: kept', newMealLogs.length, 'meal logs');
                return { mealLogs: newMealLogs };
              }
              
              // Last resort: just add the new log (might fail, but try)
              return { mealLogs: [optimizedMealLog] };
            });
            
            // Re-throw with user-friendly message
            throw new Error('Storage quota exceeded. Old meal logs have been automatically cleaned up. Please try logging again.');
          }
          throw error;
        }
      },
      updateMealLog: (id, updatedMealLog) => set((state) => ({
        mealLogs: state.mealLogs.map(mealLog => 
          mealLog.id === id ? { ...mealLog, ...updatedMealLog } : mealLog
        )
      })),
      deleteMealLog: (id) => set((state) => ({
        mealLogs: state.mealLogs.filter(mealLog => mealLog.id !== id)
      })),
      addPlannedMeal: (plannedMeal) => set((state) => ({ 
        plannedMeals: [...state.plannedMeals, plannedMeal] 
      })),
      updatePlannedMeal: (id, updatedPlannedMeal) => set((state) => ({
        plannedMeals: state.plannedMeals.map(plannedMeal => 
          plannedMeal.id === id ? { ...plannedMeal, ...updatedPlannedMeal } : plannedMeal
        )
      })),
      deletePlannedMeal: (id) => set((state) => ({
        plannedMeals: state.plannedMeals.filter(plannedMeal => plannedMeal.id !== id)
      })),
      getMealLogsByDate: (date) => {
        // Normalize input date to start of day for consistent comparison
        const normalizedDate = new Date(date);
        normalizedDate.setHours(0, 0, 0, 0);
        const targetDateStr = normalizedDate.toLocaleDateString('en-CA'); // YYYY-MM-DD format
        const allMealLogs = get().mealLogs;
        
        const filtered = allMealLogs.filter(mealLog => {
          if (!mealLog || !mealLog.date) return false;
          // Normalize meal log date to start of day for consistent comparison
          const mealDate = new Date(mealLog.date);
          mealDate.setHours(0, 0, 0, 0);
          const mealDateStr = mealDate.toLocaleDateString('en-CA');
          return mealDateStr === targetDateStr;
        });
        
        return filtered;
      },
      getPlannedMealsByDate: (date) => {
        // Use local date string comparison to respect user timezone
        const targetDateStr = date.toLocaleDateString('en-CA'); // YYYY-MM-DD format
        return get().plannedMeals.filter(plannedMeal => {
          const plannedDateStr = new Date(plannedMeal.date).toLocaleDateString('en-CA');
          return plannedDateStr === targetDateStr;
        });
      },
      // Enhanced meal scheduling methods
      addMealSchedule: (mealSchedule) => set((state) => ({ 
        mealSchedules: [...state.mealSchedules, mealSchedule] 
      })),
      updateMealSchedule: (id, updatedMealSchedule) => set((state) => ({
        mealSchedules: state.mealSchedules.map(mealSchedule => 
          mealSchedule.id === id ? { ...mealSchedule, ...updatedMealSchedule, updatedAt: new Date() } : mealSchedule
        )
      })),
      deleteMealSchedule: (id) => set((state) => ({
        mealSchedules: state.mealSchedules.filter(mealSchedule => mealSchedule.id !== id)
      })),
      getMealSchedulesByDate: (date) => {
        const dateStr = date.toDateString();
        return get().mealSchedules.filter(mealSchedule => 
          new Date(mealSchedule.date).toDateString() === dateStr
        );
      },
      getMealSchedulesByDateRange: (startDate, endDate) => {
        return get().mealSchedules.filter(mealSchedule => {
          const scheduleDate = new Date(mealSchedule.date);
          return scheduleDate >= startDate && scheduleDate <= endDate;
        });
      },
      completeMealSchedule: (id) => {
        const mealSchedule = get().mealSchedules.find(ms => ms.id === id);
        if (mealSchedule) {
          get().updateMealSchedule(id, {
            isCompleted: true,
            completedAt: new Date()
          });
        }
      },
      bulkScheduleMeals: (bulkSchedule) => {
        const newSchedules = bulkSchedule.dates.map(date => ({
          id: `${bulkSchedule.recipeId}-${date.getTime()}-${bulkSchedule.scheduledTime}`,
          userId: 'user1', // In a real app, get from auth context
          recipeId: bulkSchedule.recipeId,
          recipe: bulkSchedule.recipe,
          date,
          mealType: bulkSchedule.mealType,
          scheduledTime: bulkSchedule.scheduledTime,
          servings: bulkSchedule.servings,
          notes: bulkSchedule.notes,
          isCompleted: false,
          createdAt: new Date(),
          updatedAt: new Date()
        }));
        
        set((state) => ({ 
          mealSchedules: [...state.mealSchedules, ...newSchedules] 
        }));
      },
      // Meal schedule templates
      addMealScheduleTemplate: (template) => set((state) => ({ 
        mealScheduleTemplates: [...state.mealScheduleTemplates, template] 
      })),
      updateMealScheduleTemplate: (id, updatedTemplate) => set((state) => ({
        mealScheduleTemplates: state.mealScheduleTemplates.map(template => 
          template.id === id ? { ...template, ...updatedTemplate, updatedAt: new Date() } : template
        )
      })),
      deleteMealScheduleTemplate: (id) => set((state) => ({
        mealScheduleTemplates: state.mealScheduleTemplates.filter(template => template.id !== id)
      })),
      applyMealScheduleTemplate: (templateId, dates) => {
        const template = get().mealScheduleTemplates.find(t => t.id === templateId);
        if (template) {
          const newSchedules: MealSchedule[] = [];
          dates.forEach(date => {
            template.meals.forEach(meal => {
              newSchedules.push({
                id: `${template.id}-${date.getTime()}-${meal.recipeId}-${meal.scheduledTime}`,
                userId: 'user1', // In a real app, get from auth context
                recipeId: meal.recipeId,
                recipe: meal.recipe,
                date,
                mealType: meal.mealType,
                scheduledTime: meal.scheduledTime,
                servings: meal.servings,
                notes: meal.notes,
                isCompleted: false,
                createdAt: new Date(),
                updatedAt: new Date()
              });
            });
          });
          
          set((state) => ({ 
            mealSchedules: [...state.mealSchedules, ...newSchedules] 
          }));
        }
      },
      getMealScheduleTemplates: () => get().mealScheduleTemplates,
      clearAllMealSchedules: () => set({ mealSchedules: [] }),
    }),
    {
      name: 'meal-log-storage',
      version: 2, // Increment version to trigger migration
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('Store - Error rehydrating meal logs:', error);
          // Only clear data if it's a serious corruption error, otherwise try to preserve
          // Don't clear on version mismatch - let it try to load what it can
          const errorMessage = (error as any)?.message || String(error);
          if (errorMessage.includes('JSON') || errorMessage.includes('parse')) {
            console.error('Store - Corrupted data detected, clearing storage');
            return {
              mealLogs: [],
              plannedMeals: [],
              mealSchedules: [],
              mealScheduleTemplates: [],
            };
          }
          // For other errors, try to continue with existing state
          return state;
        }
        
        if (state) {
          // Convert date strings back to Date objects and ensure recipe data is valid
          state.mealLogs.forEach(mealLog => {
            if (!mealLog) return; // Skip if mealLog is null/undefined
            
            mealLog.date = new Date(mealLog.date);
            mealLog.time = new Date(mealLog.time);
            mealLog.createdAt = new Date(mealLog.createdAt);
            
            // Ensure recipe exists
            if (!mealLog.recipe) {
              // If recipe is missing, create a minimal placeholder
              mealLog.recipe = {
                id: mealLog.recipeId || 'unknown',
                title: 'Unknown Meal',
                calories: 0,
                protein: 0,
                carbs: 0,
                fat: 0,
                fiber: 0,
                sugar: 0,
                sodium: 0,
              } as MinimalRecipe;
            } else if ('ingredients' in mealLog.recipe || 'instructions' in mealLog.recipe) {
              // Migrate old full recipes to minimal format if needed
              const fullRecipe = mealLog.recipe as Recipe;
              mealLog.recipe = {
                id: fullRecipe.id || mealLog.recipeId || 'unknown',
                title: fullRecipe.title || 'Unknown Meal',
                calories: fullRecipe.calories || 0,
                protein: fullRecipe.protein || 0,
                carbs: fullRecipe.carbs || 0,
                fat: fullRecipe.fat || 0,
                fiber: fullRecipe.fiber || 0,
                sugar: fullRecipe.sugar || 0,
                sodium: fullRecipe.sodium || 0,
              } as MinimalRecipe;
            } else {
              // Ensure minimal recipe has all required fields with defaults
              const minimalRecipe = mealLog.recipe as MinimalRecipe;
              mealLog.recipe = {
                id: minimalRecipe.id || mealLog.recipeId || 'unknown',
                title: minimalRecipe.title || 'Unknown Meal',
                calories: minimalRecipe.calories || 0,
                protein: minimalRecipe.protein || 0,
                carbs: minimalRecipe.carbs || 0,
                fat: minimalRecipe.fat || 0,
                fiber: minimalRecipe.fiber || 0,
                sugar: minimalRecipe.sugar || 0,
                sodium: minimalRecipe.sodium || 0,
              } as MinimalRecipe;
            }
          });
          
          // DON'T cleanup on rehydration - only clean up when adding new logs
          // This preserves user data when navigating between days
          
          state.mealSchedules.forEach(mealSchedule => {
            mealSchedule.date = new Date(mealSchedule.date);
            mealSchedule.createdAt = new Date(mealSchedule.createdAt);
            mealSchedule.updatedAt = new Date(mealSchedule.updatedAt);
            if (mealSchedule.completedAt) {
              mealSchedule.completedAt = new Date(mealSchedule.completedAt);
            }
          });
          
          state.plannedMeals.forEach(plannedMeal => {
            plannedMeal.date = new Date(plannedMeal.date);
            plannedMeal.createdAt = new Date(plannedMeal.createdAt);
            if (plannedMeal.updatedAt) {
              plannedMeal.updatedAt = new Date(plannedMeal.updatedAt);
            }
          });
          
          state.mealScheduleTemplates.forEach(template => {
            template.createdAt = new Date(template.createdAt);
            template.updatedAt = new Date(template.updatedAt);
          });
        }
      },
    }
  )
);

// Workout Log Store
interface WorkoutLogState {
  workoutLogs: WorkoutLog[];
  plannedWorkouts: PlannedWorkout[];
  addWorkoutLog: (workoutLog: WorkoutLog) => void;
  updateWorkoutLog: (id: string, workoutLog: Partial<WorkoutLog>) => void;
  deleteWorkoutLog: (id: string) => void;
  addPlannedWorkout: (plannedWorkout: PlannedWorkout) => void;
  updatePlannedWorkout: (id: string, plannedWorkout: Partial<PlannedWorkout>) => void;
  deletePlannedWorkout: (id: string) => void;
  getWorkoutLogsByDate: (date: Date) => WorkoutLog[];
  getPlannedWorkoutsByDate: (date: Date) => PlannedWorkout[];
}

export const useWorkoutLogStore = create<WorkoutLogState>()(
  persist(
    (set, get) => ({
      workoutLogs: [],
      plannedWorkouts: [],
      addWorkoutLog: (workoutLog) => set((state) => ({ 
        workoutLogs: [...state.workoutLogs, workoutLog] 
      })),
      updateWorkoutLog: (id, updatedWorkoutLog) => set((state) => ({
        workoutLogs: state.workoutLogs.map(workoutLog => 
          workoutLog.id === id ? { ...workoutLog, ...updatedWorkoutLog } : workoutLog
        )
      })),
      deleteWorkoutLog: (id) => set((state) => ({
        workoutLogs: state.workoutLogs.filter(workoutLog => workoutLog.id !== id)
      })),
      addPlannedWorkout: (plannedWorkout) => set((state) => ({ 
        plannedWorkouts: [...state.plannedWorkouts, plannedWorkout] 
      })),
      updatePlannedWorkout: (id, updatedPlannedWorkout) => set((state) => ({
        plannedWorkouts: state.plannedWorkouts.map(plannedWorkout => 
          plannedWorkout.id === id ? { ...plannedWorkout, ...updatedPlannedWorkout } : plannedWorkout
        )
      })),
      deletePlannedWorkout: (id) => set((state) => ({
        plannedWorkouts: state.plannedWorkouts.filter(plannedWorkout => plannedWorkout.id !== id)
      })),
      getWorkoutLogsByDate: (date) => {
        const dateStr = date.toDateString();
        return get().workoutLogs.filter(workoutLog => 
          workoutLog.date.toDateString() === dateStr
        );
      },
      getPlannedWorkoutsByDate: (date) => {
        const dateStr = date.toDateString();
        return get().plannedWorkouts.filter(plannedWorkout => 
          plannedWorkout.date.toDateString() === dateStr
        );
      },
    }),
    {
      name: 'workout-log-storage',
    }
  )
);

// Weight Log Store
interface WeightLogState {
  weightLogs: WeightLog[];
  addWeightLog: (weightLog: WeightLog) => void;
  updateWeightLog: (id: string, weightLog: Partial<WeightLog>) => void;
  deleteWeightLog: (id: string) => void;
  getWeightLogsByDate: (date: Date) => WeightLog[];
  getLatestWeightLog: () => WeightLog | undefined;
  getWeightChange: () => number;
  getWeightForDiary: (date: Date, userTimezone?: string) => WeightLog | undefined;
  getNewestWeightLog: () => WeightLog | undefined;
}

export const useWeightLogStore = create<WeightLogState>()(
  persist(
    (set, get) => ({
      weightLogs: [],
      addWeightLog: (weightLog) => set((state) => ({ 
        weightLogs: [...state.weightLogs, weightLog].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) 
      })),
      updateWeightLog: (id, updatedWeightLog) => set((state) => ({
        weightLogs: state.weightLogs.map(weightLog => 
          weightLog.id === id ? { ...weightLog, ...updatedWeightLog } : weightLog
        )
      })),
      deleteWeightLog: (id) => set((state) => ({
        weightLogs: state.weightLogs.filter(weightLog => weightLog.id !== id)
      })),
      getWeightLogsByDate: (date) => {
        const dateStr = date.toDateString();
        return get().weightLogs.filter(weightLog => 
          new Date(weightLog.date).toDateString() === dateStr
        );
      },
      getLatestWeightLog: () => {
        const logs = get().weightLogs;
        return logs.length > 0 ? logs[0] : undefined;
      },
      getWeightChange: () => {
        const logs = get().weightLogs;
        if (logs.length < 2) return 0;
        return logs[0].weight - logs[1].weight;
      },
      getNewestWeightLog: () => {
        const logs = get().weightLogs;
        if (logs.length === 0) return undefined;
        // Return the most recently created weight log (by createdAt, not date)
        return logs.reduce((newest, current) => 
          current.createdAt > newest.createdAt ? current : newest
        );
      },
      getWeightForDiary: (date: Date, userTimezone = 'UTC') => {
        const logs = get().weightLogs;
        if (logs.length === 0) return undefined;
        
        // Convert the target date to the user's timezone
        const targetDate = new Date(date);
        const targetDateStr = targetDate.toLocaleDateString('en-CA'); // YYYY-MM-DD format
        
        // Get all weight logs for the target date
        const logsForDate = logs.filter(log => {
          const logDateStr = log.date.toLocaleDateString('en-CA');
          return logDateStr === targetDateStr;
        });
        
        if (logsForDate.length === 0) {
          // If no logs for the target date, find the most recent log before 12 PM on that date
          const noonOnTargetDate = new Date(targetDate);
          noonOnTargetDate.setHours(12, 0, 0, 0);
          
          // Find logs before 12 PM on the target date
          const logsBeforeNoon = logs.filter(log => {
            const logDate = new Date(log.date);
            const logTime = new Date(log.createdAt);
            
            // Check if log is on the target date and before 12 PM
            const isOnTargetDate = logDate.toLocaleDateString('en-CA') === targetDateStr;
            const isBeforeNoon = logTime < noonOnTargetDate;
            
            return isOnTargetDate && isBeforeNoon;
          });
          
          if (logsBeforeNoon.length > 0) {
            // Return the most recent log before 12 PM
            return logsBeforeNoon.reduce((newest, current) => 
              current.createdAt > newest.createdAt ? current : newest
            );
          }
          
          // If no logs before 12 PM, return the most recent log overall
          return logs[0];
        }
        
        // If there are logs for the target date, return the most recent one
        return logsForDate.reduce((newest, current) => 
          current.createdAt > newest.createdAt ? current : newest
        );
      },
    }),
    {
      name: 'weight-log-storage',
    }
  )
);

// Journal Entry Store
interface JournalEntryState {
  journalEntries: JournalEntry[];
  addJournalEntry: (entry: JournalEntry) => void;
  updateJournalEntry: (id: string, entry: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: string) => void;
  getJournalEntryByDate: (date: Date) => JournalEntry | undefined;
  getAllJournalEntries: () => JournalEntry[];
}

export const useJournalEntryStore = create<JournalEntryState>()(
  persist(
    (set, get) => ({
      journalEntries: [],
      addJournalEntry: (entry) => set((state) => ({ 
        journalEntries: [...state.journalEntries, entry] 
      })),
      updateJournalEntry: (id, updatedEntry) => set((state) => ({
        journalEntries: state.journalEntries.map(entry => 
          entry.id === id ? { ...entry, ...updatedEntry, updatedAt: new Date() } : entry
        )
      })),
      deleteJournalEntry: (id) => set((state) => ({
        journalEntries: state.journalEntries.filter(entry => entry.id !== id)
      })),
      getJournalEntryByDate: (date) => {
        const dateStr = date.toDateString();
        return get().journalEntries.find(entry => 
          entry.date.toDateString() === dateStr
        );
      },
      getAllJournalEntries: () => get().journalEntries,
    }),
    {
      name: 'journal-entry-storage',
    }
  )
);


// Muscle Mass Log Store
interface MuscleMassLogState {
  muscleLogs: MuscleMassLog[];
  addMuscleLog: (log: MuscleMassLog) => void;
  getLatestMuscleLog: () => MuscleMassLog | undefined;
}

export const useMuscleLogStore = create<MuscleMassLogState>()(
  persist(
    (set, get) => ({
      muscleLogs: [],
      addMuscleLog: (log) => set((state) => ({
        muscleLogs: [log, ...state.muscleLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      })),
      getLatestMuscleLog: () => {
        const logs = get().muscleLogs;
        return logs.length > 0 ? logs[0] : undefined;
      },
    }),
    { name: 'muscle-log-storage' }
  )
);

// Body Fat Log Store
interface BodyFatLogState {
  bodyFatLogs: BodyFatLog[];
  addBodyFatLog: (log: BodyFatLog) => void;
  getLatestBodyFatLog: () => BodyFatLog | undefined;
}

export const useBodyFatLogStore = create<BodyFatLogState>()(
  persist(
    (set, get) => ({
      bodyFatLogs: [],
      addBodyFatLog: (log) => set((state) => ({
        bodyFatLogs: [log, ...state.bodyFatLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      })),
      getLatestBodyFatLog: () => {
        const logs = get().bodyFatLogs;
        return logs.length > 0 ? logs[0] : undefined;
      },
    }),
    { name: 'bodyfat-log-storage' }
  )
);

// Calendar Store
interface CalendarState {
  currentView: CalendarView;
  selectedDate: Date;
  events: CalendarEvent[];
  filters: FilterOptions;
  setCurrentView: (view: CalendarView) => void;
  setSelectedDate: (date: Date) => void;
  setEvents: (events: CalendarEvent[]) => void;
  addEvent: (event: CalendarEvent) => void;
  updateEvent: (id: string, event: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  setFilters: (filters: FilterOptions) => void;
  getEventsByDate: (date: Date) => CalendarEvent[];
}

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set, get) => ({
      currentView: { type: 'week', date: new Date() },
      selectedDate: new Date(),
      events: [],
      filters: {},
      setCurrentView: (view) => set({ currentView: view }),
      setSelectedDate: (date) => set({ selectedDate: date }),
      setEvents: (events) => set({ events }),
      addEvent: (event) => set((state) => ({ events: [...state.events, event] })),
      updateEvent: (id, updatedEvent) => set((state) => ({
        events: state.events.map(event => 
          event.id === id ? { ...event, ...updatedEvent } : event
        )
      })),
      deleteEvent: (id) => set((state) => ({
        events: state.events.filter(event => event.id !== id)
      })),
      setFilters: (filters) => set({ filters }),
      getEventsByDate: (date) => {
        const dateStr = date.toDateString();
        return get().events.filter(event => 
          event.date.toDateString() === dateStr
        );
      },
    }),
    {
      name: 'calendar-storage',
    }
  )
);

// Grocery List Store
interface GroceryListState {
  groceryLists: GroceryList[];
  currentList: GroceryList | null;
  setGroceryLists: (lists: GroceryList[]) => void;
  addGroceryList: (list: GroceryList) => void;
  updateGroceryList: (id: string, list: Partial<GroceryList>) => void;
  deleteGroceryList: (id: string) => void;
  setCurrentList: (list: GroceryList | null) => void;
  toggleGroceryItem: (listId: string, itemId: string) => void;
}

export const useGroceryListStore = create<GroceryListState>()(
  persist(
    (set, get) => ({
      groceryLists: [],
      currentList: null,
      setGroceryLists: (lists) => set({ groceryLists: lists }),
      addGroceryList: (list) => set((state) => ({ 
        groceryLists: [...state.groceryLists, list] 
      })),
      updateGroceryList: (id, updatedList) => set((state) => ({
        groceryLists: state.groceryLists.map(list => 
          list.id === id ? { ...list, ...updatedList } : list
        )
      })),
      deleteGroceryList: (id) => set((state) => ({
        groceryLists: state.groceryLists.filter(list => list.id !== id)
      })),
      setCurrentList: (list) => set({ currentList: list }),
      toggleGroceryItem: (listId, itemId) => set((state) => ({
        groceryLists: state.groceryLists.map(list => 
          list.id === listId 
            ? {
                ...list,
                items: list.items.map(item => 
                  item.id === itemId 
                    ? { ...item, isPurchased: !item.isPurchased }
                    : item
                )
              }
            : list
        )
      })),
    }),
    {
      name: 'grocery-list-storage',
    }
  )
);

// Calorie Log Store
interface CalorieLogState {
  calorieLogs: CalorieLog[];
  addCalorieLog: (calorieLog: CalorieLog) => void;
  updateCalorieLog: (id: string, calorieLog: Partial<CalorieLog>) => void;
  deleteCalorieLog: (id: string) => void;
  getCalorieLogsByDate: (date: Date) => CalorieLog[];
  getLatestCalorieLog: () => CalorieLog | undefined;
  getCalorieChange: () => number;
}

export const useCalorieLogStore = create<CalorieLogState>()(
  persist(
    (set, get) => ({
      calorieLogs: [],
      addCalorieLog: (calorieLog) => set((state) => ({ 
        calorieLogs: [...state.calorieLogs, calorieLog].sort((a, b) => b.date.getTime() - a.date.getTime()) 
      })),
      updateCalorieLog: (id, updatedCalorieLog) => set((state) => ({
        calorieLogs: state.calorieLogs.map(calorieLog => 
          calorieLog.id === id ? { ...calorieLog, ...updatedCalorieLog } : calorieLog
        )
      })),
      deleteCalorieLog: (id) => set((state) => ({
        calorieLogs: state.calorieLogs.filter(calorieLog => calorieLog.id !== id)
      })),
      getCalorieLogsByDate: (date) => {
        const dateStr = date.toDateString();
        return get().calorieLogs.filter(calorieLog => 
          calorieLog.date.toDateString() === dateStr
        );
      },
      getLatestCalorieLog: () => {
        const logs = get().calorieLogs;
        return logs.length > 0 ? logs[0] : undefined;
      },
      getCalorieChange: () => {
        const logs = get().calorieLogs;
        if (logs.length < 2) return 0;
        return logs[0].calories - logs[1].calories;
      },
    }),
    {
      name: 'calorie-log-storage',
    }
  )
);

// Macro Log Store
interface MacroLogState {
  macroLogs: MacroLog[];
  addMacroLog: (macroLog: MacroLog) => void;
  updateMacroLog: (id: string, macroLog: Partial<MacroLog>) => void;
  deleteMacroLog: (id: string) => void;
  getMacroLogsByDate: (date: Date) => MacroLog[];
  getLatestMacroLog: () => MacroLog | undefined;
  getMacroChange: (macroType: 'carbs' | 'protein' | 'fats') => number;
}

export const useMacroLogStore = create<MacroLogState>()(
  persist(
    (set, get) => ({
      macroLogs: [],
      addMacroLog: (macroLog) => set((state) => ({ 
        macroLogs: [...state.macroLogs, macroLog].sort((a, b) => b.date.getTime() - a.date.getTime()) 
      })),
      updateMacroLog: (id, updatedMacroLog) => set((state) => ({
        macroLogs: state.macroLogs.map(macroLog => 
          macroLog.id === id ? { ...macroLog, ...updatedMacroLog } : macroLog
        )
      })),
      deleteMacroLog: (id) => set((state) => ({
        macroLogs: state.macroLogs.filter(macroLog => macroLog.id !== id)
      })),
      getMacroLogsByDate: (date) => {
        const dateStr = date.toDateString();
        return get().macroLogs.filter(macroLog => 
          macroLog.date.toDateString() === dateStr
        );
      },
      getLatestMacroLog: () => {
        const logs = get().macroLogs;
        return logs.length > 0 ? logs[0] : undefined;
      },
      getMacroChange: (macroType) => {
        const logs = get().macroLogs;
        if (logs.length < 2) return 0;
        return logs[0][macroType] - logs[1][macroType];
      },
    }),
    {
      name: 'macro-log-storage',
    }
  )
);

// Goals Store
interface GoalData {
  startWeight: number;
  targetWeight: number;
  startMuscleMass: number;
  targetMuscleMass: number;
  startBodyFat: number;
  targetBodyFat: number;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  startDate: Date;
  targetDate: Date;
  fitnessGoals: string[];
  notes?: string;
  // Micronutrient goals
  micronutrientGoals: {
    // Vitamins
    vitaminA: { enabled: boolean; target: number };
    vitaminD: { enabled: boolean; target: number };
    vitaminE: { enabled: boolean; target: number };
    vitaminK: { enabled: boolean; target: number };
    vitaminC: { enabled: boolean; target: number };
    vitaminB1: { enabled: boolean; target: number };
    vitaminB2: { enabled: boolean; target: number };
    vitaminB3: { enabled: boolean; target: number };
    vitaminB5: { enabled: boolean; target: number };
    vitaminB6: { enabled: boolean; target: number };
    vitaminB7: { enabled: boolean; target: number };
    vitaminB9: { enabled: boolean; target: number };
    vitaminB12: { enabled: boolean; target: number };
    // Major Minerals
    calcium: { enabled: boolean; target: number };
    phosphorus: { enabled: boolean; target: number };
    potassium: { enabled: boolean; target: number };
    sodium: { enabled: boolean; target: number };
    chloride: { enabled: boolean; target: number };
    magnesium: { enabled: boolean; target: number };
    sulfur: { enabled: boolean; target: number };
    // Minor Minerals
    iron: { enabled: boolean; target: number };
    zinc: { enabled: boolean; target: number };
    iodine: { enabled: boolean; target: number };
    copper: { enabled: boolean; target: number };
    manganese: { enabled: boolean; target: number };
    selenium: { enabled: boolean; target: number };
    cobalt: { enabled: boolean; target: number };
    fluoride: { enabled: boolean; target: number };
    chromium: { enabled: boolean; target: number };
    molybdenum: { enabled: boolean; target: number };
  };
}

interface GoalsState {
  goalData: GoalData | null;
  setGoalData: (goalData: GoalData | null) => void;
  updateGoalData: (updates: Partial<GoalData>) => void;
  clearGoalData: () => void;
}

export const useGoalsStore = create<GoalsState>()(
  persist(
    (set, get) => ({
      goalData: null,
      setGoalData: (goalData) => set({ goalData }),
      updateGoalData: (updates) => set((state) => ({
        goalData: state.goalData ? { ...state.goalData, ...updates } : null
      })),
      clearGoalData: () => set({ goalData: null }),
    }),
    {
      name: 'goals-storage',
    }
  )
);

// Workout Store
interface WorkoutState {
  routines: WorkoutRoutine[];
  sessions: WorkoutSession[];
  
  // Actions
  addRoutine: (routine: WorkoutRoutine) => void;
  updateRoutine: (id: string, updates: Partial<WorkoutRoutine>) => void;
  deleteRoutine: (id: string) => void;
  getRoutine: (id: string) => WorkoutRoutine | undefined;
  
  addSession: (session: WorkoutSession) => void;
  updateSession: (id: string, updates: Partial<WorkoutSession>) => void;
  deleteSession: (id: string) => void;
  getSessionsByDate: (date: Date) => WorkoutSession[];
  getSession: (id: string) => WorkoutSession | undefined;
  
  // Utility actions
  duplicateRoutine: (id: string) => void;
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      routines: [],
      sessions: [],
      
      addRoutine: (routine) => {
        console.log('WorkoutStore - addRoutine called with:', routine);
        set((state) => {
          const newRoutines = [...state.routines, routine];
          console.log('WorkoutStore - updated routines:', newRoutines);
          console.log('WorkoutStore - localStorage check:', localStorage.getItem('workout-storage'));
          return { routines: newRoutines };
        });
      },
      
      updateRoutine: (id, updates) => set((state) => ({
        routines: state.routines.map(routine => 
          routine.id === id ? { ...routine, ...updates, updatedAt: new Date() } : routine
        )
      })),
      
      deleteRoutine: (id) => set((state) => ({
        routines: state.routines.filter(routine => routine.id !== id)
      })),
      
      getRoutine: (id) => {
        const routines = get().routines;
        return routines.find(routine => routine.id === id);
      },
      
      addSession: (session) => set((state) => ({
        sessions: [...state.sessions, session]
      })),
      
      updateSession: (id, updates) => set((state) => ({
        sessions: state.sessions.map(session => 
          session.id === id ? { ...session, ...updates } : session
        )
      })),
      
      deleteSession: (id) => set((state) => ({
        sessions: state.sessions.filter(session => session.id !== id)
      })),
      
      getSessionsByDate: (date) => {
        const sessions = get().sessions;
        // Normalize input date to start of day for consistent comparison
        const normalizedDate = new Date(date);
        normalizedDate.setHours(0, 0, 0, 0);
        const targetDateStr = normalizedDate.toLocaleDateString('en-CA'); // YYYY-MM-DD format
        
        return sessions.filter(session => {
          if (!session || !session.date) return false;
          // Normalize session date to start of day for consistent comparison
          const sessionDate = new Date(session.date);
          sessionDate.setHours(0, 0, 0, 0);
          const sessionDateStr = sessionDate.toLocaleDateString('en-CA');
          return sessionDateStr === targetDateStr;
        });
      },
      
      getSession: (id) => {
        const sessions = get().sessions;
        return sessions.find(session => session.id === id);
      },
      
      duplicateRoutine: (id) => {
        const routine = get().getRoutine(id);
        if (routine) {
          const duplicatedRoutine: WorkoutRoutine = {
            ...routine,
            id: `routine-${Date.now()}`,
            name: `${routine.name} (Copy)`,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          get().addRoutine(duplicatedRoutine);
        }
      },
    }),
    {
      name: 'workout-storage',
      version: 1,
      onRehydrateStorage: () => (state) => {
        console.log('WorkoutStore - Rehydrating from localStorage');
        if (state) {
          console.log('WorkoutStore - Rehydrated routines count:', state.routines?.length || 0);
          // Convert date strings back to Date objects
          if (state.routines) {
            state.routines.forEach(routine => {
              if (routine.createdAt && typeof routine.createdAt === 'string') {
                routine.createdAt = new Date(routine.createdAt);
              }
              if (routine.updatedAt && typeof routine.updatedAt === 'string') {
                routine.updatedAt = new Date(routine.updatedAt);
              }
            });
          }
          if (state.sessions) {
            state.sessions.forEach(session => {
              if (session.date && typeof session.date === 'string') {
                session.date = new Date(session.date);
              }
              if (session.startTime && typeof session.startTime === 'string') {
                session.startTime = new Date(session.startTime);
              }
              if (session.endTime && typeof session.endTime === 'string') {
                session.endTime = new Date(session.endTime);
              }
              if (session.createdAt && typeof session.createdAt === 'string') {
                session.createdAt = new Date(session.createdAt);
              }
            });
          }
        } else {
          console.log('WorkoutStore - No state to rehydrate');
        }
      },
    }
  )
);
