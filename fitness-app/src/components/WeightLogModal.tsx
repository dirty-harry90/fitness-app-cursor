import React, { useState, useEffect } from 'react';
import { X, Scale, Dumbbell, Activity } from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { formatDate } from '@/utils';
import toast from 'react-hot-toast';

interface WeightLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveWeight: (weight: number, date: Date) => void;
  onSaveMuscle?: (muscleMass: number, date: Date) => void;
  onSaveBodyFat?: (bodyFatPercent: number, date: Date) => void;
  currentWeight?: number;
  currentMuscleMass?: number;
  currentBodyFat?: number;
  initialMode?: 'weight' | 'muscle' | 'bodyfat';
  showModeToggle?: boolean; // when false, hide the segmented control
}

export default function WeightLogModal({ isOpen, onClose, onSaveWeight, onSaveMuscle, onSaveBodyFat, currentWeight, currentMuscleMass, currentBodyFat, initialMode, showModeToggle = true }: WeightLogModalProps) {
  const [mode, setMode] = useState<'weight' | 'muscle' | 'bodyfat'>(initialMode || 'weight');
  const [weight, setWeight] = useState('');
  const [muscleMass, setMuscleMass] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Update weight when currentWeight changes
  useEffect(() => {
    if (initialMode) setMode(initialMode);
    if (currentWeight) {
      setWeight(currentWeight.toString());
    }
    if (currentMuscleMass) {
      setMuscleMass(currentMuscleMass.toString());
    }
    if (currentBodyFat) {
      setBodyFat(currentBodyFat.toString());
    }
  }, [currentWeight, currentMuscleMass, currentBodyFat, initialMode, isOpen]);

  const normalizeNumber = (value: string): number => {
    if (!value) return NaN;
    // Accept commas or dots as decimal separators
    const normalized = value.replace(/,/g, '.').trim();
    return parseFloat(normalized);
  };

  const handleSave = () => {
    const logDate = new Date();
    if (mode === 'weight') {
      const weightValue = normalizeNumber(weight);
      if (isNaN(weightValue) || weightValue <= 0) {
        toast.error('Please enter a valid weight');
        return;
      }
      onSaveWeight(weightValue, logDate);
      toast.success('Weight logged successfully!');
    } else if (mode === 'muscle') {
      const muscleValue = normalizeNumber(muscleMass);
      if (isNaN(muscleValue) || muscleValue <= 0) {
        toast.error('Please enter a valid muscle mass');
        return;
      }
      if (onSaveMuscle) onSaveMuscle(muscleValue, logDate);
      toast.success('Muscle mass logged successfully!');
    } else {
      const bf = normalizeNumber(bodyFat);
      if (isNaN(bf) || bf <= 0) {
        toast.error('Please enter a valid body fat %');
        return;
      }
      if (onSaveBodyFat) onSaveBodyFat(bf, logDate);
      toast.success('Body fat logged successfully!');
    }
    onClose();
  };

  console.log('WeightLogModal render - isOpen:', isOpen, 'mode:', mode, 'initialMode:', initialMode);
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {mode === 'weight' && <Scale className="h-5 w-5 text-primary-600" />}
              {mode === 'muscle' && <Dumbbell className="h-5 w-5 text-primary-600" />}
              {mode === 'bodyfat' && <Activity className="h-5 w-5 text-primary-600" />}
              <CardTitle>
                {mode === 'weight' ? 'Log Weight' : mode === 'muscle' ? 'Log Muscle Mass' : 'Log Body Fat'}
              </CardTitle>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <CardDescription>
            {mode === 'weight' ? 'Track your weight progress over time' : mode === 'muscle' ? 'Track your muscle mass gains over time' : 'Track your body fat over time'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {showModeToggle && (
            <div className="flex items-center justify-start">
              <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('weight')}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    mode === 'weight' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Weight
                </button>
                <button
                  type="button"
                  onClick={() => setMode('muscle')}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    mode === 'muscle' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Muscle Mass
                </button>
                <button
                  type="button"
                  onClick={() => setMode('bodyfat')}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    mode === 'bodyfat' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Body Fat
                </button>
              </div>
            </div>
          )}

          {mode === 'weight' ? (
            <Input
              label="Weight (kg)"
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="Enter your weight"
            />
          ) : (
            <>
              {mode === 'muscle' ? (
                <Input
                  label="Muscle Mass (kg)"
                  type="number"
                  step="0.1"
                  value={muscleMass}
                  onChange={(e) => setMuscleMass(e.target.value)}
                  placeholder="Enter your muscle mass"
                />
              ) : (
                <Input
                  label="Body Fat (%)"
                  type="number"
                  step="0.1"
                  value={bodyFat}
                  onChange={(e) => setBodyFat(e.target.value)}
                  placeholder="Enter your body fat percentage"
                />
              )}
            </>
          )}
          
          <div className="text-sm text-gray-500">
            Entry will be logged for today's date: {formatDate(new Date())}
          </div>

          <div className="flex space-x-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1">
              {mode === 'weight' ? 'Log Weight' : mode === 'muscle' ? 'Log Muscle' : 'Log Body Fat'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
