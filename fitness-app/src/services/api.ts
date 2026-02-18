import { 
  User, 
  Recipe, 
  Exercise, 
  MealLog, 
  WorkoutLog, 
  PlannedMeal, 
  PlannedWorkout,
  GroceryList,
  DailyStats,
  WeeklyStats,
  ApiResponse,
  PaginatedResponse,
  RecipeFormData,
  ExerciseFormData
} from '@/types';

// Mock API service - in a real app, this would make actual HTTP requests
class ApiService {
  private baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

  // Generic request method
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An unknown error occurred',
      };
    }
  }

  // Authentication
  async login(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: {
    email: string;
    password: string;
    name: string;
    firstName?: string;
    lastName?: string;
    height?: number;
    weight?: number;
    dateOfBirth?: Date;
  }): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<ApiResponse<void>> {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  // User Profile
  async getProfile(): Promise<ApiResponse<User>> {
    return this.request('/user/profile');
  }

  async updateProfile(userData: Partial<User>): Promise<ApiResponse<User>> {
    return this.request('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  // Recipes
  async getRecipes(params?: {
    page?: number;
    limit?: number;
    search?: string;
    tags?: string[];
    userId?: string;
  }): Promise<ApiResponse<PaginatedResponse<Recipe>>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.tags) queryParams.append('tags', params.tags.join(','));
    if (params?.userId) queryParams.append('userId', params.userId);

    return this.request(`/recipes?${queryParams.toString()}`);
  }

  async getRecipe(id: string): Promise<ApiResponse<Recipe>> {
    return this.request(`/recipes/${id}`);
  }

  async createRecipe(recipeData: RecipeFormData): Promise<ApiResponse<Recipe>> {
    return this.request('/recipes', {
      method: 'POST',
      body: JSON.stringify(recipeData),
    });
  }

  async updateRecipe(id: string, recipeData: Partial<RecipeFormData>): Promise<ApiResponse<Recipe>> {
    return this.request(`/recipes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(recipeData),
    });
  }

  async deleteRecipe(id: string): Promise<ApiResponse<void>> {
    return this.request(`/recipes/${id}`, {
      method: 'DELETE',
    });
  }

  async shareRecipe(id: string, userIds: string[]): Promise<ApiResponse<void>> {
    return this.request(`/recipes/${id}/share`, {
      method: 'POST',
      body: JSON.stringify({ userIds }),
    });
  }

  // Exercises
  async getExercises(params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    muscleGroups?: string[];
    userId?: string;
  }): Promise<ApiResponse<PaginatedResponse<Exercise>>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.category) queryParams.append('category', params.category);
    if (params?.muscleGroups) queryParams.append('muscleGroups', params.muscleGroups.join(','));
    if (params?.userId) queryParams.append('userId', params.userId);

    return this.request(`/exercises?${queryParams.toString()}`);
  }

  async getExercise(id: string): Promise<ApiResponse<Exercise>> {
    return this.request(`/exercises/${id}`);
  }

  async createExercise(exerciseData: ExerciseFormData): Promise<ApiResponse<Exercise>> {
    return this.request('/exercises', {
      method: 'POST',
      body: JSON.stringify(exerciseData),
    });
  }

  async updateExercise(id: string, exerciseData: Partial<ExerciseFormData>): Promise<ApiResponse<Exercise>> {
    return this.request(`/exercises/${id}`, {
      method: 'PUT',
      body: JSON.stringify(exerciseData),
    });
  }

  async deleteExercise(id: string): Promise<ApiResponse<void>> {
    return this.request(`/exercises/${id}`, {
      method: 'DELETE',
    });
  }

  async shareExercise(id: string, userIds: string[]): Promise<ApiResponse<void>> {
    return this.request(`/exercises/${id}/share`, {
      method: 'POST',
      body: JSON.stringify({ userIds }),
    });
  }

  // Meal Logs
  async getMealLogs(params?: {
    startDate?: string;
    endDate?: string;
    mealType?: string;
  }): Promise<ApiResponse<MealLog[]>> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.mealType) queryParams.append('mealType', params.mealType);

    return this.request(`/meal-logs?${queryParams.toString()}`);
  }

  async createMealLog(mealLogData: Omit<MealLog, 'id' | 'createdAt'>): Promise<ApiResponse<MealLog>> {
    return this.request('/meal-logs', {
      method: 'POST',
      body: JSON.stringify(mealLogData),
    });
  }

  async updateMealLog(id: string, mealLogData: Partial<MealLog>): Promise<ApiResponse<MealLog>> {
    return this.request(`/meal-logs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(mealLogData),
    });
  }

  async deleteMealLog(id: string): Promise<ApiResponse<void>> {
    return this.request(`/meal-logs/${id}`, {
      method: 'DELETE',
    });
  }

  // Planned Meals
  async getPlannedMeals(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<PlannedMeal[]>> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);

    return this.request(`/planned-meals?${queryParams.toString()}`);
  }

  async createPlannedMeal(plannedMealData: Omit<PlannedMeal, 'id' | 'createdAt'>): Promise<ApiResponse<PlannedMeal>> {
    return this.request('/planned-meals', {
      method: 'POST',
      body: JSON.stringify(plannedMealData),
    });
  }

  async updatePlannedMeal(id: string, plannedMealData: Partial<PlannedMeal>): Promise<ApiResponse<PlannedMeal>> {
    return this.request(`/planned-meals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(plannedMealData),
    });
  }

  async deletePlannedMeal(id: string): Promise<ApiResponse<void>> {
    return this.request(`/planned-meals/${id}`, {
      method: 'DELETE',
    });
  }

  // Workout Logs
  async getWorkoutLogs(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<WorkoutLog[]>> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);

    return this.request(`/workout-logs?${queryParams.toString()}`);
  }

  async createWorkoutLog(workoutLogData: Omit<WorkoutLog, 'id' | 'createdAt'>): Promise<ApiResponse<WorkoutLog>> {
    return this.request('/workout-logs', {
      method: 'POST',
      body: JSON.stringify(workoutLogData),
    });
  }

  async updateWorkoutLog(id: string, workoutLogData: Partial<WorkoutLog>): Promise<ApiResponse<WorkoutLog>> {
    return this.request(`/workout-logs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(workoutLogData),
    });
  }

  async deleteWorkoutLog(id: string): Promise<ApiResponse<void>> {
    return this.request(`/workout-logs/${id}`, {
      method: 'DELETE',
    });
  }

  // Planned Workouts
  async getPlannedWorkouts(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<PlannedWorkout[]>> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);

    return this.request(`/planned-workouts?${queryParams.toString()}`);
  }

  async createPlannedWorkout(plannedWorkoutData: Omit<PlannedWorkout, 'id' | 'createdAt'>): Promise<ApiResponse<PlannedWorkout>> {
    return this.request('/planned-workouts', {
      method: 'POST',
      body: JSON.stringify(plannedWorkoutData),
    });
  }

  async updatePlannedWorkout(id: string, plannedWorkoutData: Partial<PlannedWorkout>): Promise<ApiResponse<PlannedWorkout>> {
    return this.request(`/planned-workouts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(plannedWorkoutData),
    });
  }

  async deletePlannedWorkout(id: string): Promise<ApiResponse<void>> {
    return this.request(`/planned-workouts/${id}`, {
      method: 'DELETE',
    });
  }

  // Grocery Lists
  async getGroceryLists(): Promise<ApiResponse<GroceryList[]>> {
    return this.request('/grocery-lists');
  }

  async getGroceryList(id: string): Promise<ApiResponse<GroceryList>> {
    return this.request(`/grocery-lists/${id}`);
  }

  async createGroceryList(groceryListData: Omit<GroceryList, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<GroceryList>> {
    return this.request('/grocery-lists', {
      method: 'POST',
      body: JSON.stringify(groceryListData),
    });
  }

  async updateGroceryList(id: string, groceryListData: Partial<GroceryList>): Promise<ApiResponse<GroceryList>> {
    return this.request(`/grocery-lists/${id}`, {
      method: 'PUT',
      body: JSON.stringify(groceryListData),
    });
  }

  async deleteGroceryList(id: string): Promise<ApiResponse<void>> {
    return this.request(`/grocery-lists/${id}`, {
      method: 'DELETE',
    });
  }

  async generateGroceryList(params: {
    startDate: string;
    endDate: string;
    plannedMealIds: string[];
  }): Promise<ApiResponse<GroceryList>> {
    return this.request('/grocery-lists/generate', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  // Analytics
  async getDailyStats(date: string): Promise<ApiResponse<DailyStats>> {
    return this.request(`/analytics/daily/${date}`);
  }

  async getWeeklyStats(startDate: string, endDate: string): Promise<ApiResponse<WeeklyStats>> {
    return this.request(`/analytics/weekly?startDate=${startDate}&endDate=${endDate}`);
  }

  async getMonthlyStats(year: number, month: number): Promise<ApiResponse<WeeklyStats>> {
    return this.request(`/analytics/monthly/${year}/${month}`);
  }
}

export const apiService = new ApiService();
