# Fitness App - Meal Planning & Workout Tracker

A comprehensive fitness application that combines meal planning with workout scheduling using a calendar-based system. Track calories, macros, and time estimates while sharing recipes and exercises with friends.

## 🚀 Features

### Core Functionality
- **Meal Management**: Create, edit, and manage recipes with nutritional information
- **Workout Tracking**: Build exercise library with detailed instructions and calorie estimates
- **Calendar Integration**: Unified calendar view for both meals and workouts
- **Grocery List Generation**: Auto-generate shopping lists from planned meals
- **Analytics Dashboard**: Track progress with detailed statistics and trends
- **Social Sharing**: Share recipes and exercises with friends

### Key Features
- 📅 **Calendar Views**: Daily, weekly, and monthly calendar views
- 🍽️ **Recipe Database**: Comprehensive recipe management with macros
- 💪 **Exercise Library**: Detailed exercise instructions and tracking
- 🛒 **Smart Grocery Lists**: Generate lists from planned meals
- 📊 **Progress Analytics**: Visual charts and progress tracking
- 👥 **Social Features**: Share content with friends
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router DOM
- **Forms**: React Hook Form
- **Icons**: Lucide React
- **Calendar**: React Calendar
- **Notifications**: React Hot Toast
- **Build Tool**: Vite

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fitness-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 🎯 Usage

### Getting Started
1. **Register/Login**: Create an account or use demo credentials
   - Email: `demo@example.com`
   - Password: `password`

2. **Dashboard**: View your daily stats and quick actions

3. **Add Recipes**: Create your first recipe with ingredients and nutritional info

4. **Add Workout Routines**: Build your workout routine library with detailed instructions

5. **Plan Your Week**: Use the calendar to schedule meals and workouts

6. **Generate Grocery Lists**: Create shopping lists from your planned meals

7. **Track Progress**: Monitor your fitness journey with detailed analytics

### Key Workflows

#### Meal Planning
1. Browse or create recipes in the Recipes section
2. Add recipes to your calendar for specific dates
3. Generate grocery lists from planned meals
4. Log actual meals consumed

#### Workout Planning
1. Add workout routines to your workout routine library
2. Schedule workouts on your calendar
3. Log completed workouts with details
4. Track calories burned and progress

#### Analytics
1. View daily, weekly, and monthly statistics
2. Monitor calorie intake vs. burn
3. Track macro distribution
4. Analyze workout consistency

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Basic UI components (Button, Card, etc.)
│   └── Layout.tsx      # Main layout component
├── pages/              # Page components
│   ├── HomePage.tsx    # Dashboard
│   ├── CalendarPage.tsx # Calendar view
│   ├── RecipesPage.tsx # Recipe management
│   ├── WorkoutRoutinesPage.tsx # Workout routine management
│   ├── GroceryListPage.tsx # Grocery list management
│   ├── AnalyticsPage.tsx # Analytics dashboard
│   └── ProfilePage.tsx # User profile
├── types/              # TypeScript type definitions
│   ├── index.ts        # Main types
│   └── store.ts        # Zustand store types
├── services/           # API services
│   └── api.ts          # Mock API service
├── utils/              # Utility functions
│   └── index.ts        # Helper functions
└── hooks/              # Custom React hooks
```

## 🎨 Design System

The app uses a modern, fitness-focused design system with:
- **Primary Colors**: Blue gradient theme
- **Typography**: Inter font family
- **Components**: Consistent button, card, and input styles
- **Animations**: Smooth transitions and hover effects
- **Responsive**: Mobile-first design approach

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Code Style

- **TypeScript**: Strict mode enabled
- **ESLint**: Configured for React and TypeScript
- **Prettier**: Code formatting (recommended)
- **Conventional Commits**: Use conventional commit messages

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
1. Connect your GitHub repository to Vercel
2. Configure build settings:
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Deploy automatically on push to main branch

### Deploy to Netlify
1. Connect your GitHub repository to Netlify
2. Configure build settings:
   - Build Command: `npm run build`
   - Publish Directory: `dist`
3. Deploy automatically on push to main branch

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Icons**: [Lucide React](https://lucide.dev/)
- **Calendar**: [React Calendar](https://github.com/wojtekmaj/react-calendar)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)

## 📞 Support

If you have any questions or need help, please:
1. Check the [Issues](https://github.com/your-repo/fitness-app/issues) page
2. Create a new issue with detailed information
3. Contact the development team

---

**Happy Fitness Tracking! 💪**
