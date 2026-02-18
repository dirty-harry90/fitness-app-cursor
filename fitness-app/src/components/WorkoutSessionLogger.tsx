import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Clock, Dumbbell, Save, X, Plus, Trash2, Search } from 'lucide-react';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { useWorkoutStore, useExerciseStore } from '@/types/store';
import { WorkoutRoutine, WorkoutSession, Exercise, ExerciseSet } from '@/types';

interface WorkoutSessionLoggerProps {
  isOpen: boolean;
  onClose: () => void;
  routine?: WorkoutRoutine;
}

export default function WorkoutSessionLogger({ isOpen, onClose, routine }: WorkoutSessionLoggerProps) {
  const { addSession, routines } = useWorkoutStore();
  const { exercises: availableExercises } = useExerciseStore();
  
  const [mode, setMode] = useState<'routine' | 'individual'>('routine');
  const [selectedRoutine, setSelectedRoutine] = useState<WorkoutRoutine | null>(routine || null);
  const [exercises, setExercises] = useState<Exercise[]>(routine?.exercises || []);
  const [sessionNotes, setSessionNotes] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  
  // Individual exercise logging state
  const [exerciseSearchQuery, setExerciseSearchQuery] = useState('');
  const [selectedExerciseForAdd, setSelectedExerciseForAdd] = useState<Exercise | null>(null);
  const [numSets, setNumSets] = useState(1);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setMode(routine ? 'routine' : 'routine');
      setSelectedRoutine(routine || null);
      setExercises(routine?.exercises || []);
      setSessionNotes('');
      setIsActive(false);
      setStartTime(null);
      setCurrentExerciseIndex(0);
      setCurrentSetIndex(0);
      setExerciseSearchQuery('');
      setSelectedExerciseForAdd(null);
      setNumSets(1);
    } else if (routine) {
      setMode('routine');
      setSelectedRoutine(routine);
      setExercises(routine.exercises.map(exercise => ({
        ...exercise,
        sets: (exercise.sets || []).map(set => ({
          ...set,
          weight: set.weight || 0,
          reps: set.reps || 0,
          duration: set.duration || 0,
          speed: set.speed || 0,
          restTime: set.restTime || 60,
        }))
      })));
    }
  }, [isOpen, routine]);

  // Update exercise
  const updateExercise = (exerciseId: string, updates: Partial<Exercise>) => {
    setExercises(prev => prev.map(exercise => 
      exercise.id === exerciseId ? { ...exercise, ...updates } : exercise
    ));
  };

  // Update set
  const updateSet = (exerciseId: string, setId: string, updates: Partial<ExerciseSet>) => {
    setExercises(prev => prev.map(exercise => {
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

  // Start workout
  const startWorkout = () => {
    setIsActive(true);
    setStartTime(new Date());
    setCurrentExerciseIndex(0);
    setCurrentSetIndex(0);
  };

  // Finish workout
  const finishWorkout = () => {
    const endTime = new Date();
    const duration = startTime 
      ? Math.round((endTime.getTime() - startTime.getTime()) / 1000 / 60) 
      : 0; // minutes

    // Calculate total duration from exercises if not using timer
    const calculatedDuration = exercises.reduce((total, exercise) => {
      const exerciseDuration = exercise.sets?.reduce((setTotal, set) => {
        return setTotal + (set.duration || 0);
      }, 0) || 0;
      return total + exerciseDuration;
    }, 0);

    const finalDuration = duration > 0 ? duration : calculatedDuration;

    // Normalize date to start of day to ensure consistent date filtering
    const sessionDate = new Date();
    sessionDate.setHours(0, 0, 0, 0);
    
    const session: WorkoutSession = {
      id: `session-${Date.now()}`,
      userId: 'current-user', // TODO: Get from auth
      routineId: selectedRoutine?.id,
      routineName: selectedRoutine?.name || (mode === 'individual' ? 'Custom Activity' : undefined),
      date: sessionDate,
      startTime: startTime || new Date(),
      endTime,
      exercises,
      totalDuration: finalDuration,
      notes: sessionNotes,
      createdAt: new Date(),
    };

    addSession(session);
    onClose();
  };

  // Add individual exercise
  const addIndividualExercise = () => {
    if (!selectedExerciseForAdd) return;

    // For cardio exercises, only create one set (they're continuous activities)
    const numSetsForExercise = 
      (selectedExerciseForAdd.type === 'duration-based-cardio' || 
       selectedExerciseForAdd.type === 'motion-based-cardio') 
        ? 1 
        : numSets;

    const newExercise: Exercise = {
      ...selectedExerciseForAdd,
      sets: Array.from({ length: numSetsForExercise }, (_, index) => ({
        id: `set-${Date.now()}-${index}`,
        setNumber: index + 1,
        weight: 0,
        reps: 0,
        duration: 0,
        speed: 0,
      }))
    };

    setExercises(prev => [...prev, newExercise]);
    setSelectedExerciseForAdd(null);
    setExerciseSearchQuery('');
    setNumSets(1);
  };

  // Remove exercise
  const removeExercise = (exerciseId: string) => {
    setExercises(prev => prev.filter(ex => ex.id !== exerciseId));
  };

  // Filter exercises for search
  const filteredExercises = availableExercises.filter(exercise =>
    exercise.name.toLowerCase().includes(exerciseSearchQuery.toLowerCase())
  );

  // Get current exercise and set
  const currentExercise = exercises[currentExerciseIndex];
  const currentSet = currentExercise?.sets?.[currentSetIndex];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">
                {isActive ? 'Active Workout' : 'Log Activity'}
              </h2>
              {selectedRoutine && mode === 'routine' && (
                <p className="text-gray-600">{selectedRoutine.name}</p>
              )}
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Mode Selection */}
          {!routine && !isActive && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>How would you like to log?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => {
                      setMode('routine');
                      setExercises([]);
                      setSelectedRoutine(null);
                    }}
                    className={`p-4 border-2 rounded-lg text-left transition-colors ${
                      mode === 'routine'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Dumbbell className="h-6 w-6 mb-2 text-blue-600" />
                    <h3 className="font-semibold">Use a Routine</h3>
                    <p className="text-sm text-gray-600 mt-1">Log a pre-existing workout routine</p>
                  </button>
                  <button
                    onClick={() => {
                      setMode('individual');
                      setExercises([]);
                      setSelectedRoutine(null);
                    }}
                    className={`p-4 border-2 rounded-lg text-left transition-colors ${
                      mode === 'individual'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Plus className="h-6 w-6 mb-2 text-blue-600" />
                    <h3 className="font-semibold">Individual Exercises</h3>
                    <p className="text-sm text-gray-600 mt-1">Log individual exercises or activities</p>
                  </button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Routine Selection */}
          {mode === 'routine' && !routine && !isActive && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Select Routine</CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  value={selectedRoutine?.id || ''}
                  onChange={(value) => {
                    const routine = routines.find(r => r.id === value);
                    setSelectedRoutine(routine || null);
                    setExercises(routine?.exercises || []);
                  }}
                  options={[
                    { value: '', label: 'Select a routine...' },
                    ...routines.map(routine => ({
                      value: routine.id,
                      label: routine.name
                    }))
                  ]}
                />
              </CardContent>
            </Card>
          )}

          {/* Individual Exercise Selection */}
          {mode === 'individual' && !isActive && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Add Exercise</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Search Exercise</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      type="text"
                      placeholder="Search for an exercise..."
                      value={exerciseSearchQuery}
                      onChange={(e) => setExerciseSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {exerciseSearchQuery && (
                  <div className="max-h-48 overflow-y-auto border rounded-lg">
                    {filteredExercises.length > 0 ? (
                      filteredExercises.slice(0, 10).map((exercise) => (
                        <button
                          key={exercise.id}
                          onClick={() => setSelectedExerciseForAdd(exercise)}
                          className={`w-full text-left p-3 hover:bg-gray-50 border-b last:border-b-0 ${
                            selectedExerciseForAdd?.id === exercise.id ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="font-medium">{exercise.name}</div>
                          <div className="text-sm text-gray-500 capitalize">
                            {exercise.type.replace(/-/g, ' ')} • {exercise.bodyPart}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="p-3 text-center text-gray-500 text-sm">
                        No exercises found
                      </div>
                    )}
                  </div>
                )}

                {selectedExerciseForAdd && (
                  <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium mb-2">{selectedExerciseForAdd.name}</h4>
                      <p className="text-sm text-gray-600">
                        Type: <span className="capitalize">{selectedExerciseForAdd.type.replace(/-/g, ' ')}</span>
                      </p>
                    </div>
                    
                    {(selectedExerciseForAdd.type === 'weight-based' || selectedExerciseForAdd.type === 'repetitive') && (
                      <div>
                        <label className="block text-sm font-medium mb-2">Number of Sets</label>
                        <Input
                          type="number"
                          min="1"
                          value={numSets}
                          onChange={(e) => setNumSets(Math.max(1, parseInt(e.target.value) || 1))}
                        />
                      </div>
                    )}

                    {(selectedExerciseForAdd.type === 'duration-based-cardio' || selectedExerciseForAdd.type === 'motion-based-cardio') && (
                      <div className="text-sm text-gray-600 bg-blue-50 p-2 rounded">
                        <p>Cardio exercises are recorded as a single continuous activity.</p>
                      </div>
                    )}

                    <Button onClick={addIndividualExercise} className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Exercise
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Workout Controls */}
          {!isActive && exercises.length > 0 && (
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-4">Ready to Start?</h3>
                  <div className="flex items-center justify-center space-x-4 text-sm text-gray-600 mb-6">
                    <div className="flex items-center">
                      <Dumbbell className="h-4 w-4 mr-1" />
                      {exercises.length} exercises
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {selectedRoutine?.estimatedDuration || 60} minutes
                    </div>
                  </div>
                  <Button 
                    onClick={startWorkout}
                    className="bg-green-600 hover:bg-green-700"
                    size="lg"
                  >
                    <Play className="h-5 w-5 mr-2" />
                    Start Workout
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Active Workout */}
          {isActive && currentExercise && currentSet && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Current Exercise</span>
                  <div className="text-sm text-gray-500">
                    {currentExerciseIndex + 1} of {exercises.length}
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold mb-2">{currentExercise.name}</h3>
                  <p className="text-gray-600">
                    Set {currentSetIndex + 1} of {currentExercise.sets?.length || 0}
                  </p>
                </div>

                <div className="space-y-4">
                  {currentExercise.type === 'weight-based' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Weight (lbs)</label>
                        <Input
                          type="number"
                          value={currentSet.weight || 0}
                          onChange={(e) => updateSet(currentExercise.id, currentSet.id, { 
                            weight: parseFloat(e.target.value) || 0 
                          })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Reps</label>
                        <Input
                          type="number"
                          value={currentSet.reps || 0}
                          onChange={(e) => updateSet(currentExercise.id, currentSet.id, { 
                            reps: parseInt(e.target.value) || 0 
                          })}
                        />
                      </div>
                    </div>
                  )}

                  {currentExercise.type === 'repetitive' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">Reps</label>
                      <Input
                        type="number"
                        value={currentSet.reps || 0}
                        onChange={(e) => updateSet(currentExercise.id, currentSet.id, { 
                          reps: parseInt(e.target.value) || 0 
                        })}
                      />
                    </div>
                  )}

                  {currentExercise.type === 'duration-based-cardio' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Duration (min)</label>
                        <Input
                          type="number"
                          value={currentSet.duration || 0}
                          onChange={(e) => updateSet(currentExercise.id, currentSet.id, { 
                            duration: parseFloat(e.target.value) || 0 
                          })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Speed (km/hr)</label>
                        <Input
                          type="number"
                          value={currentSet.speed || 0}
                          onChange={(e) => updateSet(currentExercise.id, currentSet.id, { 
                            speed: parseFloat(e.target.value) || 0 
                          })}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-center space-x-4 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (currentSetIndex < (currentExercise.sets?.length || 0) - 1) {
                        setCurrentSetIndex(currentSetIndex + 1);
                      } else if (currentExerciseIndex < exercises.length - 1) {
                        setCurrentExerciseIndex(currentExerciseIndex + 1);
                        setCurrentSetIndex(0);
                      } else {
                        // Workout complete
                        finishWorkout();
                      }
                    }}
                  >
                    {currentSetIndex < (currentExercise.sets?.length || 0) - 1 ? 'Next Set' :
                     currentExerciseIndex < exercises.length - 1 ? 'Next Exercise' : 'Finish Workout'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Exercise List */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Exercises ({exercises.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {exercises.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>No exercises added yet</p>
                    {mode === 'individual' && (
                      <p className="text-sm mt-2">Search and add exercises above</p>
                    )}
                  </div>
                ) : (
                  exercises.map((exercise, exerciseIndex) => (
                    <div key={exercise.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">
                          {exerciseIndex + 1}. {exercise.name}
                        </h4>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-500 capitalize">{exercise.type.replace(/-/g, ' ')}</span>
                          {mode === 'individual' && !isActive && (
                            <button
                              onClick={() => removeExercise(exercise.id)}
                              className="text-red-500 hover:text-red-700"
                              title="Remove exercise"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      
                      {mode === 'individual' && !isActive && (
                        <div className="space-y-3 mb-3">
                          {(exercise.sets || []).map((set, setIndex) => (
                            <div key={set.id} className="grid grid-cols-1 gap-2 p-2 bg-gray-50 rounded">
                              <div className="text-sm font-medium text-gray-700">Set {set.setNumber}</div>
                              
                              {exercise.type === 'weight-based' && (
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-xs text-gray-600 mb-1">Weight (lbs)</label>
                                    <Input
                                      type="number"
                                      value={set.weight || 0}
                                      onChange={(e) => updateSet(exercise.id, set.id, { 
                                        weight: parseFloat(e.target.value) || 0 
                                      })}
                                      className="text-sm"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs text-gray-600 mb-1">Reps</label>
                                    <Input
                                      type="number"
                                      value={set.reps || 0}
                                      onChange={(e) => updateSet(exercise.id, set.id, { 
                                        reps: parseInt(e.target.value) || 0 
                                      })}
                                      className="text-sm"
                                    />
                                  </div>
                                </div>
                              )}
                              
                              {exercise.type === 'repetitive' && (
                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">Reps</label>
                                  <Input
                                    type="number"
                                    value={set.reps || 0}
                                    onChange={(e) => updateSet(exercise.id, set.id, { 
                                      reps: parseInt(e.target.value) || 0 
                                    })}
                                    className="text-sm"
                                  />
                                </div>
                              )}
                              
                              {exercise.type === 'duration-based-cardio' && (
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-xs text-gray-600 mb-1">Duration (min)</label>
                                    <Input
                                      type="number"
                                      value={set.duration || 0}
                                      onChange={(e) => updateSet(exercise.id, set.id, { 
                                        duration: parseFloat(e.target.value) || 0 
                                      })}
                                      className="text-sm"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs text-gray-600 mb-1">Speed (km/hr)</label>
                                    <Input
                                      type="number"
                                      value={set.speed || 0}
                                      onChange={(e) => updateSet(exercise.id, set.id, { 
                                        speed: parseFloat(e.target.value) || 0 
                                      })}
                                      className="text-sm"
                                    />
                                  </div>
                                </div>
                              )}

                              {exercise.type === 'motion-based-cardio' && (
                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">Duration (min)</label>
                                  <Input
                                    type="number"
                                    value={set.duration || 0}
                                    onChange={(e) => updateSet(exercise.id, set.id, { 
                                      duration: parseFloat(e.target.value) || 0 
                                    })}
                                    className="text-sm"
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {mode === 'routine' && (
                        <div className="space-y-2">
                          {(exercise.sets || []).map((set, setIndex) => (
                            <div key={set.id} className="flex items-center space-x-2 text-sm">
                              <span className="w-8 text-gray-500">#{set.setNumber}</span>
                              
                              {exercise.type === 'weight-based' && (
                                <>
                                  <span>{set.weight || 0} lbs</span>
                                  <span>×</span>
                                  <span>{set.reps || 0} reps</span>
                                </>
                              )}
                              
                              {exercise.type === 'repetitive' && (
                                <span>{set.reps || 0} reps</span>
                              )}
                              
                              {exercise.type === 'duration-based-cardio' && (
                                <>
                                  <span>{set.duration || 0} min</span>
                                  <span>@</span>
                                  <span>{set.speed || 0} km/hr</span>
                                </>
                              )}

                              {exercise.type === 'motion-based-cardio' && (
                                <span>{set.duration || 0} min</span>
                              )}
                              
                              {set.restTime && set.restTime > 0 && (
                                <span className="text-gray-400">
                                  • {set.restTime}s rest
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                placeholder="Add any notes about your activity..."
                className="w-full border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            {!isActive && (
              <Button 
                onClick={finishWorkout}
                disabled={exercises.length === 0}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Save className="h-4 w-4 mr-2" />
                Log Activity
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
