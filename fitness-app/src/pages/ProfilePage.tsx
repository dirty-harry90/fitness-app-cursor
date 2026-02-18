import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Calendar, 
  Target, 
  Settings, 
  Camera,
  Save,
  Edit,
  LogOut
} from 'lucide-react';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import Select, { SelectOption } from '@/components/ui/Select';
import { useUserStore } from '@/types/store';
import { formatDate } from '@/utils';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: 'Demo User',
    firstName: 'Demo',
    lastName: 'User',
    email: 'demo@example.com',
    gender: 'Prefer not to say',
    height: 175, // cm
    weight: 70, // kg
    dateOfBirth: new Date('1990-01-01'),
    joinDate: new Date('2024-01-01'),
    timezone: 'America/New_York', // Default timezone
  });
  const { user, logout, updateUser } = useUserStore();


  // Load user profile data from localStorage and user store
  useEffect(() => {
    // First, try to load from localStorage
    const savedProfileData = localStorage.getItem('profile-data');
    console.log('ProfilePage loading - savedProfileData exists:', !!savedProfileData);
    if (savedProfileData) {
      try {
        const parsed = JSON.parse(savedProfileData);
        console.log('Parsed profile data:', parsed);
        // Convert dateOfBirth back to Date object
        if (parsed.dateOfBirth) {
          parsed.dateOfBirth = new Date(parsed.dateOfBirth);
        }
        // Convert joinDate back to Date object
        if (parsed.joinDate) {
          parsed.joinDate = new Date(parsed.joinDate);
        }
        setProfileData(parsed);
      } catch (error) {
        console.error('Error loading saved profile data:', error);
      }
    } else if (user) {
      // Fallback to user store data
      setProfileData(prev => ({
        ...prev,
        firstName: user.firstName || prev.firstName,
        lastName: user.lastName || prev.lastName,
        email: user.email || prev.email,
        gender: user.gender || prev.gender,
        height: user.height || prev.height,
        weight: user.weight || prev.weight,
        dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : prev.dateOfBirth,
        timezone: user.timezone || prev.timezone,
      }));
    }
  }, [user]);

  const handleSave = () => {
    try {
      // Save to localStorage
      localStorage.setItem('profile-data', JSON.stringify(profileData));
      
      // Update user store if user is logged in
      if (user) {
        updateUser({
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          email: profileData.email,
          gender: profileData.gender,
          height: profileData.height,
          weight: profileData.weight,
          dateOfBirth: profileData.dateOfBirth,
          timezone: profileData.timezone,
        });
      }
      
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving profile data:', error);
      toast.error('Failed to save profile data');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };


  const timezoneOptions: SelectOption[] = [
    // North America
    { value: 'America/New_York', label: 'Eastern Time (ET) - New York' },
    { value: 'America/Chicago', label: 'Central Time (CT) - Chicago' },
    { value: 'America/Denver', label: 'Mountain Time (MT) - Denver' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (PT) - Los Angeles' },
    { value: 'America/Anchorage', label: 'Alaska Time (AKT) - Anchorage' },
    { value: 'Pacific/Honolulu', label: 'Hawaii Time (HST) - Honolulu' },
    { value: 'America/Toronto', label: 'Eastern Time (ET) - Toronto' },
    { value: 'America/Vancouver', label: 'Pacific Time (PT) - Vancouver' },
    { value: 'America/Mexico_City', label: 'Central Time (CT) - Mexico City' },
    
    // Europe
    { value: 'Europe/London', label: 'Greenwich Mean Time (GMT) - London' },
    { value: 'Europe/Paris', label: 'Central European Time (CET) - Paris' },
    { value: 'Europe/Berlin', label: 'Central European Time (CET) - Berlin' },
    { value: 'Europe/Rome', label: 'Central European Time (CET) - Rome' },
    { value: 'Europe/Madrid', label: 'Central European Time (CET) - Madrid' },
    { value: 'Europe/Amsterdam', label: 'Central European Time (CET) - Amsterdam' },
    { value: 'Europe/Brussels', label: 'Central European Time (CET) - Brussels' },
    { value: 'Europe/Zurich', label: 'Central European Time (CET) - Zurich' },
    { value: 'Europe/Vienna', label: 'Central European Time (CET) - Vienna' },
    { value: 'Europe/Prague', label: 'Central European Time (CET) - Prague' },
    { value: 'Europe/Warsaw', label: 'Central European Time (CET) - Warsaw' },
    { value: 'Europe/Stockholm', label: 'Central European Time (CET) - Stockholm' },
    { value: 'Europe/Oslo', label: 'Central European Time (CET) - Oslo' },
    { value: 'Europe/Copenhagen', label: 'Central European Time (CET) - Copenhagen' },
    { value: 'Europe/Helsinki', label: 'Eastern European Time (EET) - Helsinki' },
    { value: 'Europe/Athens', label: 'Eastern European Time (EET) - Athens' },
    { value: 'Europe/Bucharest', label: 'Eastern European Time (EET) - Bucharest' },
    { value: 'Europe/Moscow', label: 'Moscow Time (MSK) - Moscow' },
    { value: 'Europe/Istanbul', label: 'Turkey Time (TRT) - Istanbul' },
    
    // Asia
    { value: 'Asia/Tokyo', label: 'Japan Standard Time (JST) - Tokyo' },
    { value: 'Asia/Seoul', label: 'Korea Standard Time (KST) - Seoul' },
    { value: 'Asia/Shanghai', label: 'China Standard Time (CST) - Shanghai' },
    { value: 'Asia/Hong_Kong', label: 'Hong Kong Time (HKT) - Hong Kong' },
    { value: 'Asia/Singapore', label: 'Singapore Time (SGT) - Singapore' },
    { value: 'Asia/Bangkok', label: 'Indochina Time (ICT) - Bangkok' },
    { value: 'Asia/Jakarta', label: 'Western Indonesia Time (WIB) - Jakarta' },
    { value: 'Asia/Manila', label: 'Philippine Time (PHT) - Manila' },
    { value: 'Asia/Kolkata', label: 'India Standard Time (IST) - Mumbai' },
    { value: 'Asia/Dubai', label: 'Gulf Standard Time (GST) - Dubai' },
    { value: 'Asia/Tehran', label: 'Iran Standard Time (IRST) - Tehran' },
    { value: 'Asia/Karachi', label: 'Pakistan Standard Time (PKT) - Karachi' },
    { value: 'Asia/Dhaka', label: 'Bangladesh Standard Time (BST) - Dhaka' },
    { value: 'Asia/Kathmandu', label: 'Nepal Time (NPT) - Kathmandu' },
    
    // Australia & Oceania
    { value: 'Australia/Sydney', label: 'Australian Eastern Time (AEST) - Sydney' },
    { value: 'Australia/Melbourne', label: 'Australian Eastern Time (AEST) - Melbourne' },
    { value: 'Australia/Perth', label: 'Australian Western Time (AWST) - Perth' },
    { value: 'Australia/Adelaide', label: 'Australian Central Time (ACST) - Adelaide' },
    { value: 'Pacific/Auckland', label: 'New Zealand Time (NZST) - Auckland' },
    { value: 'Pacific/Fiji', label: 'Fiji Time (FJT) - Suva' },
    
    // Africa
    { value: 'Africa/Cairo', label: 'Eastern European Time (EET) - Cairo' },
    { value: 'Africa/Johannesburg', label: 'South Africa Time (SAST) - Johannesburg' },
    { value: 'Africa/Lagos', label: 'West Africa Time (WAT) - Lagos' },
    { value: 'Africa/Nairobi', label: 'East Africa Time (EAT) - Nairobi' },
    { value: 'Africa/Casablanca', label: 'Western European Time (WET) - Casablanca' },
    
    // South America
    { value: 'America/Sao_Paulo', label: 'Brasília Time (BRT) - São Paulo' },
    { value: 'America/Argentina/Buenos_Aires', label: 'Argentina Time (ART) - Buenos Aires' },
    { value: 'America/Santiago', label: 'Chile Time (CLT) - Santiago' },
    { value: 'America/Lima', label: 'Peru Time (PET) - Lima' },
    { value: 'America/Bogota', label: 'Colombia Time (COT) - Bogotá' },
    
    // UTC and GMT
    { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
    { value: 'GMT', label: 'Greenwich Mean Time (GMT)' },
  ];


  return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
            <p className="text-gray-600">Manage your account and preferences</p>
          </div>
        <div className="flex space-x-2">
          {isEditing ? (
            <>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Profile Picture */}
              <div className="flex items-center space-x-6">
                <div className="relative">
                  <div className="h-24 w-24 bg-primary-100 rounded-full flex items-center justify-center">
                    <User className="h-12 w-12 text-primary-600" />
                  </div>
                  {isEditing && (
                    <button className="absolute bottom-0 right-0 h-8 w-8 bg-primary-600 text-white rounded-full flex items-center justify-center hover:bg-primary-700">
                      <Camera className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {profileData.firstName} {profileData.lastName}
                  </h3>
                  <p className="text-gray-500">{profileData.email}</p>
                  <p className="text-sm text-gray-400">
                    Member since {formatDate(profileData.joinDate)}
                  </p>
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="First Name"
                  value={profileData.firstName}
                  onChange={(e) => setProfileData(prev => ({ ...prev, firstName: e.target.value }))}
                  disabled={!isEditing}
                />
                <Input
                  label="Last Name"
                  value={profileData.lastName}
                  onChange={(e) => setProfileData(prev => ({ ...prev, lastName: e.target.value }))}
                  disabled={!isEditing}
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                  disabled={!isEditing}
                />
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Gender</label>
                  {isEditing ? (
                    <select
                      value={profileData.gender}
                      onChange={(e) => setProfileData(prev => ({ ...prev, gender: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <div className="px-3 py-2 text-gray-900 bg-gray-50 rounded-md">
                      {profileData.gender}
                    </div>
                  )}
                </div>
                <Input
                  label="Height (cm)"
                  type="number"
                  value={profileData.height}
                  onChange={(e) => setProfileData(prev => ({ ...prev, height: parseInt(e.target.value) || 0 }))}
                  disabled={!isEditing}
                />
                <Input
                  label="Weight (kg)"
                  type="number"
                  value={profileData.weight}
                  onChange={(e) => setProfileData(prev => ({ ...prev, weight: parseInt(e.target.value) || 0 }))}
                  disabled={!isEditing}
                />
                <Input
                  label="Date of Birth"
                  type="date"
                  value={profileData.dateOfBirth ? profileData.dateOfBirth.toISOString().split('T')[0] : ''}
                  onChange={(e) => setProfileData(prev => ({ ...prev, dateOfBirth: new Date(e.target.value) }))}
                  disabled={!isEditing}
                />
              </div>
            </CardContent>
          </Card>


          {/* Account Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>Manage your account preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <h4 className="font-medium text-gray-900">Email Notifications</h4>
                  <p className="text-sm text-gray-500">Receive updates about your fitness progress</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
              
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <h4 className="font-medium text-gray-900">Push Notifications</h4>
                  <p className="text-sm text-gray-500">Get reminders for meals and workouts</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
              
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <h4 className="font-medium text-gray-900">Data Sharing</h4>
                  <p className="text-sm text-gray-500">Allow sharing of anonymous fitness data</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
              
              <div className="py-3">
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Timezone</h4>
                  <p className="text-sm text-gray-500">Select your timezone for accurate time display</p>
                  <div className="max-w-md">
                    <Select
                      options={timezoneOptions}
                      value={profileData.timezone}
                      onChange={(value) => {
                        console.log('Timezone changed to:', value);
                        setProfileData(prev => ({ ...prev, timezone: value }));
                      }}
                      disabled={!isEditing}
                      placeholder="Select timezone"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">


          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Account Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <Settings className="h-4 w-4 mr-2" />
                Privacy Settings
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Target className="h-4 w-4 mr-2" />
                Set Goals
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="h-4 w-4 mr-2" />
                Export Data
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
    );
}
