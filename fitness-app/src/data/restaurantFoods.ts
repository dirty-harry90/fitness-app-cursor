export interface RestaurantFoodItem {
  id: string;
  name: string;
  description: string;
  restaurant: string;
  calories: number;
  protein: number; // in grams
  carbs: number; // in grams
  fat: number; // in grams
  fiber?: number; // in grams
  sugar?: number; // in grams
  sodium?: number; // in mg
  servingSize?: string;
  imageUrl?: string;
  category: 'burger' | 'sandwich' | 'salad' | 'pizza' | 'pasta' | 'chicken' | 'fish' | 'dessert' | 'drink' | 'other';
}

export const restaurantFoods: RestaurantFoodItem[] = [
  // McDonald's
  {
    id: 'mcd-big-mac',
    name: 'Big Mac',
    description: 'Two all-beef patties, special sauce, lettuce, cheese, pickles, onions on a sesame seed bun',
    restaurant: "McDonald's",
    calories: 550,
    protein: 25,
    carbs: 45,
    fat: 33,
    fiber: 3,
    sugar: 9,
    sodium: 1010,
    servingSize: '1 sandwich',
    category: 'burger',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200'
  },

  // Burger King
  {
    id: 'bk-whopper',
    name: 'Whopper',
    description: 'Flame-grilled beef patty topped with tomatoes, fresh lettuce, mayonnaise, ketchup, pickles, and sliced white onions on a sesame seed bun',
    restaurant: 'Burger King',
    calories: 660,
    protein: 28,
    carbs: 49,
    fat: 40,
    fiber: 3,
    sugar: 11,
    sodium: 980,
    servingSize: '1 sandwich',
    category: 'burger',
    imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200'
  },

  // Subway
  {
    id: 'subway-steak-cheese',
    name: 'Steak & Cheese Melt',
    description: 'Grilled steak and cheese with onions, peppers, and fresh vegetables on artisan bread',
    restaurant: 'Subway',
    calories: 500,
    protein: 29,
    carbs: 39,
    fat: 28,
    fiber: 4,
    sugar: 8,
    sodium: 1240,
    servingSize: '1 footlong',
    category: 'sandwich',
    imageUrl: 'https://images.unsplash.com/photo-1539252554453-80ab65ce3586?w=200'
  },

  // Chick-fil-A
  {
    id: 'cfa-chicken-sandwich',
    name: 'Chick-fil-A Chicken Sandwich',
    description: 'A boneless breast of chicken seasoned to perfection, hand-breaded, pressure cooked in 100% refined peanut oil and served on a toasted, buttered bun with dill pickle chips',
    restaurant: "Chick-fil-A",
    calories: 440,
    protein: 28,
    carbs: 40,
    fat: 18,
    fiber: 2,
    sugar: 6,
    sodium: 1350,
    servingSize: '1 sandwich',
    category: 'sandwich',
    imageUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=200'
  },

  // Pizza Hut
  {
    id: 'ph-pepperoni-pizza',
    name: 'Pepperoni Pizza (2 slices)',
    description: 'Classic pepperoni pizza with mozzarella cheese and signature tomato sauce',
    restaurant: 'Pizza Hut',
    calories: 520,
    protein: 22,
    carbs: 56,
    fat: 22,
    fiber: 2,
    sugar: 8,
    sodium: 1280,
    servingSize: '2 slices (medium)',
    category: 'pizza',
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200'
  },

  // Starbucks
  {
    id: 'sb-grande-latte',
    name: 'Grande Caffè Latte',
    description: 'Rich, full-bodied espresso with milk, topped with a light layer of foam',
    restaurant: 'Starbucks',
    calories: 190,
    protein: 13,
    carbs: 18,
    fat: 7,
    fiber: 0,
    sugar: 17,
    sodium: 170,
    servingSize: '16 fl oz',
    category: 'drink',
    imageUrl: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=200'
  },

  // Chipotle
  {
    id: 'chipotle-burrito-bowl',
    name: 'Burrito Bowl (Chicken)',
    description: 'Cilantro-lime rice, black beans, grilled chicken, fresh tomato salsa, cheese, and sour cream',
    restaurant: 'Chipotle',
    calories: 595,
    protein: 42,
    carbs: 54,
    fat: 22,
    fiber: 15,
    sugar: 6,
    sodium: 1235,
    servingSize: '1 bowl',
    category: 'other',
    imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=200'
  },

  // Olive Garden
  {
    id: 'og-cheese-ravioli',
    name: 'Cheese Ravioli with Meat Sauce',
    description: 'Filled with a blend of indulgent Italian cheeses, topped with homemade meat sauce and melted mozzarella',
    restaurant: 'Olive Garden',
    calories: 500,
    protein: 29,
    carbs: 39,
    fat: 26,
    fiber: 3,
    sugar: 8,
    sodium: 1420,
    servingSize: '1 serving',
    category: 'pasta',
    imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=200'
  },

  // Wendy's
  {
    id: 'wendys-apple-pecan-salad',
    name: 'Apple Pecan Salad',
    description: 'Fresh lettuce blend with crisp apples, dried cranberries, roasted pecans, blue cheese, and grilled chicken with pomegranate vinaigrette',
    restaurant: "Wendy's",
    calories: 500,
    protein: 29,
    carbs: 44,
    fat: 24,
    fiber: 6,
    sugar: 32,
    sodium: 1080,
    servingSize: '1 salad',
    category: 'salad',
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200'
  }
];

export const restaurants = Array.from(new Set(restaurantFoods.map(food => food.restaurant))).sort();

export const categories = [
  'burger',
  'sandwich', 
  'salad',
  'pizza',
  'pasta',
  'chicken',
  'fish',
  'dessert',
  'drink',
  'other'
] as const;

