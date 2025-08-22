import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StarIcon, ClockIcon, UserIcon, BookOpenIcon, PlayIcon, CheckIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore';
import { Class } from '../types';
import axios from 'axios';

const ClassDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuthStore();
  const [classData, setClassData] = useState<Class | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [currentLesson, setCurrentLesson] = useState(0);
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    fetchClassData();
  }, [id]);

  const fetchClassData = async () => {
    try {
      const response = await axios.get(`/api/classes/${id}`);
      setClassData(response.data.data);
      
      // Check if user is enrolled
      if (isAuthenticated && user) {
        const enrollmentResponse = await axios.get(`/api/classes/${id}/enrollment`);
        setIsEnrolled(enrollmentResponse.data.data.isEnrolled);
      }
    } catch (error) {
      toast.error('Failed to load class details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to enroll in this class');
      return;
    }

    try {
      await axios.post(`/api/classes/${id}/enroll`);
      setIsEnrolled(true);
      toast.success('Successfully enrolled in class!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to enroll in class');
    }
  };

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to purchase this class');
      return;
    }

    try {
      const response = await axios.post(`/api/classes/${id}/purchase`);
      if (response.data.data.checkoutUrl) {
        window.location.href = response.data.data.checkoutUrl;
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to initiate purchase');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading class details...</p>
        </div>
      </div>
    );
  }

  if (!classData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Class not found</h1>
          <Link
            to="/classes"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            Back to Classes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      {/* Hero Section */}
      <section className="relative py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                {/* Breadcrumb */}
                <nav className="mb-6">
                  <ol className="flex items-center space-x-2 text-sm text-gray-500">
                    <li><Link to="/" className="hover:text-primary-600">Home</Link></li>
                    <li>/</li>
                    <li><Link to="/classes" className="hover:text-primary-600">Classes</Link></li>
                    <li>/</li>
                    <li className="text-gray-900">{classData.title}</li>
                  </ol>
                </nav>

                {/* Class Header */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900 mb-4">{classData.title}</h1>
                      <p className="text-lg text-gray-600 mb-6">{classData.description}</p>
                      
                      {/* Stats */}
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <div className="flex items-center">
                          <StarIcon className="w-5 h-5 text-yellow-400 mr-1" />
                          <span className="font-semibold text-gray-900">{classData.rating}</span>
                          <span className="ml-1">({classData.reviewCount} reviews)</span>
                        </div>
                        <div className="flex items-center">
                          <ClockIcon className="w-5 h-5 mr-1" />
                          <span>{classData.duration} minutes</span>
                        </div>
                        <div className="flex items-center">
                          <UserIcon className="w-5 h-5 mr-1" />
                          <span>{classData.enrolledCount} students enrolled</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Thumbnail */}
                    <div className="relative w-48 h-32 rounded-lg overflow-hidden">
                      <img
                        src={classData.thumbnail}
                        alt={classData.title}
                        className="w-full h-full object-cover"
                      />
                      {classData.lessons[0]?.videoUrl && (
                        <button
                          onClick={() => setShowVideo(true)}
                          className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 hover:bg-opacity-70 transition-all"
                        >
                          <PlayIcon className="w-12 h-12 text-white" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {classData.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Difficulty Badge */}
                  <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-primary-500 to-secondary-500 text-white">
                    {classData.difficulty.charAt(0).toUpperCase() + classData.difficulty.slice(1)} Level
                  </div>
                </div>

                {/* Instructor */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Instructor</h2>
                  <div className="flex items-center">
                    <img
                      src={classData.instructor.avatar}
                      alt={classData.instructor.name}
                      className="w-16 h-16 rounded-full border-2 border-primary-200"
                    />
                    <div className="ml-6">
                      <h3 className="text-xl font-semibold text-gray-900">{classData.instructor.name}</h3>
                      <p className="text-gray-600 mt-1">{classData.instructor.bio}</p>
                    </div>
                  </div>
                </div>

                {/* Lessons */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Content</h2>
                  <div className="space-y-4">
                    {classData.lessons.map((lesson, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                          currentLesson === index
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-primary-300'
                        }`}
                        onClick={() => setCurrentLesson(index)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-4 ${
                              currentLesson === index
                                ? 'bg-primary-500 text-white'
                                : 'bg-gray-200 text-gray-600'
                            }`}>
                              {index + 1}
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{lesson.title}</h3>
                              <p className="text-sm text-gray-500">{lesson.duration} minutes</p>
                            </div>
                          </div>
                          {isEnrolled && (
                            <CheckIcon className="w-5 h-5 text-green-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="sticky top-8"
              >
                {/* Enrollment Card */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                  <div className="text-center mb-6">
                    <div className="text-3xl font-bold text-gray-900 mb-2">
                      ${classData.price}
                    </div>
                    {classData.isPremium && (
                      <div className="text-sm text-primary-600 font-medium">Premium Class</div>
                    )}
                  </div>

                  {isEnrolled ? (
                    <div className="space-y-4">
                      <button className="w-full bg-green-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-600 transition-colors">
                        Continue Learning
                      </button>
                      <div className="text-center text-sm text-gray-500">
                        You're enrolled in this class
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <button
                        onClick={handleEnroll}
                        className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                      >
                        Enroll Now
                      </button>
                      <button
                        onClick={handlePurchase}
                        className="w-full border-2 border-primary-600 text-primary-600 py-3 px-6 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
                      >
                        Purchase Class
                      </button>
                    </div>
                  )}

                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-3">What you'll learn:</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li className="flex items-start">
                        <CheckIcon className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        Comprehensive feminization techniques
                      </li>
                      <li className="flex items-start">
                        <CheckIcon className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        Expert guidance and support
                      </li>
                      <li className="flex items-start">
                        <CheckIcon className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        Lifetime access to content
                      </li>
                      <li className="flex items-start">
                        <CheckIcon className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        Community access
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Progress Card (if enrolled) */}
                {isEnrolled && (
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Your Progress</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                          <span>Lessons completed</span>
                          <span>0 / {classData.lessons.length}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-primary-600 h-2 rounded-full" style={{ width: '0%' }}></div>
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary-600">0%</div>
                        <div className="text-sm text-gray-500">Complete</div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {showVideo && classData.lessons[0]?.videoUrl && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="relative w-full max-w-4xl">
            <button
              onClick={() => setShowVideo(false)}
              className="absolute -top-10 right-0 text-white text-2xl hover:text-gray-300"
            >
              ×
            </button>
            <video
              src={classData.lessons[0].videoUrl}
              controls
              className="w-full rounded-lg"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassDetailPage; 