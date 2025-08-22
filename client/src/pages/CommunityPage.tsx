import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ChatBubbleLeftRightIcon,
  UserGroupIcon,
  HeartIcon,
  ShareIcon,
  BookmarkIcon,
  EllipsisHorizontalIcon,
  PlusIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore';
import axios from 'axios';

interface Post {
  _id: string;
  title: string;
  content: string;
  author: {
    _id: string;
    username: string;
    profile: {
      displayName?: string;
      avatar?: string;
    };
    social?: {
      followers: string[];
      following: string[];
      isVerified: boolean;
    };
  };
  likes: string[];
  comments: Array<{
    _id: string;
    content: string;
    author: {
      _id: string;
      username: string;
      profile: {
        displayName?: string;
        avatar?: string;
      };
    };
    createdAt: string;
  }>;
  tags: string[];
  category: string;
  createdAt: string;
  updatedAt: string;
}

interface User {
  _id: string;
  username: string;
  profile: {
    displayName?: string;
    avatar?: string;
    bio?: string;
    experienceLevel: string;
  };
  social: {
    followers: string[];
    following: string[];
    isVerified: boolean;
  };
}

const CommunityPage: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'users' | 'forums'>('posts');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All Posts' },
    { id: 'general', name: 'General Discussion' },
    { id: 'fashion', name: 'Fashion & Style' },
    { id: 'makeup', name: 'Makeup & Beauty' },
    { id: 'voice', name: 'Voice Training' },
    { id: 'support', name: 'Support & Advice' },
    { id: 'progress', name: 'Progress Updates' }
  ];

  useEffect(() => {
    fetchCommunityData();
  }, []);

  const fetchCommunityData = async () => {
    try {
      const [postsResponse, usersResponse] = await Promise.all([
        axios.get('/api/social/posts'),
        axios.get('/api/social/users')
      ]);
      
      setPosts(postsResponse.data.data);
      setUsers(usersResponse.data.data);
    } catch (error) {
      toast.error('Failed to load community data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (!isAuthenticated) {
      toast.error('Please log in to like posts');
      return;
    }

    try {
      await axios.post(`/api/social/posts/${postId}/like`);
      setPosts(prev => prev.map(post => {
        if (post._id === postId) {
          const isLiked = post.likes.includes(user?._id || '');
          return {
            ...post,
            likes: isLiked 
              ? post.likes.filter(id => id !== user?._id)
              : [...post.likes, user?._id || '']
          };
        }
        return post;
      }));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to like post');
    }
  };

  const handleFollow = async (userId: string) => {
    if (!isAuthenticated) {
      toast.error('Please log in to follow users');
      return;
    }

    try {
      await axios.post(`/api/social/users/${userId}/follow`);
      setUsers(prev => prev.map(user => {
        if (user._id === userId) {
          const isFollowing = user.social.followers.includes(user?._id || '');
          return {
            ...user,
            social: {
              ...user.social,
              followers: isFollowing 
                ? user.social.followers.filter(id => id !== user?._id)
                : [...user.social.followers, user?._id || '']
            }
          };
        }
        return user;
      }));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to follow user');
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredUsers = users.filter(user => {
    return user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
           user.profile.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           user.profile.bio?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading community...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Community Hub
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Connect with like-minded individuals, share your journey, and find support 
                in our welcoming and inclusive community.
              </p>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search posts, users, or topics..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                
                {activeTab === 'posts' && (
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                )}

                {isAuthenticated && (
                  <Link
                    to="/community/new-post"
                    className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                  >
                    <PlusIcon className="w-5 h-5 mr-2" />
                    New Post
                  </Link>
                )}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex justify-center mb-8">
              <div className="bg-white rounded-2xl shadow-lg p-2">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setActiveTab('posts')}
                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                      activeTab === 'posts'
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <ChatBubbleLeftRightIcon className="w-5 h-5 inline mr-2" />
                    Posts
                  </button>
                  <button
                    onClick={() => setActiveTab('users')}
                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                      activeTab === 'users'
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <UserGroupIcon className="w-5 h-5 inline mr-2" />
                    Members
                  </button>
                  <button
                    onClick={() => setActiveTab('forums')}
                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                      activeTab === 'forums'
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Forums
                  </button>
                </div>
              </div>
            </div>

            {/* Content */}
            {activeTab === 'posts' && (
              <div className="space-y-6">
                {filteredPosts.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">💬</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts found</h3>
                    <p className="text-gray-600">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  filteredPosts.map((post, index) => (
                    <motion.div
                      key={post._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="bg-white rounded-2xl shadow-lg p-6"
                    >
                      {/* Post Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={post.author.profile.avatar || '/avatars/default.jpg'}
                            alt={post.author.username}
                            className="w-12 h-12 rounded-full border-2 border-primary-200"
                          />
                          <div>
                            <div className="flex items-center space-x-2">
                              <h3 className="font-semibold text-gray-900">
                                {post.author.profile.displayName || post.author.username}
                              </h3>
                              {post.author.social?.isVerified && (
                                <span className="text-primary-600">✓</span>
                              )}
                            </div>
                            <p className="text-sm text-gray-500">
                              {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <button className="text-gray-400 hover:text-gray-600">
                          <EllipsisHorizontalIcon className="w-5 h-5" />
                        </button>
                      </div>

                      {/* Post Content */}
                      <div className="mb-4">
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">
                          {post.title}
                        </h2>
                        <p className="text-gray-600 leading-relaxed">
                          {post.content.length > 200 
                            ? `${post.content.substring(0, 200)}...` 
                            : post.content
                          }
                        </p>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {post.tags.map((tag, tagIndex) => (
                          <span
                            key={tagIndex}
                            className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {/* Post Actions */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-6">
                          <button
                            onClick={() => handleLike(post._id)}
                            className={`flex items-center space-x-2 ${
                              post.likes.includes(user?._id || '')
                                ? 'text-red-500'
                                : 'text-gray-500 hover:text-red-500'
                            }`}
                          >
                            {post.likes.includes(user?._id || '') ? (
                              <HeartIconSolid className="w-5 h-5" />
                            ) : (
                              <HeartIcon className="w-5 h-5" />
                            )}
                            <span>{post.likes.length}</span>
                          </button>
                          <button className="flex items-center space-x-2 text-gray-500 hover:text-gray-700">
                            <ChatBubbleLeftRightIcon className="w-5 h-5" />
                            <span>{post.comments.length}</span>
                          </button>
                          <button className="flex items-center space-x-2 text-gray-500 hover:text-gray-700">
                            <ShareIcon className="w-5 h-5" />
                            <span>Share</span>
                          </button>
                        </div>
                        <button className="text-gray-500 hover:text-gray-700">
                          <BookmarkIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'users' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredUsers.length === 0 ? (
                  <div className="col-span-full text-center py-12">
                    <div className="text-6xl mb-4">👥</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No users found</h3>
                    <p className="text-gray-600">Try adjusting your search</p>
                  </div>
                ) : (
                  filteredUsers.map((user, index) => (
                    <motion.div
                      key={user._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="bg-white rounded-2xl shadow-lg p-6"
                    >
                      <div className="text-center">
                        <img
                          src={user.profile.avatar || '/avatars/default.jpg'}
                          alt={user.username}
                          className="w-20 h-20 rounded-full border-4 border-primary-200 mx-auto mb-4"
                        />
                        <div className="flex items-center justify-center space-x-2 mb-2">
                          <h3 className="font-semibold text-gray-900">
                            {user.profile.displayName || user.username}
                          </h3>
                          {user.social.isVerified && (
                            <span className="text-primary-600">✓</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mb-3">
                          @{user.username}
                        </p>
                        {user.profile.bio && (
                          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                            {user.profile.bio}
                          </p>
                        )}
                        <div className="flex items-center justify-center space-x-4 mb-4 text-sm text-gray-500">
                          <span>{user.social.followers.length} followers</span>
                          <span>{user.social.following.length} following</span>
                        </div>
                        <div className="flex space-x-2">
                          <Link
                            to={`/profile/${user._id}`}
                            className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors text-sm"
                          >
                            View Profile
                          </Link>
                          {isAuthenticated && user._id !== user?._id && (
                            <button
                              onClick={() => handleFollow(user._id)}
                              className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-colors ${
                                user.social.followers.includes(user?._id || '')
                                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                  : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                              }`}
                            >
                              {user.social.followers.includes(user?._id || '') ? 'Following' : 'Follow'}
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'forums' && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🏛️</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Forums Coming Soon</h3>
                <p className="text-gray-600">
                  We're working on creating dedicated forum sections for different topics.
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default CommunityPage; 