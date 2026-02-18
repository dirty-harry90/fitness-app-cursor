import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Clock, 
  Flame, 
  Star, 
  Edit, 
  Share, 
  Trash2,
  Target,
  Zap,
  Calendar,
  Play
} from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { useExerciseStore } from '@/types/store';
import { formatDuration } from '@/utils';
import toast from 'react-hot-toast';

export default function ExerciseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getExerciseById, deleteExercise } = useExerciseStore();
  const [showAddToCalendar, setShowAddToCalendar] = useState(false);

  // Get exercise from store
  const exercise = getExerciseById(id || '');

  if (!exercise) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Exercise not found</h2>
        <Button onClick={() => navigate('/workout-routines')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Workout Routines
        </Button>
      </div>
    );
  }

  const difficultyColors = {
    beginner: 'success',
    intermediate: 'warning',
    advanced: 'error',
  } as const;

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this exercise?')) {
      deleteExercise(exercise.id);
      toast.success('Exercise deleted successfully');
      navigate('/workout-routines');
    }
  };

  const handleAddToCalendar = () => {
    // In a real app, this would open a modal to select date and time
    toast.success('Exercise added to calendar!');
    setShowAddToCalendar(false);
  };

  const handleLogWorkout = () => {
    // In a real app, this would open a modal to log the workout
    toast.success('Workout logged successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => navigate('/exercises')}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Exercises</span>
        </Button>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button variant="outline">
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
          <Button variant="outline" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Exercise Image and Basic Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <img
              src={exercise.imageUrl}
              alt={exercise.title}
              className="w-full h-64 lg:h-80 object-cover rounded-t-lg"
            />
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{exercise.title}</h1>
                  <p className="text-gray-600 text-lg">{exercise.description}</p>
                </div>

                <div className="flex items-center space-x-6 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{formatDuration(exercise.estimatedDuration)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Flame className="h-4 w-4" />
                    <span>{exercise.estimatedCaloriesBurned} cal/hr</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Target className="h-4 w-4" />
                    <span>{exercise.muscleGroups.length} muscle groups</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    <span>{exercise.rating}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant={difficultyColors[exercise.difficulty]}>
                    {exercise.difficulty}
                  </Badge>
                  <Badge variant="outline">
                    {exercise.category}
                  </Badge>
                  {exercise.muscleGroups.map((muscle) => (
                    <Badge key={muscle} variant="outline">
                      {muscle}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Instructions */}
          <Card>
            <CardHeader>
              <CardTitle>How to Perform</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4">
                {exercise.instructions.map((instruction, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <span className="text-gray-700">{instruction}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          {/* Equipment */}
          <Card>
            <CardHeader>
              <CardTitle>Equipment Needed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {exercise.equipment.map((item, index) => (
                  <Badge key={index} variant="outline" className="text-sm">
                    {item === 'none' ? 'No equipment needed' : item}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Exercise Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">{exercise.estimatedCaloriesBurned}</div>
                <div className="text-sm text-gray-500">Calories per hour</div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Duration</span>
                  <span className="font-medium">{formatDuration(exercise.estimatedDuration)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Difficulty</span>
                  <span className="font-medium capitalize">{exercise.difficulty}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Category</span>
                  <span className="font-medium capitalize">{exercise.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Muscle Groups</span>
                  <span className="font-medium">{exercise.muscleGroups.length}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full" onClick={() => setShowAddToCalendar(true)}>
                <Calendar className="h-4 w-4 mr-2" />
                Add to Calendar
              </Button>
              <Button variant="outline" className="w-full" onClick={handleLogWorkout}>
                <Play className="h-4 w-4 mr-2" />
                Log This Workout
              </Button>
              <Button variant="outline" className="w-full">
                <Share className="h-4 w-4 mr-2" />
                Share Exercise
              </Button>
            </CardContent>
          </Card>

          {/* Muscle Groups */}
          <Card>
            <CardHeader>
              <CardTitle>Target Muscles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {exercise.muscleGroups.map((muscle) => (
                  <div key={muscle} className="flex items-center space-x-2">
                    <Target className="h-4 w-4 text-primary-500" />
                    <span className="text-sm capitalize">{muscle}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card>
            <CardHeader>
              <CardTitle>Pro Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Keep your core engaged throughout the movement</p>
                <p>• Maintain a straight line from head to heels</p>
                <p>• Control the movement both up and down</p>
                <p>• Breathe out on the way up, breathe in on the way down</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add to Calendar Modal */}
      {showAddToCalendar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Add to Calendar</CardTitle>
              <CardDescription>
                Schedule this exercise for your workout
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  defaultValue={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time
                </label>
                <input
                  type="time"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  defaultValue="18:00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  defaultValue={exercise.estimatedDuration}
                />
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowAddToCalendar(false)}
                >
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleAddToCalendar}>
                  Add to Calendar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
