import React, { useState } from 'react';
import { useGroceryListStore } from '@/types/store';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Plus, Edit3, Trash2, ShoppingCart, Check } from 'lucide-react';

export default function GroceryListPage() {
  const { 
    groceryLists, 
    currentList, 
    addGroceryList, 
    updateGroceryList, 
    setCurrentList,
    toggleGroceryItem 
  } = useGroceryListStore();
  
  const [listName, setListName] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [newItemQuantity, setNewItemQuantity] = useState('1');
  const [newItemUnit, setNewItemUnit] = useState('item');
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editItemName, setEditItemName] = useState('');
  const [editItemQuantity, setEditItemQuantity] = useState('');
  const [editItemUnit, setEditItemUnit] = useState('');

  const handleCreateList = () => {
    if (!listName.trim()) return;
    
    const newList = {
      id: Date.now().toString(),
      userId: 'user123', // Placeholder user ID
      name: listName.trim(),
      startDate: new Date(),
      endDate: new Date(),
      items: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    addGroceryList(newList);
    setCurrentList(newList);
    setListName('');
  };

  const handleAddItem = () => {
    if (!newItemName.trim() || !currentList) return;
    
    const newItem = {
      id: Date.now().toString(),
      name: newItemName.trim(),
      quantity: parseInt(newItemQuantity) || 1,
      unit: newItemUnit,
      isPurchased: false,
      recipeIds: []
    };
    
    const updatedList = {
      ...currentList,
      items: [...currentList.items, newItem],
      updatedAt: new Date()
    };
    
    updateGroceryList(currentList.id, updatedList);
    setNewItemName('');
    setNewItemQuantity('1');
    setNewItemUnit('item');
  };

  const handleToggleItem = (itemId: string) => {
    if (!currentList) return;
    toggleGroceryItem(currentList.id, itemId);
  };

  const handleEditItem = (item: any) => {
    setEditingItem(item.id);
    setEditItemName(item.name);
    setEditItemQuantity(item.quantity.toString());
    setEditItemUnit(item.unit);
  };

  const handleSaveEdit = () => {
    if (!currentList || !editingItem) return;
    
    const updatedList = {
      ...currentList,
      items: currentList.items.map(item => 
        item.id === editingItem 
          ? {
              ...item,
              name: editItemName.trim(),
              quantity: parseInt(editItemQuantity) || 1,
              unit: editItemUnit
            }
          : item
      ),
      updatedAt: new Date()
    };
    
    updateGroceryList(currentList.id, updatedList);
    setEditingItem(null);
    setEditItemName('');
    setEditItemQuantity('');
    setEditItemUnit('');
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setEditItemName('');
    setEditItemQuantity('');
    setEditItemUnit('');
  };

  const handleDeleteItem = (itemId: string) => {
    if (!currentList) return;
    
    const updatedList = {
      ...currentList,
      items: currentList.items.filter(item => item.id !== itemId),
      updatedAt: new Date()
    };
    
    updateGroceryList(currentList.id, updatedList);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Grocery Lists</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Lists */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Your Lists ({groceryLists.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Create List */}
              <div className="space-y-2">
                <Input
                  placeholder="Enter list name"
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleCreateList()}
                />
                <Button 
                  onClick={handleCreateList}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create List
                </Button>
              </div>
              
              {/* List Selection */}
              {groceryLists.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Select a list:</p>
                  {groceryLists.map(list => (
                  <button
                    key={list.id}
                      onClick={() => setCurrentList(list)}
                      className={`w-full text-left p-3 rounded border ${
                        currentList?.id === list.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="font-medium">{list.name}</div>
                      <div className="text-sm text-gray-500">
                        {list.items.length} items
                    </div>
                  </button>
                ))}
              </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Items */}
        <div className="lg:col-span-2">
          {currentList ? (
              <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  {currentList.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Add Item */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <Input
                    placeholder="Item name"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
                  />
                  <Input
                    type="number"
                    placeholder="Qty"
                    value={newItemQuantity}
                    onChange={(e) => setNewItemQuantity(e.target.value)}
                    min="1"
                  />
                  <select
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    className="p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="item">item</option>
                    <option value="lb">lb</option>
                    <option value="kg">kg</option>
                    <option value="oz">oz</option>
                    <option value="g">g</option>
                    <option value="cup">cup</option>
                    <option value="tbsp">tbsp</option>
                    <option value="tsp">tsp</option>
                    <option value="liter">liter</option>
                    <option value="ml">ml</option>
                    <option value="dozen">dozen</option>
                    <option value="pack">pack</option>
                    <option value="bunch">bunch</option>
                  </select>
                  <Button 
                    onClick={handleAddItem}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                      </Button>
                  </div>

                {/* Items List */}
                  <div className="space-y-2">
                  {currentList.items.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No items yet. Add some items to get started!</p>
                  ) : (
                    currentList.items.map(item => (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between p-3 rounded-lg border ${
                          item.isPurchased ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200'
                        }`}
                      >
                        {editingItem === item.id ? (
                          // Edit Mode
                          <div className="flex items-center space-x-2 flex-1">
                            <Input
                              value={editItemName}
                              onChange={(e) => setEditItemName(e.target.value)}
                              className="flex-1"
                            />
                            <Input
                              type="number"
                              value={editItemQuantity}
                              onChange={(e) => setEditItemQuantity(e.target.value)}
                              className="w-20"
                              min="1"
                            />
                            <select
                              value={editItemUnit}
                              onChange={(e) => setEditItemUnit(e.target.value)}
                              className="p-2 border rounded-md"
                            >
                              <option value="item">item</option>
                              <option value="lb">lb</option>
                              <option value="kg">kg</option>
                              <option value="oz">oz</option>
                              <option value="g">g</option>
                              <option value="cup">cup</option>
                              <option value="tbsp">tbsp</option>
                              <option value="tsp">tsp</option>
                              <option value="liter">liter</option>
                              <option value="ml">ml</option>
                              <option value="dozen">dozen</option>
                              <option value="pack">pack</option>
                              <option value="bunch">bunch</option>
                            </select>
                            <Button
                              onClick={handleSaveEdit}
                              size="sm"
                              className="bg-green-500 hover:bg-green-600"
                            >
                              Save
                            </Button>
                            <Button
                              onClick={handleCancelEdit}
                              variant="outline"
                              size="sm"
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          // View Mode
                          <>
                            <div className="flex items-center flex-1">
                          <button
                            onClick={() => handleToggleItem(item.id)}
                                className={`w-5 h-5 rounded border-2 mr-3 flex items-center justify-center ${
                              item.isPurchased
                                ? 'bg-green-500 border-green-500 text-white'
                                    : 'border-gray-300 hover:border-green-400'
                            }`}
                          >
                            {item.isPurchased && <Check className="h-3 w-3" />}
                          </button>
                              <span className={`flex-1 ${
                                item.isPurchased ? 'line-through text-gray-500' : 'text-gray-900'
                              }`}>
                                {item.name} ({item.quantity} {item.unit})
                              </span>
                          </div>
                          <div className="flex items-center space-x-2">
                              <Button
                                onClick={() => handleEditItem(item)}
                                variant="outline"
                                size="sm"
                                className="text-blue-600 border-blue-600 hover:bg-blue-50"
                              >
                                <Edit3 className="h-3 w-3" />
                              </Button>
                              <Button
                                onClick={() => handleDeleteItem(item.id)}
                                variant="outline"
                                size="sm"
                                className="text-red-600 border-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                          </div>
                          </>
                        )}
                      </div>
                    ))
              )}
            </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No list selected</h3>
                <p className="text-gray-500">Create a new list or select an existing one to get started</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}