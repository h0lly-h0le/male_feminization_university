const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth, optionalAuth } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// @route   GET /api/profiles/:id
// @desc    Get user profile
// @access  Public (with privacy check)
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId)
      .populate('progress.classesCompleted.classId', 'title category difficulty')
      .populate('social.followers', 'username profile.displayName profile.avatar')
      .populate('social.following', 'username profile.displayName profile.avatar');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.isActive) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check privacy settings
    const isOwnProfile = req.user && req.user._id.toString() === userId;
    const isFollowing = req.user && user.social.followers.some(
      follower => follower._id.toString() === req.user._id.toString()
    );

    if (!user.profile.isPublic && !isOwnProfile && !isFollowing) {
      return res.status(403).json({ message: 'Profile is private' });
    }

    const profileData = user.getPublicProfile();

    // Add additional data for own profile or public profiles
    if (isOwnProfile || user.profile.isPublic) {
      profileData.stats = {
        totalClassesCompleted: user.progress.totalClassesCompleted,
        totalTimeSpent: user.progress.totalTimeSpent,
        achievements: user.progress.achievements,
        followersCount: user.social.followers.length,
        followingCount: user.social.following.length
      };
    }

    res.json({ profile: profileData });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/profiles/:id
// @desc    Update user profile
// @access  Private (own profile only)
router.put('/:id', [
  auth,
  body('profile.displayName').optional().isLength({ max: 50 }).withMessage('Display name too long'),
  body('profile.bio').optional().isLength({ max: 500 }).withMessage('Bio too long'),
  body('profile.age').optional().isInt({ min: 18, max: 100 }).withMessage('Invalid age'),
  body('profile.location').optional().isLength({ max: 100 }).withMessage('Location too long'),
  body('profile.pronouns').optional().isIn(['he/him', 'she/her', 'they/them', 'he/they', 'she/they', 'other']).withMessage('Invalid pronouns'),
  body('profile.experienceLevel').optional().isIn(['beginner', 'intermediate', 'advanced', 'expert']).withMessage('Invalid experience level'),
  body('profile.interests').optional().isArray().withMessage('Interests must be an array'),
  body('profile.goals').optional().isArray().withMessage('Goals must be an array'),
  body('profile.isPublic').optional().isBoolean().withMessage('isPublic must be boolean'),
  body('preferences.emailNotifications').optional().isBoolean().withMessage('emailNotifications must be boolean'),
  body('preferences.pushNotifications').optional().isBoolean().withMessage('pushNotifications must be boolean'),
  body('preferences.adultContent').optional().isBoolean().withMessage('adultContent must be boolean'),
  body('preferences.explicitContent').optional().isBoolean().withMessage('explicitContent must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.params.id;
    
    // Check if user is updating their own profile
    if (req.user._id.toString() !== userId) {
      return res.status(403).json({ message: 'Can only update your own profile' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update profile fields
    const updateData = req.body;
    
    if (updateData.profile) {
      Object.assign(user.profile, updateData.profile);
    }
    
    if (updateData.preferences) {
      Object.assign(user.preferences, updateData.preferences);
    }

    await user.save();

    res.json({ 
      message: 'Profile updated successfully',
      profile: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/profiles/:id/avatar
// @desc    Upload profile avatar
// @access  Private (own profile only)
router.post('/:id/avatar', auth, upload.single('avatar'), async (req, res) => {
  try {
    const userId = req.params.id;
    
    if (req.user._id.toString() !== userId) {
      return res.status(403).json({ message: 'Can only update your own profile' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update avatar URL
    user.profile.avatar = `/uploads/avatars/${req.file.filename}`;
    await user.save();

    res.json({ 
      message: 'Avatar uploaded successfully',
      avatar: user.profile.avatar
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/profiles/:id/follow
// @desc    Follow a user
// @access  Private
router.post('/:id/follow', auth, async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    if (targetUserId === currentUserId.toString()) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser || !targetUser.isActive) {
      return res.status(404).json({ message: 'User not found' });
    }

    const currentUser = await User.findById(currentUserId);

    // Check if already following
    const isFollowing = currentUser.social.following.some(
      id => id.toString() === targetUserId
    );

    if (isFollowing) {
      return res.status(400).json({ message: 'Already following this user' });
    }

    // Add to following/followers
    currentUser.social.following.push(targetUserId);
    targetUser.social.followers.push(currentUserId);

    await Promise.all([currentUser.save(), targetUser.save()]);

    res.json({ 
      message: 'Successfully followed user',
      following: true
    });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/profiles/:id/follow
// @desc    Unfollow a user
// @access  Private
router.delete('/:id/follow', auth, async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const currentUser = await User.findById(currentUserId);

    // Remove from following/followers
    currentUser.social.following = currentUser.social.following.filter(
      id => id.toString() !== targetUserId
    );
    targetUser.social.followers = targetUser.social.followers.filter(
      id => id.toString() !== currentUserId.toString()
    );

    await Promise.all([currentUser.save(), targetUser.save()]);

    res.json({ 
      message: 'Successfully unfollowed user',
      following: false
    });
  } catch (error) {
    console.error('Unfollow user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/profiles/:id/followers
// @desc    Get user's followers
// @access  Public
router.get('/:id/followers', optionalAuth, async (req, res) => {
  try {
    const userId = req.params.id;
    const { page = 1, limit = 20 } = req.query;

    const user = await User.findById(userId)
      .populate({
        path: 'social.followers',
        select: 'username profile.displayName profile.avatar profile.bio',
        options: {
          skip: (page - 1) * limit,
          limit: parseInt(limit)
        }
      });

    if (!user || !user.isActive) {
      return res.status(404).json({ message: 'User not found' });
    }

    const total = user.social.followers.length;

    res.json({
      followers: user.social.followers,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/profiles/:id/following
// @desc    Get users that this user is following
// @access  Public
router.get('/:id/following', optionalAuth, async (req, res) => {
  try {
    const userId = req.params.id;
    const { page = 1, limit = 20 } = req.query;

    const user = await User.findById(userId)
      .populate({
        path: 'social.following',
        select: 'username profile.displayName profile.avatar profile.bio',
        options: {
          skip: (page - 1) * limit,
          limit: parseInt(limit)
        }
      });

    if (!user || !user.isActive) {
      return res.status(404).json({ message: 'User not found' });
    }

    const total = user.social.following.length;

    res.json({
      following: user.social.following,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/profiles/:id/progress
// @desc    Get user's learning progress
// @access  Private (own progress only)
router.get('/:id/progress', auth, async (req, res) => {
  try {
    const userId = req.params.id;
    
    if (req.user._id.toString() !== userId) {
      return res.status(403).json({ message: 'Can only view your own progress' });
    }

    const user = await User.findById(userId)
      .populate('progress.classesCompleted.classId', 'title category difficulty thumbnail');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const progress = {
      totalClassesCompleted: user.progress.totalClassesCompleted,
      totalTimeSpent: user.progress.totalTimeSpent,
      achievements: user.progress.achievements,
      classesCompleted: user.progress.classesCompleted,
      averageScore: user.progress.classesCompleted.length > 0 
        ? user.progress.classesCompleted.reduce((sum, c) => sum + (c.score || 0), 0) / user.progress.classesCompleted.length
        : 0
    };

    res.json({ progress });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/profiles/search
// @desc    Search users
// @access  Public
router.get('/search', optionalAuth, async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters' });
    }

    const query = {
      isActive: true,
      'profile.isPublic': true,
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { 'profile.displayName': { $regex: q, $options: 'i' } },
        { 'profile.bio': { $regex: q, $options: 'i' } }
      ]
    };

    const users = await User.find(query)
      .select('username profile.displayName profile.avatar profile.bio profile.experienceLevel')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ 'profile.displayName': 1 });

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
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 