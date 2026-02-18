import React, { useState, useEffect } from 'react';
import { X, Save, Trash2 } from 'lucide-react';
import { MealLog, MealType } from '@/types';

interface MealEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  mealLog: MealLog | null;
  onSave: (updatedMealLog: Partial<MealLog>) => void;
  onDelete: (mealId: string) => void;
}

export default function MealEditModal({ isOpen, onClose, mealLog, onSave, onDelete }: MealEditModalProps) {
  const [servings, setServings] = useState<string>('1');
  const [mealType, setMealType] = useState<MealType>('breakfast');
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (mealLog) {
      setServings(mealLog.servings.toString());
      setMealType(mealLog.mealType);
      setNotes(mealLog.notes || '');
    }
  }, [mealLog]);

  const handleSave = () => {
    if (!mealLog) return;

    const updatedMealLog: Partial<MealLog> = {
      servings: parseFloat(servings) || 1,
      mealType,
      notes: notes.trim() || undefined,
    };

    onSave(updatedMealLog);
    onClose();
  };

  const handleDelete = () => {
    if (!mealLog) return;
    
    if (window.confirm('Are you sure you want to delete this meal log?')) {
      onDelete(mealLog.id);
      onClose();
    }
  };

  const canEdit = () => {
    if (!mealLog) return false;
    
    // Allow editing meals logged on the same day until 23:59 (end of day)
    const mealDate = new Date(mealLog.date);
    const today = new Date();
    
    // Check if meal was logged today
    const isToday = mealDate.toDateString() === today.toDateString();
    
    return isToday;
  };

  if (!isOpen || !mealLog) return null;

  const editable = canEdit();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Edit Meal</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Meal</label>
            <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{mealLog.recipe.title}</p>
          </div>

          <div>
            <label htmlFor="servings" className="text-sm font-medium text-gray-700">
              Servings
            </label>
            <input
              id="servings"
              type="number"
              step="0.1"
              min="0.1"
              value={servings}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setServings(e.target.value)}
              disabled={!editable}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="mealType" className="text-sm font-medium text-gray-700">
              Meal Type
            </label>
            <select
              id="mealType"
              value={mealType}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setMealType(e.target.value as MealType)}
              disabled={!editable}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
            </select>
          </div>

          <div>
            <label htmlFor="notes" className="text-sm font-medium text-gray-700">
              Notes (Optional)
            </label>
            <input
              id="notes"
              value={notes}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNotes(e.target.value)}
              placeholder="Add any notes..."
              disabled={!editable}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {!editable && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> This meal was not logged today and cannot be edited.
              </p>
            </div>
          )}

          <div className="flex space-x-2 pt-4">
            {editable && (
              <>
                <button onClick={handleSave} className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center justify-center">
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </button>
                <button onClick={handleDelete} className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 flex items-center justify-center">
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
            <button onClick={onClose} className={`border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 ${editable ? "" : "flex-1"}`}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
