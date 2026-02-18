import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Utensils,
  Dumbbell,
  ShoppingCart,
  BarChart3,
  User,
  LogOut,
  BookOpen,
  Target,
  Database
} from 'lucide-react';
import { useUserStore } from '@/types/store';

const navigation = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Goals', href: '/goals', icon: Target },
  { name: 'Workout Routines', href: '/workout-routines', icon: Dumbbell },
  { name: 'Recipes', href: '/recipes', icon: Utensils },
  { name: 'Diary', href: '/diary', icon: BookOpen },
  { name: 'Grocery List', href: '/grocery-list', icon: ShoppingCart },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Data Manager', href: '/data-management', icon: Database },
  { name: 'Profile', href: '/profile', icon: User },
];

export default function Navigation() {
  const location = useLocation();
  const { user, logout } = useUserStore();

  // Resolve display name and initial (prefer first/last name, then saved profile, then user.name)
  let displayName = 'User';
  try {
    const saved = localStorage.getItem('profile-data');
    const parsed = saved ? JSON.parse(saved) : null as any;
    const firstName = user?.firstName || parsed?.firstName;
    const lastName = user?.lastName || parsed?.lastName;
    const combined = [firstName, lastName].filter(Boolean).join(' ').trim();
    displayName = combined || user?.name || parsed?.name || 'User';
  } catch {}
  const initial = displayName.trim().charAt(0).toUpperCase() || 'U';

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col">
        <div className="flex flex-col flex-grow pt-5 bg-white overflow-y-auto border-r border-gray-200">
          <div className="flex items-center flex-shrink-0 px-4">
            <h1 className="text-xl font-bold text-gray-900">Fitness App</h1>
          </div>
          <div className="mt-5 flex-grow flex flex-col">
            <nav className="flex-1 px-2 space-y-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`${
                      isActive
                        ? 'bg-blue-50 border-blue-500 text-blue-700'
                        : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    } group flex items-center px-2 py-2 text-sm font-medium rounded-md border-l-4`}
                  >
                    <item.icon
                      className={`${
                        isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                      } mr-3 flex-shrink-0 h-5 w-5`}
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                  <span className="text-sm font-medium text-white">
                    {initial}
                  </span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-700">{displayName}</p>
                <button
                  onClick={logout}
                  className="text-xs text-gray-500 hover:text-gray-700 flex items-center"
                >
                  <LogOut className="h-3 w-3 mr-1" />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu button */}
      <div className="md:hidden">
        <button
          type="button"
          className="bg-gray-50 inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
        >
          <span className="sr-only">Open main menu</span>
          <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
