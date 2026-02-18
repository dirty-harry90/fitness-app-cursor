import React, { useState } from 'react';
import { Plus, X, Dumbbell, Clock, Target, Save, Edit3, Trash2, Search } from 'lucide-react';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { useWorkoutStore, useExerciseStore } from '@/types/store';
import { WorkoutRoutine, Exercise, ExerciseSet } from '@/types';
import { bodyParts } from '@/data/exercises';
import CustomExerciseCreator from './CustomExerciseCreator';

interface WorkoutRoutineCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  routineToEdit?: WorkoutRoutine;
}

// Helper function to get exercises by body part, type, genre, and search term
const getFilteredExercises = (exercises: any[], bodyPart: string, exerciseType: string, genre: string, searchTerm: string) => {
  console.log('getFilteredExercises - input:', { 
    exercisesCount: exercises.length, 
    bodyPart, 
    exerciseType, 
    genre,
    searchTerm 
  });
  
  let filtered = exercises;
  
  // Filter by body part
  if (bodyPart !== 'all') {
    filtered = filtered.filter(exercise => exercise.bodyPart === bodyPart);
    console.log('After body part filter:', filtered.length);
  }
  
  // Filter by exercise type
  if (exerciseType !== 'all') {
    filtered = filtered.filter(exercise => exercise.type === exerciseType);
    console.log('After type filter:', filtered.length);
  }
  
  // Filter by genre
  if (genre !== 'all') {
    filtered = filtered.filter(exercise => exercise.genre === genre);
    console.log('After genre filter:', filtered.length);
  }
  
  // Filter by search term
  if (searchTerm.trim()) {
    const search = searchTerm.toLowerCase();
    filtered = filtered.filter(exercise => 
      exercise.name.toLowerCase().includes(search) ||
      exercise.description?.toLowerCase().includes(search) ||
      exercise.bodyPart.toLowerCase().includes(search)
    );
    console.log('After search filter:', filtered.length);
  }
  
  console.log('Final filtered exercises:', filtered.map(e => e.name));
  return filtered;
};

export default function WorkoutRoutineCreator({ isOpen, onClose, routineToEdit }: WorkoutRoutineCreatorProps) {
  const { addRoutine, updateRoutine } = useWorkoutStore();
  const { exercises, reloadDefaultExercises, addExercise } = useExerciseStore();
  
  // Debug logging
  React.useEffect(() => {
    console.log('WorkoutRoutineCreator - exercises loaded:', exercises.length);
    console.log('WorkoutRoutineCreator - sample exercises:', exercises.slice(0, 3));
  }, [exercises]);

  const [routineData, setRoutineData] = useState({
    name: routineToEdit?.name || '',
    description: routineToEdit?.description || '',
    difficulty: routineToEdit?.difficulty || 'beginner',
    category: routineToEdit?.category || 'full body',
    estimatedDuration: routineToEdit?.estimatedDuration || 60,
    tags: routineToEdit?.tags || [],
  });
  
  const [routineExercises, setRoutineExercises] = useState<Exercise[]>(
    routineToEdit?.exercises || []
  );

  // Update state when routineToEdit changes
  React.useEffect(() => {
    if (isOpen) {
      setRoutineData({
        name: routineToEdit?.name || '',
        description: routineToEdit?.description || '',
        difficulty: routineToEdit?.difficulty || 'beginner',
        category: routineToEdit?.category || 'full body',
        estimatedDuration: routineToEdit?.estimatedDuration || 60,
        tags: routineToEdit?.tags || [],
      });
      setRoutineExercises(routineToEdit?.exercises || []);
      // Reset filter states
      setSelectedBodyPart('all');
      setSelectedExerciseType('all');
      setSelectedGenre('all');
      setExerciseSearchTerm('');
      setShowExerciseLibrary(false);
      setShowCustomExerciseCreator(false);
    }
  }, [routineToEdit, isOpen]);
  
  const [showExerciseLibrary, setShowExerciseLibrary] = useState(false);
  const [showCustomExerciseCreator, setShowCustomExerciseCreator] = useState(false);
  const [selectedBodyPart, setSelectedBodyPart] = useState<string>('all');
  const [selectedExerciseType, setSelectedExerciseType] = useState<string>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [exerciseSearchTerm, setExerciseSearchTerm] = useState('');

  // Reload exercises when the exercise library opens to ensure we have the latest data
  React.useEffect(() => {
    if (showExerciseLibrary) {
      reloadDefaultExercises();
    }
  }, [showExerciseLibrary, reloadDefaultExercises]);

  // Create a new exercise from library data
  const createExercise = (exerciseData: any): Exercise => {
    // Determine exercise type based on category and equipment
    let exerciseType: 'weight-based' | 'repetitive' | 'motion-based-cardio' | 'duration-based-cardio' = 'repetitive';
    if (exerciseData.category === 'cardio') {
      exerciseType = 'duration-based-cardio';
    } else if (exerciseData.equipment && exerciseData.equipment.some((eq: string) => ['barbell', 'dumbbells'].includes(eq))) {
      exerciseType = 'weight-based';
    }

    return {
      id: `exercise-${Date.now()}-${Math.random()}`,
      name: exerciseData.title,
      bodyPart: exerciseData.bodyPart || 'general',
      type: exerciseType,
      category: exerciseData.category || 'strength',
      description: exerciseData.description,
      instructions: exerciseData.instructions || [],
      equipment: exerciseData.equipment || [],
      difficulty: exerciseData.difficulty || 'beginner',
      estimatedDuration: exerciseData.estimatedDuration || 30,
      estimatedCaloriesBurned: exerciseData.estimatedCaloriesBurned || 100,
      imageUrl: exerciseData.imageUrl,
      createdBy: 'current-user',
      isShared: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      sets: [
        {
          id: `set-${Date.now()}-${Math.random()}`,
          setNumber: 1,
          weight: exerciseType === 'weight-based' ? 0 : undefined,
          reps: exerciseType !== 'duration-based-cardio' ? 0 : undefined,
          duration: exerciseType === 'duration-based-cardio' ? 0 : undefined,
          speed: exerciseType === 'duration-based-cardio' ? 0 : undefined,
          restTime: 60, // Default 60 seconds rest
        }
      ],
      notes: ''
    };
  };

  // Add exercise from library
  const addExerciseFromLibrary = (exerciseData: any) => {
    const newExercise = createExercise(exerciseData);
    setRoutineExercises(prev => [...prev, newExercise]);
    setShowExerciseLibrary(false);
  };

  const addCustomExercise = (exercise: Exercise) => {
    // Add to exercise store first
    addExercise(exercise);
    // Add to routine
    setRoutineExercises(prev => [...prev, exercise]);
    setShowCustomExerciseCreator(false);
  };


  // Update exercise
  const updateExercise = (exerciseId: string, updates: Partial<Exercise>) => {
    setRoutineExercises(prev => prev.map(exercise => 
      exercise.id === exerciseId ? { ...exercise, ...updates } : exercise
    ));
  };

  // Remove exercise
  const removeExercise = (exerciseId: string) => {
    setRoutineExercises(prev => prev.filter(exercise => exercise.id !== exerciseId));
  };

  // Add set to exercise
  const addSetToExercise = (exerciseId: string) => {
    setRoutineExercises(prev => prev.map(exercise => {
      if (exercise.id === exerciseId) {
        const newSet: ExerciseSet = {
          id: `set-${Date.now()}-${Math.random()}`,
          setNumber: (exercise.sets?.length || 0) + 1,
          weight: exercise.type === 'weight-based' ? 0 : undefined,
          reps: (exercise.type === 'repetitive' || exercise.type === 'motion-based-cardio' || exercise.type === 'weight-based') ? 0 : undefined,
          duration: (exercise.type === 'duration-based-cardio' || exercise.type === 'motion-based-cardio') ? 0 : undefined,
          speed: exercise.type === 'duration-based-cardio' ? 0 : undefined,
          restTime: 60,
        };
        return { ...exercise, sets: [...(exercise.sets || []), newSet] };
      }
      return exercise;
    }));
  };

  // Remove set from exercise
  const removeSetFromExercise = (exerciseId: string, setId: string) => {
    setRoutineExercises(prev => prev.map(exercise => {
      if (exercise.id === exerciseId) {
        const filteredSets = (exercise.sets || []).filter(set => set.id !== setId);
        // Renumber sets
        const renumberedSets = filteredSets.map((set, index) => ({
          ...set,
          setNumber: index + 1
        }));
        return { ...exercise, sets: renumberedSets };
      }
      return exercise;
    }));
  };

  // Update set
  const updateSet = (exerciseId: string, setId: string, updates: Partial<ExerciseSet>) => {
    setRoutineExercises(prev => prev.map(exercise => {
      if (exercise.id === exerciseId) {
        return {
          ...exercise,
          sets: (exercise.sets || []).map(set => 
            set.id === setId ? { ...set, ...updates } : set
          )
        };
      }
      return exercise;
    }));
  };

  // Save routine
  const handleSave = () => {
    if (!routineData.name.trim()) {
      alert('Please enter a routine name');
      return;
    }

    if (routineExercises.length === 0) {
      alert('Please add at least one exercise');
      return;
    }

    const routine: WorkoutRoutine = {
      id: routineToEdit?.id || `routine-${Date.now()}`,
      name: routineData.name,
      description: routineData.description,
      exercises: routineExercises,
      estimatedDuration: routineData.estimatedDuration,
      difficulty: routineData.difficulty as 'beginner' | 'intermediate' | 'advanced',
      category: routineData.category,
      tags: routineData.tags,
      createdBy: 'current-user', // TODO: Get from auth
      isPublic: false,
      createdAt: routineToEdit?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    console.log('WorkoutRoutineCreator - handleSave called');
    console.log('WorkoutRoutineCreator - routine data:', routine);
    
    if (routineToEdit) {
      console.log('WorkoutRoutineCreator - updating routine:', routineToEdit.id);
      updateRoutine(routineToEdit.id, routine);
    } else {
      console.log('WorkoutRoutineCreator - adding new routine');
      addRoutine(routine);
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {routineToEdit ? 'Edit Workout Routine' : 'Create Workout Routine'}
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Routine Details */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="h-5 w-5 mr-2" />
                Routine Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Routine Name</label>
                  <Input
                    value={routineData.name}
                    onChange={(e) => setRoutineData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Upper Body Strength"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Difficulty</label>
                  <Select
                    value={routineData.difficulty}
                    onChange={(value) => setRoutineData(prev => ({ ...prev, difficulty: value }))}
                    options={[
                      { value: 'beginner', label: 'Beginner' },
                      { value: 'intermediate', label: 'Intermediate' },
                      { value: 'advanced', label: 'Advanced' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <Select
                    value={routineData.category}
                    onChange={(value) => setRoutineData(prev => ({ ...prev, category: value }))}
                    options={[
                      { value: 'full body', label: 'Full Body' },
                      { value: 'upper body', label: 'Upper Body' },
                      { value: 'lower body', label: 'Lower Body' },
                      { value: 'cardio', label: 'Cardio' },
                      { value: 'strength', label: 'Strength' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Estimated Duration (minutes)</label>
                  <Input
                    type="number"
                    value={routineData.estimatedDuration}
                    onChange={(e) => setRoutineData(prev => ({ ...prev, estimatedDuration: parseInt(e.target.value) || 60 }))}
                    min="1"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={routineData.description}
                  onChange={(e) => setRoutineData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your routine..."
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Exercises */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <Dumbbell className="h-5 w-5 mr-2" />
                  Exercises ({routineExercises.length})
                </CardTitle>
                <div className="space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowExerciseLibrary(true)}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    From Library
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCustomExerciseCreator(true)}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Custom Exercise
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {routineExercises.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Dumbbell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No exercises added yet</p>
                  <p className="text-sm">Add exercises from the library or create custom ones</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {routineExercises.map((exercise, exerciseIndex) => (
                    <Card key={exercise.id} className="border-l-4 border-l-blue-500">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg">
                              {exerciseIndex + 1}. {exercise.name}
                            </CardTitle>
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                              <span className="capitalize">{exercise.type}</span>
                              <span>•</span>
                              <span>{exercise.sets?.length || 0} sets</span>
                              <span>•</span>
                              <span className="capitalize">{exercise.category}</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => addSetToExercise(exercise.id)}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add Set
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => removeExercise(exercise.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {/* Exercise Settings */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div className="relative">
                            <label className="block text-sm font-medium mb-1">Exercise Name</label>
                            <Input
                              value={exercise.name}
                              onChange={(e) => {
                                const value = e.target.value;
                                updateExercise(exercise.id, { name: value });
                              }}
                              onBlur={(e) => {
                                // On blur, check for exact match and auto-populate
                                const value = e.target.value.trim();
                                if (value) {
                                  const matchingExercise = exercises.find(ex => 
                                    ex.name.toLowerCase() === value.toLowerCase()
                                  );
                                  if (matchingExercise) {
                                    setTimeout(() => {
                                      updateExercise(exercise.id, {
                                        name: matchingExercise.name,
                                        type: matchingExercise.type,
                                        category: matchingExercise.category,
                                        bodyPart: matchingExercise.bodyPart,
                                        genre: matchingExercise.genre,
                                      });
                                    }, 100);
                                  }
                                }
                              }}
                              placeholder="Type exercise name (e.g., Assisted Dip)"
                            />
                            {exercise.name && exercise.name.length > 1 && (
                              <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                {exercises
                                  .filter(ex => 
                                    ex.name.toLowerCase().includes(exercise.name.toLowerCase()) &&
                                    ex.name.toLowerCase() !== exercise.name.toLowerCase()
                                  )
                                  .slice(0, 5)
                                  .map((ex) => (
                                    <button
                                      key={ex.id}
                                      type="button"
                                      onMouseDown={(e) => {
                                        // Prevent input blur event so click can complete
                                        e.preventDefault();
                                      }}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        // Update all exercise fields including name
                                        updateExercise(exercise.id, {
                                          name: ex.name,
                                          type: ex.type,
                                          category: ex.category,
                                          bodyPart: ex.bodyPart,
                                          genre: ex.genre,
                                        });
                                      }}
                                      className="w-full text-left px-3 py-2 hover:bg-gray-100 border-b last:border-b-0"
                                    >
                                      <div className="font-medium">{ex.name}</div>
                                      <div className="text-xs text-gray-500">
                                        {ex.type.replace(/-/g, ' ')} • {ex.bodyPart}
                                      </div>
                                    </button>
                                  ))}
                              </div>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">Type</label>
                            <Select
                              value={exercise.type}
                              onChange={(value) => updateExercise(exercise.id, { type: value as any })}
                              options={[
                                { value: 'weight-based', label: 'Weight + Reps' },
                                { value: 'repetitive', label: 'Reps Only' },
                                { value: 'duration-based-cardio', label: 'Cardio (Duration + Speed)' },
                                { value: 'motion-based-cardio', label: 'Cardio (Reps or Duration)' },
                              ]}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">Category</label>
                            <Input
                              value={exercise.category}
                              onChange={(e) => updateExercise(exercise.id, { category: e.target.value })}
                              placeholder="e.g., chest, legs"
                            />
                          </div>
                        </div>

                        {/* Sets */}
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-900">Sets</h4>
                          {(exercise.sets || []).map((set, setIndex) => (
                            <div key={set.id} className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                              <span className="font-medium text-gray-600 w-8">#{set.setNumber}</span>
                              
                              {exercise.type === 'weight-based' && (
                                <>
                                  <div className="flex-1">
                                    <label className="block text-xs text-gray-500 mb-1">Weight (lbs)</label>
                                    <Input
                                      type="number"
                                      value={set.weight || 0}
                                      onChange={(e) => updateSet(exercise.id, set.id, { weight: parseFloat(e.target.value) || 0 })}
                                      className="w-20"
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <label className="block text-xs text-gray-500 mb-1">Reps</label>
                                    <Input
                                      type="number"
                                      value={set.reps || 0}
                                      onChange={(e) => updateSet(exercise.id, set.id, { reps: parseInt(e.target.value) || 0 })}
                                      className="w-20"
                                    />
                                  </div>
                                </>
                              )}
                              
                              {exercise.type === 'repetitive' && (
                                <div className="flex-1">
                                  <label className="block text-xs text-gray-500 mb-1">Reps</label>
                                  <Input
                                    type="number"
                                    value={set.reps || 0}
                                    onChange={(e) => updateSet(exercise.id, set.id, { reps: parseInt(e.target.value) || 0 })}
                                    className="w-20"
                                  />
                                </div>
                              )}
                              
                              {exercise.type === 'duration-based-cardio' && (
                                <>
                                  <div className="flex-1">
                                    <label className="block text-xs text-gray-500 mb-1">Duration (min)</label>
                                    <Input
                                      type="number"
                                      value={set.duration || 0}
                                      onChange={(e) => updateSet(exercise.id, set.id, { duration: parseFloat(e.target.value) || 0 })}
                                      className="w-20"
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <label className="block text-xs text-gray-500 mb-1">Speed (km/hr)</label>
                                    <Input
                                      type="number"
                                      value={set.speed || 0}
                                      onChange={(e) => updateSet(exercise.id, set.id, { speed: parseFloat(e.target.value) || 0 })}
                                      className="w-20"
                                    />
                                  </div>
                                </>
                              )}
                              
                              {exercise.type === 'motion-based-cardio' && (
                                <>
                                  <div className="flex-1">
                                    <label className="block text-xs text-gray-500 mb-1">Reps (e.g., 20 burpees)</label>
                                    <Input
                                      type="number"
                                      value={set.reps || 0}
                                      onChange={(e) => updateSet(exercise.id, set.id, { 
                                        reps: parseInt(e.target.value) || 0,
                                        duration: 0 // Clear duration if reps entered
                                      })}
                                      className="w-20"
                                      placeholder="0"
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <label className="block text-xs text-gray-500 mb-1">OR Duration (min) (e.g., 15 mins skipping)</label>
                                    <Input
                                      type="number"
                                      value={set.duration || 0}
                                      onChange={(e) => updateSet(exercise.id, set.id, { 
                                        duration: parseFloat(e.target.value) || 0,
                                        reps: 0 // Clear reps if duration entered
                                      })}
                                      className="w-20"
                                      placeholder="0"
                                    />
                                  </div>
                                </>
                              )}
                              
                              <div className="flex-1">
                                <label className="block text-xs text-gray-500 mb-1">Rest (sec)</label>
                                <Input
                                  type="number"
                                  value={set.restTime || 0}
                                  onChange={(e) => updateSet(exercise.id, set.id, { restTime: parseInt(e.target.value) || 0 })}
                                  className="w-20"
                                />
                              </div>
                              
                              {(exercise.sets?.length || 0) > 1 && (
                                <button
                                  onClick={() => removeSetFromExercise(exercise.id, set.id)}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Exercise Library Modal */}
          {showExerciseLibrary && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
              <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">Exercise Library ({exercises.length} exercises)</h3>
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={reloadDefaultExercises}
                        className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded"
                        title="Reload exercises"
                      >
                        Reload
                      </button>
                      <button onClick={() => setShowExerciseLibrary(false)}>
                        <X className="h-6 w-6" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {/* Search Input */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Search Exercises</label>
                      <Input
                        placeholder="Search by name, description, or body part..."
                        value={exerciseSearchTerm}
                        onChange={(e) => setExerciseSearchTerm(e.target.value)}
                        className="w-full"
                      />
                    </div>
                    
                    {/* Filter Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Body Part</label>
                        <Select
                          value={selectedBodyPart}
                          onChange={(value) => setSelectedBodyPart(value)}
                          options={[
                            { value: 'all', label: 'All Body Parts' },
                            { value: 'Chest', label: 'Chest' },
                            { value: 'Shoulder', label: 'Shoulder' },
                            { value: 'Biceps', label: 'Biceps' },
                            { value: 'Triceps', label: 'Triceps' },
                            { value: 'Leg', label: 'Leg' },
                            { value: 'Back', label: 'Back' },
                            { value: 'Glute', label: 'Glute' },
                            { value: 'Abdominal', label: 'Abdominal' },
                            { value: 'Calves', label: 'Calves' },
                            { value: 'Forearm & Grip', label: 'Forearm & Grip' },
                            { value: 'Forearm Extensor', label: 'Forearm Extensor' },
                            { value: 'Neck', label: 'Neck' },
                            { value: 'All body', label: 'All body' }
                          ]}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Exercise Type</label>
                        <Select
                          value={selectedExerciseType}
                          onChange={(value) => setSelectedExerciseType(value)}
                          options={[
                            { value: 'all', label: 'All Types' },
                            { value: 'weight-based', label: 'Weight Based' },
                            { value: 'repetitive', label: 'Repetitive' },
                            { value: 'motion-based-cardio', label: 'Motion Based Cardio' },
                            { value: 'duration-based-cardio', label: 'Duration Based Cardio' }
                          ]}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Genre</label>
                        <Select
                          value={selectedGenre}
                          onChange={(value) => setSelectedGenre(value)}
                          options={[
                            { value: 'all', label: 'All Genres' },
                            { value: 'Gym& Weightlifting', label: 'Gym & Weightlifting' },
                            { value: 'Outdoor activity', label: 'Outdoor Activity' }
                          ]}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
                      {getFilteredExercises(exercises, selectedBodyPart, selectedExerciseType, selectedGenre, exerciseSearchTerm).length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <Dumbbell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                          <p>No exercises found</p>
                          <p className="text-sm">Try adjusting your search or filters</p>
                        </div>
                      ) : (
                        getFilteredExercises(exercises, selectedBodyPart, selectedExerciseType, selectedGenre, exerciseSearchTerm).map((exercise) => (
                          <button
                            key={exercise.id}
                            onClick={() => addExerciseFromLibrary(exercise)}
                            className="text-left p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            <div className="font-medium">{exercise.name}</div>
                            <div className="text-sm text-gray-600">
                              {exercise.category} • {exercise.bodyPart} • {exercise.type}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {exercise.difficulty} • {exercise.estimatedDuration} min
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
              <Save className="h-4 w-4 mr-2" />
              {routineToEdit ? 'Update Routine' : 'Create Routine'}
            </Button>
          </div>
        </div>
      </div>

      {/* Custom Exercise Creator Modal */}
      <CustomExerciseCreator
        isOpen={showCustomExerciseCreator}
        onClose={() => setShowCustomExerciseCreator(false)}
        onSave={addCustomExercise}
      />
    </div>
  );
}
