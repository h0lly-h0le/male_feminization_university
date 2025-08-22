import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Class } from '../types';

const ClassesPage: React.FC = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [filteredClasses, setFilteredClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: 'all',
    difficulty: 'all',
    price: 'all',
  });
  const [searchTerm, setSearchTerm] = useState('');

  const categories = [
    { id: 'all', name: 'All Categories', icon: '📚' },
    { id: 'beginner', name: 'Beginner', icon: '🌱' },
    { id: 'beauty', name: 'Beauty & Makeup', icon: '💄' },
    { id: 'fashion', name: 'Fashion & Style', icon: '👗' },
    { id: 'behavior', name: 'Behavior & Mannerisms', icon: '🎭' },
    { id: 'voice', name: 'Voice Training', icon: '🎤' },
    { id: 'advanced', name: 'Advanced Techniques', icon: '⭐' },
  ];

  const difficulties = [
    { id: 'all', name: 'All Levels' },
    { id: 'beginner', name: 'Beginner' },
    { id: 'intermediate', name: 'Intermediate' },
    { id: 'advanced', name: 'Advanced' },
  ];

  useEffect(() => {
    // Simulate loading classes
    setTimeout(() => {
      const mockClasses: Class[] = [
        {
          _id: '1',
          title: 'Introduction to Feminization',
          description: 'Learn the fundamental concepts and begin your journey to femininity with confidence.',
          category: 'beginner',
          difficulty: 'beginner',
          duration: 45,
          lessons: [],
          instructor: { name: 'Dr. Sarah Chen', avatar: '/instructors/sarah.jpg', bio: 'Expert in gender studies' },
          thumbnail: '/classes/intro.jpg',
          tags: ['beginner', 'basics', 'foundation'],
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
          description: 'Master the art of makeup application with professional techniques and tips.',
          category: 'beauty',
          difficulty: 'intermediate',
          duration: 60,
          lessons: [],
          instructor: { name: 'Maya Rodriguez', avatar: '/instructors/maya.jpg', bio: 'Professional makeup artist' },
          thumbnail: '/classes/makeup.jpg',
          tags: ['makeup', 'beauty', 'cosmetics'],
          price: 29.99,
          isPremium: true,
          isFeatured: false,
          rating: 4.9,
          reviewCount: 89,
          enrolledCount: 450,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          _id: '3',
          title: 'Feminine Fashion Essentials',
          description: 'Discover your personal style and build a feminine wardrobe that suits you.',
          category: 'fashion',
          difficulty: 'intermediate',
          duration: 75,
          lessons: [],
          instructor: { name: 'Emma Thompson', avatar: '/instructors/emma.jpg', bio: 'Fashion consultant' },
          thumbnail: '/classes/fashion.jpg',
          tags: ['fashion', 'style', 'wardrobe'],
          price: 39.99,
          isPremium: true,
          isFeatured: false,
          rating: 4.7,
          reviewCount: 234,
          enrolledCount: 678,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          _id: '4',
          title: 'Voice Feminization Training',
          description: 'Learn techniques to develop a more feminine voice through vocal exercises.',
          category: 'voice',
          difficulty: 'advanced',
          duration: 90,
          lessons: [],
          instructor: { name: 'Dr. Lisa Park', avatar: '/instructors/lisa.jpg', bio: 'Speech therapist' },
          thumbnail: '/classes/voice.jpg',
          tags: ['voice', 'speech', 'training'],
          price: 49.99,
          isPremium: true,
          isFeatured: false,
          rating: 4.6,
          reviewCount: 67,
          enrolledCount: 234,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          _id: '5',
          title: 'Feminine Posture & Movement',
          description: 'Develop graceful posture and feminine movement patterns.',
          category: 'behavior',
          difficulty: 'beginner',
          duration: 50,
          lessons: [],
          instructor: { name: 'Grace Williams', avatar: '/instructors/grace.jpg', bio: 'Dance instructor' },
          thumbnail: '/classes/posture.jpg',
          tags: ['posture', 'movement', 'grace'],
          price: 19.99,
          isPremium: true,
          isFeatured: false,
          rating: 4.5,
          reviewCount: 123,
          enrolledCount: 456,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          _id: '6',
          title: 'Advanced Feminization Techniques',
          description: 'Take your feminization to the next level with advanced strategies.',
          category: 'advanced',
          difficulty: 'advanced',
          duration: 120,
          lessons: [],
          instructor: { name: 'Sophia Martinez', avatar: '/instructors/sophia.jpg', bio: 'Gender specialist' },
          thumbnail: '/classes/advanced.jpg',
          tags: ['advanced', 'techniques', 'mastery'],
          price: 79.99,
          isPremium: true,
          isFeatured: false,
          rating: 4.9,
          reviewCount: 45,
          enrolledCount: 89,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      setClasses(mockClasses);
      setFilteredClasses(mockClasses);
      setIsLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    let filtered = classes;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(classItem =>
        classItem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        classItem.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        classItem.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter(classItem => classItem.category === filters.category);
    }

    // Apply difficulty filter
    if (filters.difficulty !== 'all') {
      filtered = filtered.filter(classItem => classItem.difficulty === filters.difficulty);
    }

    // Apply price filter
    if (filters.price === 'free') {
      filtered = filtered.filter(classItem => classItem.price === 0);
    } else if (filters.price === 'paid') {
      filtered = filtered.filter(classItem => classItem.price > 0);
    }

    setFilteredClasses(filtered);
  }, [classes, filters, searchTerm]);

  const handleFilterChange = (filterType: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Explore Our Classes 📚
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Discover expert-led classes designed to help you on your feminization journey. 
          From beginner basics to advanced techniques, we have everything you need.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl shadow-lg border border-pink-200 p-6 mb-8">
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Search classes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400">🔍</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="w-full px-3 py-2 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.icon} {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
            <select
              value={filters.difficulty}
              onChange={(e) => handleFilterChange('difficulty', e.target.value)}
              className="w-full px-3 py-2 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
            >
              {difficulties.map((difficulty) => (
                <option key={difficulty.id} value={difficulty.id}>
                  {difficulty.name}
                </option>
              ))}
            </select>
          </div>

          {/* Price Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
            <select
              value={filters.price}
              onChange={(e) => handleFilterChange('price', e.target.value)}
              className="w-full px-3 py-2 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
            >
              <option value="all">All Prices</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-600">
          Showing {filteredClasses.length} of {classes.length} classes
        </p>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">Sort by:</span>
          <select className="text-sm border border-pink-300 rounded px-2 py-1 focus:ring-2 focus:ring-pink-500 focus:border-transparent">
            <option>Most Popular</option>
            <option>Newest</option>
            <option>Highest Rated</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Classes Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-white rounded-2xl shadow-lg border border-pink-200 overflow-hidden">
                <div className="h-48 bg-gray-200"></div>
                <div className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClasses.map((classItem) => (
            <div
              key={classItem._id}
              className="bg-white rounded-2xl shadow-lg border border-pink-200 overflow-hidden hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1"
            >
              {/* Class Image */}
              <div className="relative h-48 bg-gradient-to-br from-pink-100 to-purple-100">
                <img
                  src={classItem.thumbnail}
                  alt={classItem.title}
                  className="w-full h-full object-cover"
                />
                {classItem.isPremium && (
                  <div className="absolute top-3 right-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                    ⭐ Premium
                  </div>
                )}
                {classItem.price === 0 && (
                  <div className="absolute top-3 left-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                    🆓 Free
                  </div>
                )}
              </div>

              {/* Class Content */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full">
                    {classItem.difficulty}
                  </span>
                  <div className="flex items-center text-sm text-gray-500">
                    <span>⭐ {classItem.rating}</span>
                    <span className="ml-1">({classItem.reviewCount})</span>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {classItem.title}
                </h3>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {classItem.description}
                </p>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <img
                      src={classItem.instructor.avatar}
                      alt={classItem.instructor.name}
                      className="w-6 h-6 rounded-full mr-2"
                    />
                    <span>{classItem.instructor.name}</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {classItem.duration} min
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-lg font-bold text-gray-900">
                    {classItem.price === 0 ? 'Free' : `$${classItem.price}`}
                  </div>
                  <Link
                    to={`/classes/${classItem._id}`}
                    className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-pink-600 hover:to-purple-600 transition-all duration-200"
                  >
                    {classItem.price === 0 ? 'Enroll Free' : 'Learn More'}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {!isLoading && filteredClasses.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No classes found</h3>
          <p className="text-gray-600 mb-6">
            Try adjusting your filters or search terms to find what you're looking for.
          </p>
          <button
            onClick={() => {
              setFilters({ category: 'all', difficulty: 'all', price: 'all' });
              setSearchTerm('');
            }}
            className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-lg font-medium hover:from-pink-600 hover:to-purple-600 transition-all duration-200"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default ClassesPage; 