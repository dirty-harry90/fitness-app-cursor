import React, { useState, useEffect } from 'react';
import { 
  X, 
  Clock, 
  Users, 
  Calendar, 
  Utensils, 
  Plus, 
  Trash2, 
  Copy,
  Save,
  Loader2
} from 'lucide-react';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import Select from '@/components/ui/Select';
import { Recipe, MealType, MealSchedule, MealScheduleTemplate, BulkMealSchedule } from '@/types';
import { useRecipeStore, useMealLogStore } from '@/types/store';
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';

interface MealSchedulingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
  selectedTime?: string;
  selectedMealType?: MealType;
  onScheduleMeal?: (mealSchedule: MealSchedule) => void;
  onBulkSchedule?: (bulkSchedule: BulkMealSchedule) => void;
  mode?: 'single' | 'bulk' | 'template';
}

const MEAL_TYPES: { value: MealType; label: string; color: string }[] = [
  { value: 'breakfast', label: 'Breakfast', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'lunch', label: 'Lunch', color: 'bg-green-100 text-green-800' },
  { value: 'dinner', label: 'Dinner', color: 'bg-blue-100 text-blue-800' },
  { value: 'snack', label: 'Snack', color: 'bg-purple-100 text-purple-800' },
];

const TIME_SLOTS = [
  '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30',
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30',
];

export default function MealSchedulingModal({
  isOpen,
  onClose,
  selectedDate,
  selectedTime,
  selectedMealType,
  onScheduleMeal,
  onBulkSchedule,
  mode = 'single'
}: MealSchedulingModalProps) {
  const { recipes } = useRecipeStore();
  const { 
    addMealScheduleTemplate,
    applyMealScheduleTemplate,
    getMealScheduleTemplates 
  } = useMealLogStore();
  
  const mealScheduleTemplates = getMealScheduleTemplates();

  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [mealType, setMealType] = useState<MealType>(selectedMealType || 'breakfast');
  const [scheduledTime, setScheduledTime] = useState<string>(selectedTime || '08:00');
  const [servings, setServings] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentSelectedDate, setCurrentSelectedDate] = useState<Date>(selectedDate);
  
  // Bulk scheduling state
  const [bulkDates, setBulkDates] = useState<Date[]>([]);
  const [bulkMode, setBulkMode] = useState<'week' | 'custom' | 'range'>('week');
  const [customDates, setCustomDates] = useState<Date[]>([]);
  const [rangeStart, setRangeStart] = useState<Date>(new Date());
  const [rangeEnd, setRangeEnd] = useState<Date>(addDays(new Date(), 7));
  
  // Template state
  const [templateName, setTemplateName] = useState<string>('');
  const [templateDescription, setTemplateDescription] = useState<string>('');
  const [templateMeals, setTemplateMeals] = useState<{
    recipe: Recipe;
    mealType: MealType;
    scheduledTime: string;
    servings: number;
    notes?: string;
  }[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setSelectedRecipe(null);
      setMealType(selectedMealType || 'breakfast');
      setScheduledTime(selectedTime || '08:00');
      setServings(1);
      setNotes('');
      setBulkDates([]);
      setCustomDates([]);
      setTemplateMeals([]);
      setTemplateName('');
      setTemplateDescription('');
    }
  }, [isOpen, selectedDate, selectedTime, selectedMealType]);

  // Sync local date state with prop
  useEffect(() => {
    if (isOpen) {
      setCurrentSelectedDate(selectedDate);
    }
  }, [isOpen, selectedDate]);

  // Generate bulk dates based on mode
  useEffect(() => {
    if (mode === 'bulk' && bulkMode === 'week') {
      const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
      setBulkDates(eachDayOfInterval({ start: weekStart, end: weekEnd }));
    } else if (mode === 'bulk' && bulkMode === 'range') {
      setBulkDates(eachDayOfInterval({ start: rangeStart, end: rangeEnd }));
    } else if (mode === 'bulk' && bulkMode === 'custom') {
      setBulkDates(customDates);
    }
  }, [mode, bulkMode, selectedDate, rangeStart, rangeEnd, customDates]);

  const handleScheduleMeal = async () => {
    if (!selectedRecipe) return;
    
    setIsLoading(true);
    try {
      const mealSchedule: MealSchedule = {
        id: `meal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: 'user1', // In a real app, get from auth context
        recipeId: selectedRecipe.id,
        recipe: selectedRecipe,
        date: currentSelectedDate,
        mealType,
        scheduledTime,
        servings,
        notes: notes.trim() || undefined,
        isCompleted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      onScheduleMeal?.(mealSchedule);
      
      // Show success message
      alert(`Successfully scheduled ${selectedRecipe.title} for ${format(currentSelectedDate, 'MMM d, yyyy')} at ${scheduledTime}!`);
      onClose();
    } catch (error) {
      console.error('Error scheduling meal:', error);
      alert('Error scheduling meal. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkSchedule = async () => {
    if (!selectedRecipe || bulkDates.length === 0) return;
    
    setIsLoading(true);
    try {
      const bulkSchedule: BulkMealSchedule = {
        recipeId: selectedRecipe.id,
        recipe: selectedRecipe,
        mealType,
        scheduledTime,
        servings,
        notes: notes.trim() || undefined,
        dates: bulkDates
      };

      onBulkSchedule?.(bulkSchedule);
      
      alert(`Successfully scheduled ${selectedRecipe.title} for ${bulkDates.length} days!`);
      onClose();
    } catch (error) {
      console.error('Error bulk scheduling meals:', error);
      alert('Error scheduling meals. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateName.trim() || templateMeals.length === 0) {
      alert('Please provide a template name and add at least one meal.');
      return;
    }

    setIsLoading(true);
    try {
      const template: MealScheduleTemplate = {
        id: `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: 'user1', // In a real app, get from auth context
        name: templateName.trim(),
        description: templateDescription.trim() || undefined,
        meals: templateMeals.map(meal => ({
          recipeId: meal.recipe.id,
          recipe: meal.recipe,
          mealType: meal.mealType,
          scheduledTime: meal.scheduledTime,
          servings: meal.servings,
          notes: meal.notes
        })),
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      addMealScheduleTemplate(template);
      alert(`Template "${template.name}" saved successfully!`);
      setTemplateMeals([]);
      setTemplateName('');
      setTemplateDescription('');
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Error saving template. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyTemplate = async () => {
    if (!selectedTemplate || bulkDates.length === 0) {
      alert('Please select a template and dates.');
      return;
    }

    setIsLoading(true);
    try {
      applyMealScheduleTemplate(selectedTemplate, bulkDates);
      const template = mealScheduleTemplates.find(t => t.id === selectedTemplate);
      alert(`Template "${template?.name}" applied to ${bulkDates.length} days!`);
      onClose();
    } catch (error) {
      console.error('Error applying template:', error);
      alert('Error applying template. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const addMealToTemplate = () => {
    if (!selectedRecipe) {
      alert('Please select a recipe first.');
      return;
    }

    const newMeal = {
      recipe: selectedRecipe,
      mealType,
      scheduledTime,
      servings,
      notes: notes.trim() || undefined
    };

    setTemplateMeals(prev => [...prev, newMeal]);
    setSelectedRecipe(null);
    setServings(1);
    setNotes('');
  };

  const removeMealFromTemplate = (index: number) => {
    setTemplateMeals(prev => prev.filter((_, i) => i !== index));
  };

  const addCustomDate = () => {
    const newDate = addDays(new Date(), customDates.length);
    setCustomDates(prev => [...prev, newDate]);
  };

  const removeCustomDate = (index: number) => {
    setCustomDates(prev => prev.filter((_, i) => i !== index));
  };

  const getMealTypeColor = (type: MealType) => {
    return MEAL_TYPES.find(mt => mt.value === type)?.color || 'bg-gray-100 text-gray-800';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {mode === 'single' && 'Schedule Meal'}
              {mode === 'bulk' && 'Bulk Schedule Meals'}
              {mode === 'template' && 'Meal Schedule Template'}
            </h2>
            <p className="text-gray-600 mt-1">
              {mode === 'single' && `Schedule for ${format(selectedDate, 'EEEE, MMMM d, yyyy')}`}
              {mode === 'bulk' && `Schedule for multiple dates`}
              {mode === 'template' && 'Create or apply meal schedule templates'}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          {/* Mode Selection */}
          {mode === 'template' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Template Actions</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-4">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSelectedTemplate('');
                      setTemplateMeals([]);
                    }}
                  >
                    Create New Template
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setTemplateMeals([]);
                      setTemplateName('');
                      setTemplateDescription('');
                    }}
                  >
                    Apply Existing Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recipe Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Utensils className="h-5 w-5" />
                <span>Select Recipe</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recipes.map(recipe => (
                  <div
                    key={recipe.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedRecipe?.id === recipe.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                    }`}
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-sm text-gray-900 line-clamp-2">
                        {recipe.title}
                      </h3>
                      <Badge className={getMealTypeColor(mealType)}>
                        {Math.round(recipe.calories)} cal
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                      {recipe.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-3 w-3" />
                        <span>{recipe.prepTime + recipe.cookTime}m</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="h-3 w-3" />
                        <span>{recipe.servings}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Meal Details */}
          {selectedRecipe && (
            <Card>
              <CardHeader>
                <CardTitle>Meal Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Date Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date
                    </label>
                    <Input
                      type="date"
                      value={format(currentSelectedDate, 'yyyy-MM-dd')}
                      onChange={(e) => setCurrentSelectedDate(new Date(e.target.value))}
                    />
                  </div>

                  {/* Meal Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meal Type
                    </label>
                    <Select
                      options={MEAL_TYPES.map(type => ({ value: type.value, label: type.label }))}
                      value={mealType}
                      onChange={(value) => setMealType(value as MealType)}
                    />
                  </div>

                  {/* Scheduled Time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Time
                    </label>
                    <Select
                      options={TIME_SLOTS.map(time => ({ value: time, label: time }))}
                      value={scheduledTime}
                      onChange={(value) => setScheduledTime(value)}
                    />
                  </div>

                  {/* Servings */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Servings
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max="10"
                      value={servings}
                      onChange={(e) => setServings(parseInt(e.target.value) || 1)}
                    />
                  </div>

                  {/* Notes */}
                  <div className="md:col-span-2 lg:col-span-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes (Optional)
                    </label>
                    <Input
                      placeholder="Add any notes about this meal..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Bulk Scheduling Options */}
          {mode === 'bulk' && selectedRecipe && (
            <Card>
              <CardHeader>
                <CardTitle>Bulk Scheduling Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-4">
                  <Button
                    variant={bulkMode === 'week' ? 'primary' : 'outline'}
                    onClick={() => setBulkMode('week')}
                  >
                    This Week
                  </Button>
                  <Button
                    variant={bulkMode === 'range' ? 'primary' : 'outline'}
                    onClick={() => setBulkMode('range')}
                  >
                    Date Range
                  </Button>
                  <Button
                    variant={bulkMode === 'custom' ? 'primary' : 'outline'}
                    onClick={() => setBulkMode('custom')}
                  >
                    Custom Dates
                  </Button>
                </div>

                {bulkMode === 'range' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Date
                      </label>
                      <Input
                        type="date"
                        value={format(rangeStart, 'yyyy-MM-dd')}
                        onChange={(e) => setRangeStart(new Date(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        End Date
                      </label>
                      <Input
                        type="date"
                        value={format(rangeEnd, 'yyyy-MM-dd')}
                        onChange={(e) => setRangeEnd(new Date(e.target.value))}
                      />
                    </div>
                  </div>
                )}

                {bulkMode === 'custom' && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Custom Dates
                      </label>
                      <Button size="sm" onClick={addCustomDate}>
                        <Plus className="h-4 w-4 mr-1" />
                        Add Date
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {customDates.map((date, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <Input
                            type="date"
                            value={format(date, 'yyyy-MM-dd')}
                            onChange={(e) => {
                              const newDates = [...customDates];
                              newDates[index] = new Date(e.target.value);
                              setCustomDates(newDates);
                            }}
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeCustomDate(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {bulkDates.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Will schedule for {bulkDates.length} days:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {bulkDates.slice(0, 10).map((date, index) => (
                        <Badge key={index} variant="outline">
                          {format(date, 'MMM d')}
                        </Badge>
                      ))}
                      {bulkDates.length > 10 && (
                        <Badge variant="outline">
                          +{bulkDates.length - 10} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Template Management */}
          {mode === 'template' && (
            <>
              {/* Create Template */}
              {!selectedTemplate && (
                <Card>
                  <CardHeader>
                    <CardTitle>Create Template</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Template Name
                        </label>
                        <Input
                          placeholder="e.g., Healthy Week Plan"
                          value={templateName}
                          onChange={(e) => setTemplateName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Description (Optional)
                        </label>
                        <Input
                          placeholder="Brief description of this template"
                          value={templateDescription}
                          onChange={(e) => setTemplateDescription(e.target.value)}
                        />
                      </div>
                    </div>

                    {selectedRecipe && (
                      <div className="border rounded-lg p-4 bg-gray-50">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">Add Meal to Template</h4>
                          <Button size="sm" onClick={addMealToTemplate}>
                            <Plus className="h-4 w-4 mr-1" />
                            Add Meal
                          </Button>
                        </div>
                        <div className="text-sm text-gray-600">
                          {selectedRecipe.title} - {scheduledTime} - {mealType}
                        </div>
                      </div>
                    )}

                    {templateMeals.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Template Meals ({templateMeals.length})</h4>
                        <div className="space-y-2">
                          {templateMeals.map((meal, index) => (
                            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                              <div>
                                <div className="font-medium text-sm">{meal.recipe.title}</div>
                                <div className="text-xs text-gray-600">
                                  {meal.scheduledTime} • {meal.mealType} • {meal.servings} serving{meal.servings > 1 ? 's' : ''}
                                </div>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeMealFromTemplate(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Apply Template */}
              {selectedTemplate && (
                <Card>
                  <CardHeader>
                    <CardTitle>Apply Template</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Template
                      </label>
                      <Select
                        options={[
                          { value: '', label: 'Choose a template...' },
                          ...mealScheduleTemplates.map(template => ({
                            value: template.id,
                            label: `${template.name} (${template.meals.length} meals)`
                          }))
                        ]}
                        value={selectedTemplate}
                        onChange={(value) => setSelectedTemplate(value)}
                      />
                    </div>

                    {selectedTemplate && (
                      <div>
                        <h4 className="font-medium mb-2">Template Preview</h4>
                        <div className="space-y-2">
                          {mealScheduleTemplates
                            .find(t => t.id === selectedTemplate)
                            ?.meals.map((meal, index) => (
                              <div key={index} className="p-2 border rounded text-sm">
                                {meal.scheduledTime} • {meal.recipe.title} • {meal.mealType}
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            
            {mode === 'single' && (
              <Button
                onClick={handleScheduleMeal}
                disabled={!selectedRecipe || isLoading}
                className="flex items-center space-x-2"
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                <Calendar className="h-4 w-4" />
                <span>Schedule Meal</span>
              </Button>
            )}

            {mode === 'bulk' && (
              <Button
                onClick={handleBulkSchedule}
                disabled={!selectedRecipe || bulkDates.length === 0 || isLoading}
                className="flex items-center space-x-2"
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                <Copy className="h-4 w-4" />
                <span>Schedule {bulkDates.length} Days</span>
              </Button>
            )}

            {mode === 'template' && !selectedTemplate && (
              <Button
                onClick={handleSaveTemplate}
                disabled={!templateName.trim() || templateMeals.length === 0 || isLoading}
                className="flex items-center space-x-2"
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                <Save className="h-4 w-4" />
                <span>Save Template</span>
              </Button>
            )}

            {mode === 'template' && selectedTemplate && (
              <Button
                onClick={handleApplyTemplate}
                disabled={!selectedTemplate || bulkDates.length === 0 || isLoading}
                className="flex items-center space-x-2"
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                <Calendar className="h-4 w-4" />
                <span>Apply Template</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
