import React, { useState } from 'react';
import { 
  Database, 
  RefreshCw, 
  Download, 
  Upload, 
  Trash2, 
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { 
  useRecipeStore, 
  useMealLogStore, 
  useWeightLogStore, 
  useJournalEntryStore,
  useExerciseStore,
  useWorkoutLogStore
} from '@/types/store';
import toast from 'react-hot-toast';

export default function DataManagementPage() {
  const [expandedStore, setExpandedStore] = useState<string | null>(null);
  
  // Get all stores
  const recipeStore = useRecipeStore();
  const mealLogStore = useMealLogStore();
  const weightLogStore = useWeightLogStore();
  const journalStore = useJournalEntryStore();
  const exerciseStore = useExerciseStore();
  const workoutLogStore = useWorkoutLogStore();

  const stores = [
    {
      name: 'Recipes',
      key: 'recipe-storage',
      store: recipeStore,
      data: recipeStore.recipes,
      restoreFunction: () => recipeStore.restoreDefaultRecipes(),
      count: recipeStore.recipes.length
    },
    {
      name: 'Meal Logs',
      key: 'meal-log-storage',
      store: mealLogStore,
      data: mealLogStore.mealLogs,
      restoreFunction: null,
      count: mealLogStore.mealLogs.length
    },
    {
      name: 'Weight Logs',
      key: 'weight-log-storage',
      store: weightLogStore,
      data: weightLogStore.weightLogs,
      restoreFunction: null,
      count: weightLogStore.weightLogs.length
    },
    {
      name: 'Journal Entries',
      key: 'journal-entry-storage',
      store: journalStore,
      data: journalStore.getAllJournalEntries(),
      restoreFunction: null,
      count: journalStore.getAllJournalEntries().length
    },
    {
      name: 'Exercises',
      key: 'exercise-storage',
      store: exerciseStore,
      data: exerciseStore.exercises,
      restoreFunction: null,
      count: exerciseStore.exercises.length
    },
    {
      name: 'Workout Logs',
      key: 'workout-log-storage',
      store: workoutLogStore,
      data: workoutLogStore.workoutLogs,
      restoreFunction: null,
      count: workoutLogStore.workoutLogs.length
    }
  ];

  const exportAllData = () => {
    const allData = {
      exportedAt: new Date().toISOString(),
      recipes: recipeStore.recipes,
      mealLogs: mealLogStore.mealLogs,
      weightLogs: weightLogStore.weightLogs,
      journalEntries: journalStore.getAllJournalEntries(),
      exercises: exerciseStore.exercises,
      workoutLogs: workoutLogStore.workoutLogs
    };

    const dataStr = JSON.stringify(allData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `fitness-app-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    toast.success('Data exported successfully!');
  };

  const clearStore = (storeName: string, storeKey: string) => {
    if (window.confirm(`Are you sure you want to clear all ${storeName}? This cannot be undone.`)) {
      localStorage.removeItem(storeKey);
      window.location.reload();
    }
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear ALL data? This will reset the entire app and cannot be undone.')) {
      stores.forEach(store => {
        localStorage.removeItem(store.key);
      });
      localStorage.clear();
      window.location.reload();
    }
  };

  const restoreDefaults = () => {
    if (window.confirm('This will restore default recipes and reload the app. Continue?')) {
      recipeStore.restoreDefaultRecipes();
      toast.success('Default recipes restored!');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  const getStoreStatus = (count: number) => {
    if (count === 0) return { icon: XCircle, color: 'text-red-500', status: 'Empty' };
    if (count < 5) return { icon: AlertTriangle, color: 'text-yellow-500', status: 'Low Data' };
    return { icon: CheckCircle, color: 'text-green-500', status: 'Healthy' };
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <Database className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Data Management</h1>
              <p className="text-gray-600">Monitor, backup, and restore your fitness app data</p>
            </div>
          </div>
          
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-3">
            <Button onClick={exportAllData} className="bg-blue-600 hover:bg-blue-700">
              <Download className="h-4 w-4 mr-2" />
              Export All Data
            </Button>
            <Button onClick={restoreDefaults} className="bg-green-600 hover:bg-green-700">
              <RefreshCw className="h-4 w-4 mr-2" />
              Restore Default Recipes
            </Button>
            <Button 
              onClick={clearAllData} 
              variant="outline"
              className="border-red-300 text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All Data
            </Button>
          </div>
        </div>

        {/* Data Store Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {stores.map((store) => {
            const status = getStoreStatus(store.count);
            const StatusIcon = status.icon;
            
            return (
              <Card key={store.key} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-lg">{store.name}</span>
                    <StatusIcon className={`h-5 w-5 ${status.color}`} />
                  </CardTitle>
                  <CardDescription>
                    {store.count} items • {status.status}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => setExpandedStore(expandedStore === store.key ? null : store.key)}
                    >
                      {expandedStore === store.key ? 'Hide Details' : 'Show Details'}
                    </Button>
                    
                    {store.restoreFunction && (
                      <Button 
                        size="sm"
                        className="w-full bg-green-600 hover:bg-green-700"
                        onClick={() => {
                          store.restoreFunction();
                          toast.success(`${store.name} restored!`);
                        }}
                      >
                        Restore Defaults
                      </Button>
                    )}
                    
                    <Button 
                      variant="outline"
                      size="sm"
                      className="w-full border-red-300 text-red-700 hover:bg-red-50"
                      onClick={() => clearStore(store.name, store.key)}
                    >
                      Clear {store.name}
                    </Button>
                  </div>
                  
                  {expandedStore === store.key && (
                    <div className="mt-4">
                      <h4 className="font-medium text-sm text-gray-700 mb-2">Data Preview:</h4>
                      <div className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-40">
                        <pre>{JSON.stringify(store.data.slice(0, 2), null, 2)}</pre>
                        {store.data.length > 2 && (
                          <p className="text-gray-500 mt-2">... and {store.data.length - 2} more items</p>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Troubleshooting Guide */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <span>Troubleshooting Data Loss</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Common Issues & Solutions:</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li><strong>Missing Recipes:</strong> Click "Restore Default Recipes" to get basic recipes back</li>
                  <li><strong>Empty Meal Logs:</strong> Meal logs are cleared on hot reloads - this is normal during development</li>
                  <li><strong>Missing Journal Entries:</strong> These persist automatically - check if you saved them properly</li>
                  <li><strong>All Data Gone:</strong> Use "Export All Data" regularly to backup your information</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Prevention Tips:</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Export your data regularly using the "Export All Data" button</li>
                  <li>• Avoid clearing browser data/localStorage</li>
                  <li>• Save journal entries before changing dates</li>
                  <li>• Use the restore functions when data goes missing</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
