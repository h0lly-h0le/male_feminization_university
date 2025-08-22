import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  UsersIcon,
  AcademicCapIcon,
  ShoppingBagIcon,
  ChartBarIcon,
  CogIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout';
import { useAuthStore } from '../../stores/authStore';
import axios from 'axios';

interface DashboardStats {
  totalUsers: number;
  totalClasses: number;
  totalProducts: number;
  totalOrders: number;
  activeUsers: number;
  revenue: number;
}

interface User {
  _id: string;
  username: string;
  email: string;
  profile: {
    displayName?: string;
    avatar?: string;
  };
  subscription: {
    plan: string;
  };
  isAdmin: boolean;
  emailVerified: boolean;
  createdAt: string;
  lastLogin?: string;
}

interface Class {
  _id: string;
  title: string;
  category: string;
  difficulty: string;
  enrolledCount: number;
  rating: number;
  isPremium: boolean;
  isFeatured: boolean;
  createdAt: string;
}

interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  inStock: boolean;
  stockQuantity: number;
  isFeatured: boolean;
  createdAt: string;
}

const AdminDashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'classes' | 'products' | 'settings'>('overview');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, usersResponse, classesResponse, productsResponse] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/users'),
        axios.get('/api/admin/classes'),
        axios.get('/api/admin/products')
      ]);

      setStats(statsResponse.data.data);
      setUsers(usersResponse.data.data);
      setClasses(classesResponse.data.data);
      setProducts(productsResponse.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserAction = async (userId: string, action: 'verify' | 'suspend' | 'delete') => {
    try {
      switch (action) {
        case 'verify':
          await axios.put(`/api/admin/users/${userId}/verify`);
          toast.success('User verified successfully');
          break;
        case 'suspend':
          await axios.put(`/api/admin/users/${userId}/suspend`);
          toast.success('User suspended successfully');
          break;
        case 'delete':
          await axios.delete(`/api/admin/users/${userId}`);
          toast.success('User deleted successfully');
          break;
      }
      fetchDashboardData(); // Refresh data
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to perform action');
    }
  };

  const handleClassAction = async (classId: string, action: 'feature' | 'delete') => {
    try {
      switch (action) {
        case 'feature':
          await axios.put(`/api/admin/classes/${classId}/feature`);
          toast.success('Class featured successfully');
          break;
        case 'delete':
          await axios.delete(`/api/admin/classes/${classId}`);
          toast.success('Class deleted successfully');
          break;
      }
      fetchDashboardData(); // Refresh data
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to perform action');
    }
  };

  const handleProductAction = async (productId: string, action: 'feature' | 'delete') => {
    try {
      switch (action) {
        case 'feature':
          await axios.put(`/api/admin/products/${productId}/feature`);
          toast.success('Product featured successfully');
          break;
        case 'delete':
          await axios.delete(`/api/admin/products/${productId}`);
          toast.success('Product deleted successfully');
          break;
      }
      fetchDashboardData(); // Refresh data
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to perform action');
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
                <p className="text-gray-600">Welcome back, {user?.profile.displayName || user?.username}</p>
              </div>

              {/* Stats Cards */}
              {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="bg-white rounded-2xl shadow-lg p-6"
                  >
                    <div className="flex items-center">
                      <div className="p-3 bg-blue-100 rounded-lg">
                        <UsersIcon className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Total Users</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="bg-white rounded-2xl shadow-lg p-6"
                  >
                    <div className="flex items-center">
                      <div className="p-3 bg-green-100 rounded-lg">
                        <AcademicCapIcon className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Total Classes</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalClasses}</p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="bg-white rounded-2xl shadow-lg p-6"
                  >
                    <div className="flex items-center">
                      <div className="p-3 bg-purple-100 rounded-lg">
                        <ShoppingBagIcon className="w-6 h-6 text-purple-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Total Products</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="bg-white rounded-2xl shadow-lg p-6"
                  >
                    <div className="flex items-center">
                      <div className="p-3 bg-yellow-100 rounded-lg">
                        <ChartBarIcon className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Revenue</p>
                        <p className="text-2xl font-bold text-gray-900">${stats.revenue.toLocaleString()}</p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* Tabs */}
              <div className="bg-white rounded-2xl shadow-lg p-2 mb-8">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                      activeTab === 'overview'
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab('users')}
                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                      activeTab === 'users'
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Users
                  </button>
                  <button
                    onClick={() => setActiveTab('classes')}
                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                      activeTab === 'classes'
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Classes
                  </button>
                  <button
                    onClick={() => setActiveTab('products')}
                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                      activeTab === 'products'
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Products
                  </button>
                  <button
                    onClick={() => setActiveTab('settings')}
                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                      activeTab === 'settings'
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Settings
                  </button>
                </div>
              </div>

              {/* Content */}
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Recent Users */}
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">Recent Users</h2>
                      <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                        View All
                      </button>
                    </div>
                    <div className="space-y-4">
                      {users.slice(0, 5).map((user) => (
                        <div key={user._id} className="flex items-center space-x-3">
                          <img
                            src={user.profile.avatar || '/avatars/default.jpg'}
                            alt={user.username}
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">
                              {user.profile.displayName || user.username}
                            </p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            {user.emailVerified ? (
                              <CheckCircleIcon className="w-4 h-4 text-green-500" />
                            ) : (
                              <XCircleIcon className="w-4 h-4 text-red-500" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Classes */}
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">Recent Classes</h2>
                      <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                        View All
                      </button>
                    </div>
                    <div className="space-y-4">
                      {classes.slice(0, 5).map((classItem) => (
                        <div key={classItem._id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{classItem.title}</p>
                            <p className="text-sm text-gray-500">
                              {classItem.enrolledCount} students • {classItem.rating}/5 rating
                            </p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            classItem.isPremium 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {classItem.isPremium ? 'Premium' : 'Free'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'users' && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
                    <button className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
                      <PlusIcon className="w-4 h-4 mr-2" />
                      Add User
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-medium text-gray-900">User</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-900">Email</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-900">Plan</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-900">Joined</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user) => (
                          <tr key={user._id} className="border-b border-gray-100">
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                <img
                                  src={user.profile.avatar || '/avatars/default.jpg'}
                                  alt={user.username}
                                  className="w-8 h-8 rounded-full"
                                />
                                <div>
                                  <p className="font-medium text-gray-900">
                                    {user.profile.displayName || user.username}
                                  </p>
                                  <p className="text-sm text-gray-500">@{user.username}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-gray-900">{user.email}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                user.subscription.plan === 'premium' 
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {user.subscription.plan}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                {user.emailVerified ? (
                                  <CheckCircleIcon className="w-4 h-4 text-green-500" />
                                ) : (
                                  <XCircleIcon className="w-4 h-4 text-red-500" />
                                )}
                                <span className="text-sm text-gray-600">
                                  {user.emailVerified ? 'Verified' : 'Unverified'}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-600">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <button className="text-blue-600 hover:text-blue-700">
                                  <EyeIcon className="w-4 h-4" />
                                </button>
                                <button className="text-green-600 hover:text-green-700">
                                  <CheckCircleIcon className="w-4 h-4" />
                                </button>
                                <button className="text-red-600 hover:text-red-700">
                                  <TrashIcon className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'classes' && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Class Management</h2>
                    <button className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
                      <PlusIcon className="w-4 h-4 mr-2" />
                      Add Class
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {classes.map((classItem) => (
                      <div key={classItem._id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-gray-900">{classItem.title}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            classItem.isPremium 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {classItem.isPremium ? 'Premium' : 'Free'}
                          </span>
                        </div>
                        <div className="space-y-2 text-sm text-gray-600 mb-4">
                          <p>Category: {classItem.category}</p>
                          <p>Difficulty: {classItem.difficulty}</p>
                          <p>Students: {classItem.enrolledCount}</p>
                          <p>Rating: {classItem.rating}/5</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="flex-1 bg-blue-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-blue-700 transition-colors">
                            Edit
                          </button>
                          <button 
                            onClick={() => handleClassAction(classItem._id, 'feature')}
                            className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${
                              classItem.isFeatured
                                ? 'bg-gray-200 text-gray-700'
                                : 'bg-green-600 text-white hover:bg-green-700'
                            }`}
                          >
                            {classItem.isFeatured ? 'Featured' : 'Feature'}
                          </button>
                          <button 
                            onClick={() => handleClassAction(classItem._id, 'delete')}
                            className="bg-red-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-red-700 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'products' && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Product Management</h2>
                    <button className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
                      <PlusIcon className="w-4 h-4 mr-2" />
                      Add Product
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map((product) => (
                      <div key={product._id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-gray-900">{product.name}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            product.isFeatured 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {product.isFeatured ? 'Featured' : 'Regular'}
                          </span>
                        </div>
                        <div className="space-y-2 text-sm text-gray-600 mb-4">
                          <p>Category: {product.category}</p>
                          <p>Price: ${product.price}</p>
                          <p>Stock: {product.stockQuantity}</p>
                          <p>Status: {product.inStock ? 'In Stock' : 'Out of Stock'}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="flex-1 bg-blue-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-blue-700 transition-colors">
                            Edit
                          </button>
                          <button 
                            onClick={() => handleProductAction(product._id, 'feature')}
                            className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${
                              product.isFeatured
                                ? 'bg-gray-200 text-gray-700'
                                : 'bg-green-600 text-white hover:bg-green-700'
                            }`}
                          >
                            {product.isFeatured ? 'Featured' : 'Feature'}
                          </button>
                          <button 
                            onClick={() => handleProductAction(product._id, 'delete')}
                            className="bg-red-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-red-700 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">System Settings</h2>
                  <div className="space-y-6">
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-3">General Settings</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Site Name
                          </label>
                          <input
                            type="text"
                            defaultValue="Male Feminization University"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Site Description
                          </label>
                          <textarea
                            rows={3}
                            defaultValue="Your premier destination for male feminization education, community, and resources."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-3">Email Settings</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            SMTP Host
                          </label>
                          <input
                            type="text"
                            defaultValue="smtp.gmail.com"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            SMTP Port
                          </label>
                          <input
                            type="number"
                            defaultValue="587"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-3">Payment Settings</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Stripe Public Key
                          </label>
                          <input
                            type="text"
                            placeholder="pk_test_..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Stripe Secret Key
                          </label>
                          <input
                            type="password"
                            placeholder="sk_test_..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors">
                        Save Settings
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default AdminDashboardPage; 