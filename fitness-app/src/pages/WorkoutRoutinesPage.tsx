import React, { useState } from 'react';
import { Plus, Search, Filter, Play, Edit3, Trash2, Copy, Dumbbell, Clock, Target, Save } from 'lucide-react';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { useWorkoutStore } from '@/types/store';
import { WorkoutRoutine } from '@/types';
import WorkoutRoutineCreator from '@/components/WorkoutRoutineCreator';
import WorkoutSessionLogger from '@/components/WorkoutSessionLogger';

export default function WorkoutRoutinesPage() {
  const { routines, deleteRoutine, duplicateRoutine } = useWorkoutStore();
  
  // Debug logging
  React.useEffect(() => {
    console.log('WorkoutRoutinesPage - routines loaded:', routines);
    console.log('WorkoutRoutinesPage - routines count:', routines.length);
    
    // Also check localStorage directly
    const stored = localStorage.getItem('workout-storage');
    console.log('WorkoutRoutinesPage - localStorage workout-storage:', stored);
  }, [routines]);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [routineToEdit, setRoutineToEdit] = useState<WorkoutRoutine | undefined>();
  const [isWorkoutLoggerOpen, setIsWorkoutLoggerOpen] = useState(false);
  const [routineToLog, setRoutineToLog] = useState<WorkoutRoutine | undefined>();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');

  // Filter routines
  const filteredRoutines = routines.filter(routine => {
    const matchesSearch = routine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         routine.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || routine.category === filterCategory;
    const matchesDifficulty = filterDifficulty === 'all' || routine.difficulty === filterDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  // Calculate routine stats
  const getRoutineStats = (routine: WorkoutRoutine) => {
    const totalSets = routine.exercises.reduce((sum, exercise) => sum + (exercise.sets?.length || 0), 0);
    const totalVolume = routine.exercises.reduce((sum, exercise) => {
      return sum + (exercise.sets || []).reduce((setSum, set) => {
        if (exercise.type === 'weight-based' && set.weight && set.reps) {
          return setSum + (set.weight * set.reps);
        }
        return setSum;
      }, 0);
    }, 0);
    
    return { totalSets, totalVolume };
  };

  // Handle edit routine
  const handleEditRoutine = (routine: WorkoutRoutine) => {
    setRoutineToEdit(routine);
    setIsCreatorOpen(true);
  };

  // Handle delete routine
  const handleDeleteRoutine = (routineId: string, routineName: string) => {
    if (window.confirm(`Are you sure you want to delete "${routineName}"? This action cannot be undone.`)) {
      deleteRoutine(routineId);
    }
  };

  // Handle duplicate routine
  const handleDuplicateRoutine = (routineId: string) => {
    duplicateRoutine(routineId);
  };

  // Handle log workout
  const handleLogWorkout = (routine: WorkoutRoutine) => {
    setRoutineToLog(routine);
    setIsWorkoutLoggerOpen(true);
  };

  // Close creator and reset state
  const handleCloseCreator = () => {
    setIsCreatorOpen(false);
    setRoutineToEdit(undefined);
  };

  // Close workout logger and reset state
  const handleCloseWorkoutLogger = () => {
    setIsWorkoutLoggerOpen(false);
    setRoutineToLog(undefined);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Workout Routines</h1>
          <p className="text-gray-600 mt-1">Create and manage your workout routines</p>
        </div>
        <div className="flex space-x-3">
          <Button 
            onClick={() => setIsCreatorOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Routine
          </Button>
          <Button 
            variant="outline"
            onClick={() => {
              console.log('Test button - Current routines:', routines);
              console.log('Test button - Store state:', useWorkoutStore.getState());
            }}
          >
            Debug Store
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search routines..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Categories</option>
                  <option value="full body">Full Body</option>
                  <option value="upper body">Upper Body</option>
                  <option value="lower body">Lower Body</option>
                  <option value="cardio">Cardio</option>
                  <option value="strength">Strength</option>
                </select>
              </div>
              <div>
                <select
                  value={filterDifficulty}
                  onChange={(e) => setFilterDifficulty(e.target.value)}
                  className="p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Routines Grid */}
      {filteredRoutines.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Dumbbell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {routines.length === 0 ? 'No routines yet' : 'No routines match your filters'}
            </h3>
            <p className="text-gray-500 mb-6">
              {routines.length === 0 
                ? 'Create your first workout routine to get started'
                : 'Try adjusting your search or filter criteria'
              }
            </p>
            {routines.length === 0 && (
              <Button 
                onClick={() => setIsCreatorOpen(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Routine
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRoutines.map((routine) => {
            const stats = getRoutineStats(routine);
            return (
              <Card key={routine.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-1">{routine.name}</CardTitle>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {routine.description || 'No description'}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1 ml-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditRoutine(routine)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDuplicateRoutine(routine.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteRoutine(routine.id, routine.name)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {routine.exercises.length}
                      </div>
                      <div className="text-xs text-gray-500">Exercises</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {stats.totalSets}
                      </div>
                      <div className="text-xs text-gray-500">Total Sets</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {routine.estimatedDuration}
                      </div>
                      <div className="text-xs text-gray-500">Minutes</div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex items-center space-x-2 mb-4">
                    <Badge 
                      variant={routine.difficulty === 'beginner' ? 'success' : 
                              routine.difficulty === 'intermediate' ? 'warning' : 'error'}
                    >
                      {routine.difficulty}
                    </Badge>
                    <Badge variant="secondary">
                      {routine.category}
                    </Badge>
                  </div>

                  {/* Exercise List */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-700">Exercises:</h4>
                    <div className="space-y-1">
                      {routine.exercises.slice(0, 3).map((exercise, index) => (
                        <div key={exercise.id} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">
                            {index + 1}. {exercise.name}
                          </span>
                          <span className="text-gray-400">
                            {exercise.sets?.length || 0} sets
                          </span>
                        </div>
                      ))}
                      {routine.exercises.length > 3 && (
                        <div className="text-sm text-gray-400">
                          +{routine.exercises.length - 3} more exercises
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 mt-4 pt-4 border-t">
                    <Button 
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={() => handleLogWorkout(routine)}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Log Workout
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Routine Creator Modal */}
      <WorkoutRoutineCreator
        isOpen={isCreatorOpen}
        onClose={handleCloseCreator}
        routineToEdit={routineToEdit}
      />

      {/* Workout Session Logger Modal */}
      <WorkoutSessionLogger
        isOpen={isWorkoutLoggerOpen}
        onClose={handleCloseWorkoutLogger}
        routine={routineToLog}
      />
    </div>
  );
}