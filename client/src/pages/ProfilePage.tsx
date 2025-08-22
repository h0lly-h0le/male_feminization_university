import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

const ProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, updateProfile } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // If no ID is provided, show current user's profile
  const profileUser = user; // In a real app, you'd fetch the user by ID
  
  const [formData, setFormData] = useState({
    displayName: profileUser?.profile?.displayName || '',
    bio: profileUser?.profile?.bio || '',
    age: profileUser?.profile?.age || '',
    location: profileUser?.profile?.location || '',
    pronouns: profileUser?.profile?.pronouns || 'he/him',
    experienceLevel: profileUser?.profile?.experienceLevel || 'beginner',
    interests: profileUser?.profile?.interests || [],
    goals: profileUser?.profile?.goals || [],
    isPublic: profileUser?.profile?.isPublic || true,
  });

  const interestOptions = [
    'crossdressing', 'makeup', 'fashion', 'behavior', 'voice', 
    'posture', 'mannerisms', 'roleplay', 'submission', 'dominance', 'bdsm', 'other'
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleInterestToggle = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleGoalChange = (index: number, value: string) => {
    const newGoals = [...formData.goals];
    newGoals[index] = value;
    setFormData(prev => ({ ...prev, goals: newGoals }));
  };

  const addGoal = () => {
    setFormData(prev => ({ ...prev, goals: [...prev.goals, ''] }));
  };

  const removeGoal = (index: number) => {
    setFormData(prev => ({ ...prev, goals: prev.goals.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await updateProfile({ ...formData, age: Number(formData.age) });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl p-8 text-white mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="relative">
              <img
                src={profileUser?.profile?.avatar || '/default-avatar.png'}
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-white/20"
              />
              {profileUser?.social?.isVerified && (
                <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white rounded-full p-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-2">
                {profileUser?.profile?.displayName || profileUser?.username}
              </h1>
              <p className="text-pink-100 text-lg mb-2">
                {profileUser?.profile?.pronouns} • {profileUser?.profile?.experienceLevel}
              </p>
              {profileUser?.profile?.location && (
                <p className="text-pink-100">📍 {profileUser?.profile?.location}</p>
              )}
            </div>
          </div>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
            >
              Edit Profile ✏️
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Bio */}
          <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About Me ��</h2>
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                    placeholder="Enter your display name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bio
                  </label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-4 py-3 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                    placeholder="Tell us about yourself..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Age
                    </label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      min="18"
                      max="100"
                      className="w-full px-4 py-3 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                      placeholder="City, Country"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pronouns
                    </label>
                    <select
                      name="pronouns"
                      value={formData.pronouns}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="he/him">He/Him</option>
                      <option value="she/her">She/Her</option>
                      <option value="they/them">They/Them</option>
                      <option value="he/they">He/They</option>
                      <option value="she/they">She/They</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Experience Level
                    </label>
                    <select
                      name="experienceLevel"
                      value={formData.experienceLevel}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="expert">Expert</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isPublic"
                    checked={formData.isPublic}
                    onChange={handleChange}
                    className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-pink-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-700">
                    Make my profile public
                  </label>
                </div>

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-lg font-medium hover:from-pink-600 hover:to-purple-600 transition-all duration-200 disabled:opacity-50"
                  >
                    {isLoading ? 'Saving...' : 'Save Changes ✨'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="border border-pink-300 text-pink-600 px-6 py-3 rounded-lg font-medium hover:bg-pink-50 transition-all duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <p className="text-gray-700 leading-relaxed">
                  {profileUser?.profile?.bio || 'No bio yet. Click "Edit Profile" to add one!'}
                </p>
              </div>
            )}
          </div>

          {/* Interests */}
          <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Interests & Goals 🎯</h2>
            
            {isEditing ? (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Interests
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {interestOptions.map((interest) => (
                      <label key={interest} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.interests.includes(interest)}
                          onChange={() => handleInterestToggle(interest)}
                          className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-pink-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700 capitalize">
                          {interest}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Goals
                  </label>
                  <div className="space-y-3">
                    {formData.goals.map((goal, index) => (
                      <div key={index} className="flex space-x-2">
                        <input
                          type="text"
                          value={goal}
                          onChange={(e) => handleGoalChange(index, e.target.value)}
                          className="flex-1 px-4 py-2 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                          placeholder="Enter a goal..."
                        />
                        <button
                          type="button"
                          onClick={() => removeGoal(index)}
                          className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addGoal}
                      className="text-pink-600 hover:text-pink-500 font-medium"
                    >
                      + Add Goal
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Interests</h3>
                  {profileUser?.profile?.interests && profileUser.profile.interests.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {profileUser.profile.interests.map((interest) => (
                        <span
                          key={interest}
                          className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm capitalize"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No interests added yet.</p>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Goals</h3>
                  {profileUser?.profile?.goals && profileUser.profile.goals.length > 0 ? (
                    <ul className="space-y-2">
                      {profileUser.profile.goals.map((goal, index) => (
                        <li key={index} className="flex items-center text-gray-700">
                          <span className="text-pink-500 mr-2">✨</span>
                          {goal}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500">No goals added yet.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Stats */}
          <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Statistics 📊</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Classes Completed</span>
                <span className="font-semibold text-gray-900">
                  {profileUser?.progress?.totalClassesCompleted || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Time Spent Learning</span>
                <span className="font-semibold text-gray-900">
                  {profileUser?.progress?.totalTimeSpent || 0} min
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Achievements</span>
                <span className="font-semibold text-gray-900">
                  {profileUser?.progress?.achievements?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Member Since</span>
                <span className="font-semibold text-gray-900">
                  {profileUser?.createdAt ? new Date(profileUser.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Social */}
          <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Social 👥</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Followers</span>
                <span className="font-semibold text-gray-900">
                  {profileUser?.social?.followers?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Following</span>
                <span className="font-semibold text-gray-900">
                  {profileUser?.social?.following?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Posts</span>
                <span className="font-semibold text-gray-900">
                  {profileUser?.social?.posts?.length || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Subscription */}
          <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Subscription 💎</h2>
            <div className="text-center">
              <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
                profileUser?.subscription?.plan === 'vip' 
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  : profileUser?.subscription?.plan === 'premium'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {profileUser?.subscription?.plan === 'vip' && '👑 '}
                {profileUser?.subscription?.plan === 'premium' && '⭐ '}
                {(() => {
                  const plan = profileUser?.subscription?.plan;
                  return plan ? plan.charAt(0).toUpperCase() + plan.slice(1) : 'Free';
                })()}
              </div>
              {profileUser?.subscription?.plan !== 'free' && (
                <p className="text-sm text-gray-600 mt-2">
                  Expires: {profileUser?.subscription?.endDate ? new Date(profileUser.subscription.endDate).toLocaleDateString() : 'N/A'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage; 