import React, { useState, useEffect } from 'react';
import { X, Scale } from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { formatDate } from '@/utils';
import toast from 'react-hot-toast';

interface SimpleWeightModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveWeight: (weight: number, date: Date) => void;
  currentWeight?: number;
}

export default function SimpleWeightModal({ 
  isOpen, 
  onClose, 
  onSaveWeight, 
  currentWeight 
}: SimpleWeightModalProps) {
  const [weight, setWeight] = useState('');

  // Set initial weight when modal opens
  useEffect(() => {
    if (isOpen && currentWeight) {
      setWeight(currentWeight.toString());
    }
  }, [isOpen, currentWeight]);

  const handleSave = () => {
    const weightValue = parseFloat(weight);
    if (isNaN(weightValue) || weightValue <= 0) {
      toast.error('Please enter a valid weight');
      return;
    }
    onSaveWeight(weightValue, new Date());
    toast.success('Weight logged successfully!');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Scale className="h-5 w-5 text-primary-600" />
              <CardTitle>Log Weight</CardTitle>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <CardDescription>Track your weight progress over time</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Weight (kg)"
            type="number"
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="Enter your weight"
          />
          
          <div className="text-sm text-gray-500">
            Entry will be logged for today's date: {formatDate(new Date())}
          </div>

          <div className="flex space-x-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1">
              Log Weight
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
