import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { Exercise } from '@/types';
import { bodyParts, exerciseTypes, exerciseGenres } from '@/data/exercises';

interface CustomExerciseCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (exercise: Exercise) => void;
}

export default function CustomExerciseCreator({ isOpen, onClose, onSave }: CustomExerciseCreatorProps) {
  const [exerciseData, setExerciseData] = useState({
    name: '',
    bodyPart: 'chest',
    category: 'strength',
    type: 'weight-based',
    description: '',
    instructions: [''],
    equipment: [''],
    difficulty: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    estimatedDuration: 5,
    estimatedCaloriesBurned: 50
  });

  const handleSave = () => {
    if (!exerciseData.name.trim()) {
      alert('Please enter an exercise name');
      return;
    }

    const newExercise: Exercise = {
      id: `custom-${Date.now()}`,
      name: exerciseData.name,
      bodyPart: exerciseData.bodyPart,
      category: exerciseData.category as ExerciseCategory,
      type: exerciseData.type as any,
      description: exerciseData.description,
      instructions: exerciseData.instructions.filter(inst => inst.trim()),
      equipment: exerciseData.equipment.filter(eq => eq.trim()),
      difficulty: exerciseData.difficulty,
      estimatedDuration: exerciseData.estimatedDuration,
      estimatedCaloriesBurned: exerciseData.estimatedCaloriesBurned,
      createdBy: 'user',
      isShared: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    onSave(newExercise);
    onClose();
  };

  const addInstruction = () => {
    setExerciseData(prev => ({
      ...prev,
      instructions: [...prev.instructions, '']
    }));
  };

  const updateInstruction = (index: number, value: string) => {
    setExerciseData(prev => ({
      ...prev,
      instructions: prev.instructions.map((inst, i) => i === index ? value : inst)
    }));
  };

  const removeInstruction = (index: number) => {
    setExerciseData(prev => ({
      ...prev,
      instructions: prev.instructions.filter((_, i) => i !== index)
    }));
  };

  const addEquipment = () => {
    setExerciseData(prev => ({
      ...prev,
      equipment: [...prev.equipment, '']
    }));
  };

  const updateEquipment = (index: number, value: string) => {
    setExerciseData(prev => ({
      ...prev,
      equipment: prev.equipment.map((eq, i) => i === index ? value : eq)
    }));
  };

  const removeEquipment = (index: number) => {
    setExerciseData(prev => ({
      ...prev,
      equipment: prev.equipment.filter((_, i) => i !== index)
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Create Custom Exercise</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Exercise Name *</label>
                  <Input
                    value={exerciseData.name}
                    onChange={(e) => setExerciseData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter exercise name"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Body Part *</label>
                    <Select
                      value={exerciseData.bodyPart}
                      onChange={(value) => setExerciseData(prev => ({ ...prev, bodyPart: value }))}
                      options={bodyParts.map(bp => ({
                        value: bp,
                        label: bp.charAt(0).toUpperCase() + bp.slice(1).replace('-', ' ')
                      }))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Category *</label>
                    <Select
                      value={exerciseData.category}
                      onChange={(value) => setExerciseData(prev => ({ ...prev, category: value }))}
                      options={exerciseGenres.map(genre => ({
                        value: genre,
                        label: genre.charAt(0).toUpperCase() + genre.slice(1)
                      }))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Exercise Type *</label>
                    <Select
                      value={exerciseData.type}
                      onChange={(value) => setExerciseData(prev => ({ ...prev, type: value }))}
                      options={exerciseTypes.map(type => ({
                        value: type,
                        label: type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())
                      }))}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={exerciseData.description}
                    onChange={(e) => setExerciseData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter exercise description"
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card>
              <CardHeader>
                <CardTitle>Instructions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {exerciseData.instructions.map((instruction, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={instruction}
                      onChange={(e) => updateInstruction(index, e.target.value)}
                      placeholder={`Step ${index + 1}`}
                    />
                    {exerciseData.instructions.length > 1 && (
                      <button
                        onClick={() => removeInstruction(index)}
                        className="px-3 py-2 text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addInstruction}
                  className="w-full"
                >
                  Add Instruction
                </Button>
              </CardContent>
            </Card>

            {/* Equipment */}
            <Card>
              <CardHeader>
                <CardTitle>Equipment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {exerciseData.equipment.map((equipment, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={equipment}
                      onChange={(e) => updateEquipment(index, e.target.value)}
                      placeholder="Equipment name"
                    />
                    {exerciseData.equipment.length > 1 && (
                      <button
                        onClick={() => removeEquipment(index)}
                        className="px-3 py-2 text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addEquipment}
                  className="w-full"
                >
                  Add Equipment
                </Button>
              </CardContent>
            </Card>

            {/* Additional Details */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Difficulty</label>
                    <Select
                      value={exerciseData.difficulty}
                      onChange={(value) => setExerciseData(prev => ({ ...prev, difficulty: value as any }))}
                      options={[
                        { value: 'beginner', label: 'Beginner' },
                        { value: 'intermediate', label: 'Intermediate' },
                        { value: 'advanced', label: 'Advanced' }
                      ]}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
                    <Input
                      type="number"
                      value={exerciseData.estimatedDuration}
                      onChange={(e) => setExerciseData(prev => ({ ...prev, estimatedDuration: parseInt(e.target.value) || 5 }))}
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Calories Burned</label>
                    <Input
                      type="number"
                      value={exerciseData.estimatedCaloriesBurned}
                      onChange={(e) => setExerciseData(prev => ({ ...prev, estimatedCaloriesBurned: parseInt(e.target.value) || 50 }))}
                      min="1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 mt-6">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
              <Save className="h-4 w-4 mr-2" />
              Create Exercise
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
