import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Class } from '../types';

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [recentClasses, setRecentClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading recent classes
    setTimeout(() => {
      setRecentClasses([
        {
          _id: '1',
          title: 'Introduction to Feminization',
          description: 'Learn the basics of male feminization',
          category: 'beginner',
          difficulty: 'beginner',
          duration: 45,
          lessons: [],
          instructor: { name: 'Dr. Sarah', avatar: '/instructors/sarah.jpg', bio: 'Expert in gender studies' },
          thumbnail: '/classes/intro.jpg',
          tags: ['beginner', 'basics'],
          price: 0,
          isPremium: false,
          isFeatured: false,
          rating: 4.8,
          reviewCount: 156,
          enrolledCount: 1200,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          _id: '2',
          title: 'Makeup Fundamentals',
          description: 'Master the art of makeup application',
          category: 'beauty',
          difficulty: 'intermediate',
          duration: 60,
          lessons: [],
          instructor: { name: 'Maya', avatar: '/instructors/maya.jpg', bio: 'Professional makeup artist' },
          thumbnail: '/classes/makeup.jpg',
          tags: ['makeup', 'beauty'],
          price: 29.99,
          isPremium: true,
          isFeatured: false,
          rating: 4.9,
          reviewCount: 89,
          enrolledCount: 450,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]);
      setIsLoading(false);
    }, 1000);
  }, []);

  const achievements = [
    { name: 'First Steps', icon: '👣', description: 'Completed your first class', unlocked: true },
    { name: 'Dedicated Student', icon: '📚', description: 'Completed 5 classes', unlocked: true },
    { name: 'Fashion Forward', icon: '👗', description: 'Completed fashion course', unlocked: false },
    { name: 'Makeup Master', icon: '💄', description: 'Completed makeup course', unlocked: false },
  ];

  const quickActions = [
    { name: 'Browse Classes', icon: '📚', link: '/classes', color: 'from-pink-500 to-purple-500' },
    { name: 'Update Profile', icon: '👤', link: '/profile', color: 'from-purple-500 to-indigo-500' },
    { name: 'Visit Store', icon: '🛍️', link: '/store', color: 'from-indigo-500 to-blue-500' },
    { name: 'Join Community', icon: '👥', link: '/community', color: 'from-blue-500 to-cyan-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl p-8 text-white mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {user?.profile?.displayName || user?.username}! ✨
            </h1>
            <p className="text-pink-100 text-lg">
              Continue your feminization journey with our expert classes and supportive community.
            </p>
          </div>
          <div className="hidden md:block">
            <div className="text-right">
              <div className="text-2xl font-bold">{user?.progress?.totalClassesCompleted || 0}</div>
              <div className="text-pink-100">Classes Completed</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Progress Overview */}
          <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Progress 📊</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl">
                <div className="text-3xl font-bold text-pink-600 mb-2">
                  {user?.progress?.totalClassesCompleted || 0}
                </div>
                <div className="text-gray-600">Classes Completed</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {user?.progress?.totalTimeSpent || 0}
                </div>
                <div className="text-gray-600">Minutes Learned</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl">
                <div className="text-3xl font-bold text-indigo-600 mb-2">
                  {user?.progress?.achievements?.length || 0}
                </div>
                <div className="text-gray-600">Achievements</div>
              </div>
            </div>
          </div>

          {/* Recent Classes */}
          <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Recent Classes 📚</h2>
              <Link
                to="/classes"
                className="text-pink-600 hover:text-pink-500 font-medium transition-colors"
              >
                View All →
              </Link>
            </div>
            
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-24 bg-gray-200 rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {recentClasses.map((classItem) => (
                  <div
                    key={classItem._id}
                    className="flex items-center p-4 border border-pink-200 rounded-lg hover:shadow-md transition-shadow"
                  >
                    <img
                      src={classItem.thumbnail}
                      alt={classItem.title}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div className="ml-4 flex-1">
                      <h3 className="font-semibold text-gray-900">{classItem.title}</h3>
                      <p className="text-sm text-gray-600">{classItem.description}</p>
                      <div className="flex items-center mt-2">
                        <span className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full">
                          {classItem.difficulty}
                        </span>
                        <span className="text-xs text-gray-500 ml-2">
                          {classItem.duration} min
                        </span>
                      </div>
                    </div>
                    <Link
                      to={`/classes/${classItem._id}`}
                      className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-pink-600 hover:to-purple-600 transition-all duration-200"
                    >
                      Continue
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions ⚡</h2>
            <div className="space-y-3">
              {quickActions.map((action) => (
                <Link
                  key={action.name}
                  to={action.link}
                  className={`block p-4 rounded-lg bg-gradient-to-r ${action.color} text-white font-medium hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1`}
                >
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">{action.icon}</span>
                    <span>{action.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Achievements ��</h2>
            <div className="space-y-3">
              {achievements.map((achievement) => (
                <div
                  key={achievement.name}
                  className={`flex items-center p-3 rounded-lg border ${
                    achievement.unlocked
                      ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <span className="text-2xl mr-3">{achievement.icon}</span>
                  <div className="flex-1">
                    <div className={`font-medium ${
                      achievement.unlocked ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {achievement.name}
                    </div>
                    <div className={`text-sm ${
                      achievement.unlocked ? 'text-gray-600' : 'text-gray-400'
                    }`}>
                      {achievement.description}
                    </div>
                  </div>
                  {achievement.unlocked && (
                    <span className="text-yellow-500">✓</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Community Stats */}
          <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Community ��</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Followers</span>
                <span className="font-semibold text-gray-900">
                  {user?.social?.followers?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Following</span>
                <span className="font-semibold text-gray-900">
                  {user?.social?.following?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Posts</span>
                <span className="font-semibold text-gray-900">
                  {user?.social?.posts?.length || 0}
                </span>
              </div>
            </div>
            <Link
              to="/community"
              className="mt-4 block w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white text-center py-2 rounded-lg font-medium hover:from-pink-600 hover:to-purple-600 transition-all duration-200"
            >
              Join Community
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage; 