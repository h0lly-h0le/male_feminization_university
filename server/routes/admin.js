const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Class = require('../models/Class');
const Product = require('../models/Product');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard stats
// @access  Private (Admin)
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const stats = {
      users: {
        total: await User.countDocuments(),
        active: await User.countDocuments({ isActive: true }),
        newThisMonth: await User.countDocuments({
          createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
        })
      },
      classes: {
        total: await Class.countDocuments(),
        published: await Class.countDocuments({ isPublished: true }),
        featured: await Class.countDocuments({ isFeatured: true })
      },
      products: {
        total: await Product.countDocuments(),
        active: await Product.countDocuments({ isActive: true }),
        outOfStock: await Product.countDocuments({ 'inventory.quantity': 0 })
      },
      revenue: {
        thisMonth: 0, // TODO: Calculate from orders
        total: 0 // TODO: Calculate from orders
      }
    };

    res.json({ stats });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users with pagination
// @access  Private (Admin)
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'profile.displayName': { $regex: search, $options: 'i' } }
      ];
    }
    if (status) {
      query.isActive = status === 'active';
    }

    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/users/:id
// @desc    Update user (admin)
// @access  Private (Admin)
router.put('/users/:id', [
  adminAuth,
  body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
  body('isAdmin').optional().isBoolean().withMessage('isAdmin must be boolean'),
  body('subscription.plan').optional().isIn(['free', 'basic', 'premium', 'vip']).withMessage('Invalid subscription plan')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.params.id;
    const updateData = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update allowed fields
    if (updateData.isActive !== undefined) user.isActive = updateData.isActive;
    if (updateData.isAdmin !== undefined) user.isAdmin = updateData.isAdmin;
    if (updateData.subscription?.plan) user.subscription.plan = updateData.subscription.plan;

    await user.save();

    res.json({ 
      message: 'User updated successfully',
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user (admin)
// @access  Private (Admin)
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Soft delete - mark as inactive
    user.isActive = false;
    await user.save();

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/classes
// @desc    Get all classes for admin
// @access  Private (Admin)
router.get('/classes', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, category } = req.query;

    const query = {};
    if (status) {
      query.isPublished = status === 'published';
    }
    if (category) {
      query.category = category;
    }

    const skip = (page - 1) * limit;

    const classes = await Class.find(query)
      .populate('instructor', 'username profile.displayName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Class.countDocuments(query);

    res.json({
      classes,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/classes
// @desc    Create new class (admin)
// @access  Private (Admin)
router.post('/classes', [
  adminAuth,
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('difficulty').isIn(['beginner', 'intermediate', 'advanced', 'expert']).withMessage('Invalid difficulty'),
  body('instructor').notEmpty().withMessage('Instructor is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const classData = req.body;
    classData.instructor = req.user._id; // Set admin as instructor

    const newClass = new Class(classData);
    await newClass.save();

    res.status(201).json({
      message: 'Class created successfully',
      class: newClass
    });
  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/classes/:id
// @desc    Update class (admin)
// @access  Private (Admin)
router.put('/classes/:id', [
  adminAuth,
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty'),
  body('isPublished').optional().isBoolean().withMessage('isPublished must be boolean'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const classId = req.params.id;
    const updateData = req.body;

    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Update allowed fields
    Object.assign(classDoc, updateData);
    await classDoc.save();

    res.json({
      message: 'Class updated successfully',
      class: classDoc
    });
  } catch (error) {
    console.error('Update class error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/classes/:id
// @desc    Delete class (admin)
// @access  Private (Admin)
router.delete('/classes/:id', adminAuth, async (req, res) => {
  try {
    const classId = req.params.id;

    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      return res.status(404).json({ message: 'Class not found' });
    }

    await Class.findByIdAndDelete(classId);

    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    console.error('Delete class error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/products
// @desc    Get all products for admin
// @access  Private (Admin)
router.get('/products', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, category } = req.query;

    const query = {};
    if (status) {
      query.isActive = status === 'active';
    }
    if (category) {
      query.category = category;
    }

    const skip = (page - 1) * limit;

    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Product.countDocuments(query);

    res.json({
      products,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/products
// @desc    Create new product (admin)
// @access  Private (Admin)
router.post('/products', [
  adminAuth,
  body('name').notEmpty().withMessage('Name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('pricing.price').isFloat({ min: 0 }).withMessage('Price must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const productData = req.body;
    const newProduct = new Product(productData);
    await newProduct.save();

    res.status(201).json({
      message: 'Product created successfully',
      product: newProduct
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/products/:id
// @desc    Update product (admin)
// @access  Private (Admin)
router.put('/products/:id', [
  adminAuth,
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty'),
  body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const productId = req.params.id;
    const updateData = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Update allowed fields
    Object.assign(product, updateData);
    await product.save();

    res.json({
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/products/:id
// @desc    Delete product (admin)
// @access  Private (Admin)
router.delete('/products/:id', adminAuth, async (req, res) => {
  try {
    const productId = req.params.id;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await Product.findByIdAndDelete(productId);

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/reports
// @desc    Get content reports
// @access  Private (Admin)
router.get('/reports', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;

    // TODO: Implement Report model
    // For now, return empty reports
    const reports = [];
    const total = 0;

    res.json({
      reports,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/reports/:id
// @desc    Handle content report
// @access  Private (Admin)
router.put('/reports/:id', [
  adminAuth,
  body('action').isIn(['dismiss', 'warn', 'suspend', 'ban']).withMessage('Invalid action'),
  body('reason').optional().notEmpty().withMessage('Reason is required for actions other than dismiss')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const reportId = req.params.id;
    const { action, reason } = req.body;

    // TODO: Implement report handling
    res.json({ message: 'Report handled successfully' });
  } catch (error) {
    console.error('Handle report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get analytics data
// @access  Private (Admin)
router.get('/analytics', adminAuth, async (req, res) => {
  try {
    const { period = '30d' } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate;
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const analytics = {
      userGrowth: {
        total: await User.countDocuments(),
        newUsers: await User.countDocuments({ createdAt: { $gte: startDate } }),
        activeUsers: await User.countDocuments({ lastLogin: { $gte: startDate } })
      },
      classEngagement: {
        totalClasses: await Class.countDocuments(),
        totalEnrollments: 0, // TODO: Calculate from user progress
        averageRating: 0 // TODO: Calculate from class ratings
      },
      productSales: {
        totalProducts: await Product.countDocuments(),
        totalSales: 0, // TODO: Calculate from orders
        revenue: 0 // TODO: Calculate from orders
      },
      topCategories: [
        { name: 'Beginner Basics', count: 45 },
        { name: 'Fashion & Style', count: 38 },
        { name: 'Makeup & Beauty', count: 32 },
        { name: 'Voice Training', count: 28 },
        { name: 'BDSM & Kink', count: 25 }
      ]
    };

    res.json({ analytics });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 