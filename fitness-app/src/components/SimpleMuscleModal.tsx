import React, { useState, useEffect } from 'react';
import { X, Dumbbell } from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { formatDate } from '@/utils';
import toast from 'react-hot-toast';

interface SimpleMuscleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveMuscle: (muscleMass: number, date: Date) => void;
  currentMuscle?: number;
}

export default function SimpleMuscleModal({ 
  isOpen, 
  onClose, 
  onSaveMuscle, 
  currentMuscle 
}: SimpleMuscleModalProps) {
  const [muscleMass, setMuscleMass] = useState('');

  useEffect(() => {
    if (isOpen && currentMuscle && currentMuscle > 0) {
      setMuscleMass(currentMuscle.toString());
    }
  }, [isOpen, currentMuscle]);

  const handleSave = () => {
    const muscleValue = parseFloat(muscleMass);
    if (isNaN(muscleValue) || muscleValue <= 0) {
      toast.error('Please enter a valid muscle mass');
      return;
    }
    onSaveMuscle(muscleValue, new Date());
    toast.success('Muscle mass logged successfully!');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Dumbbell className="h-5 w-5 text-blue-600" />
              <CardTitle>Log Muscle Mass</CardTitle>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <CardDescription>Track your muscle mass progress over time</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Muscle Mass (kg)"
            type="number"
            step="0.1"
            value={muscleMass}
            onChange={(e) => setMuscleMass(e.target.value)}
            placeholder="Enter your muscle mass"
          />
          
          <div className="text-sm text-gray-500">
            Entry will be logged for today's date: {formatDate(new Date())}
          </div>

          <div className="flex space-x-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1">
              Log Muscle Mass
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
