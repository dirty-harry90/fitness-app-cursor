import React, { useState, useEffect } from 'react';
import { X, Activity } from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { formatDate } from '@/utils';
import toast from 'react-hot-toast';

interface SimpleBodyFatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveBodyFat: (bodyFatPercent: number, date: Date) => void;
  currentBodyFat?: number;
}

export default function SimpleBodyFatModal({ 
  isOpen, 
  onClose, 
  onSaveBodyFat, 
  currentBodyFat 
}: SimpleBodyFatModalProps) {
  const [bodyFat, setBodyFat] = useState('');

  useEffect(() => {
    if (isOpen && currentBodyFat && currentBodyFat > 0) {
      setBodyFat(currentBodyFat.toString());
    }
  }, [isOpen, currentBodyFat]);

  const handleSave = () => {
    const bodyFatValue = parseFloat(bodyFat);
    if (isNaN(bodyFatValue) || bodyFatValue <= 0 || bodyFatValue > 100) {
      toast.error('Please enter a valid body fat percentage (1-100)');
      return;
    }
    onSaveBodyFat(bodyFatValue, new Date());
    toast.success('Body fat logged successfully!');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-orange-600" />
              <CardTitle>Log Body Fat</CardTitle>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <CardDescription>Track your body fat percentage over time</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Body Fat (%)"
            type="number"
            step="0.1"
            value={bodyFat}
            onChange={(e) => setBodyFat(e.target.value)}
            placeholder="Enter your body fat percentage"
          />
          
          <div className="text-sm text-gray-500">
            Entry will be logged for today's date: {formatDate(new Date())}
          </div>

          <div className="flex space-x-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1">
              Log Body Fat
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
