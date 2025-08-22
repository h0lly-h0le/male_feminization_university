const express = require('express');
const { body, validationResult } = require('express-validator');
const Class = require('../models/Class');
const User = require('../models/User');
const { auth, optionalAuth, adminAuth } = require('../middleware/auth');
const { generateAIContent, generatePersonalizedLesson } = require('../utils/ai');

const router = express.Router();

// @route   GET /api/classes
// @desc    Get all published classes with filtering and pagination
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      difficulty,
      search,
      sort = 'newest',
      free = false,
      featured = false
    } = req.query;

    const query = { isPublished: true };

    // Apply filters
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (free === 'true') query['pricing.isFree'] = true;
    if (featured === 'true') query.isFeatured = true;

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    // Sorting
    let sortOption = {};
    switch (sort) {
      case 'popular':
        sortOption = { 'enrollment.totalEnrolled': -1 };
        break;
      case 'rating':
        sortOption = { 'ratings.average': -1 };
        break;
      case 'price':
        sortOption = { 'pricing.price': 1 };
        break;
      case 'newest':
      default:
        sortOption = { createdAt: -1 };
    }

    const skip = (page - 1) * limit;

    const classes = await Class.find(query)
      .populate('instructor', 'username profile.displayName profile.avatar')
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-lessons.content');

    const total = await Class.countDocuments(query);

    // Check enrollment status for authenticated users
    if (req.user) {
      const user = await User.findById(req.user._id);
      classes.forEach(cls => {
        cls.isEnrolled = user.progress.classesCompleted.some(
          completed => completed.classId.toString() === cls._id.toString()
        );
      });
    }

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

// @route   GET /api/classes/:id
// @desc    Get specific class with lessons
// @access  Public (with enrollment check)
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const classId = req.params.id;
    const classDoc = await Class.findById(classId)
      .populate('instructor', 'username profile.displayName profile.avatar profile.bio')
      .populate('prerequisites', 'title description thumbnail');

    if (!classDoc) {
      return res.status(404).json({ message: 'Class not found' });
    }

    if (!classDoc.isPublished) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if user is enrolled or if class is free
    let isEnrolled = false;
    let canAccess = classDoc.pricing.isFree;

    if (req.user) {
      const user = await User.findById(req.user._id);
      isEnrolled = user.progress.classesCompleted.some(
        completed => completed.classId.toString() === classId
      );
      canAccess = canAccess || isEnrolled;
    }

    // Increment view count
    classDoc.viewCount += 1;
    await classDoc.save();

    // Filter lessons based on access
    const responseData = {
      ...classDoc.toObject(),
      isEnrolled,
      canAccess
    };

    if (!canAccess) {
      // Hide lesson content for non-enrolled users
      responseData.lessons = responseData.lessons.map(lesson => ({
        ...lesson,
        content: lesson.type === 'quiz' ? lesson.content : 'Enroll to access this lesson'
      }));
    }

    res.json(responseData);
  } catch (error) {
    console.error('Get class error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/classes/:id/enroll
// @desc    Enroll in a class
// @access  Private
router.post('/:id/enroll', auth, async (req, res) => {
  try {
    const classId = req.params.id;
    const userId = req.user._id;

    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      return res.status(404).json({ message: 'Class not found' });
    }

    if (!classDoc.isPublished) {
      return res.status(400).json({ message: 'Class is not available for enrollment' });
    }

    if (!classDoc.enrollment.isOpen) {
      return res.status(400).json({ message: 'Enrollment is closed for this class' });
    }

    // Check if already enrolled
    const user = await User.findById(userId);
    const isEnrolled = user.progress.classesCompleted.some(
      completed => completed.classId.toString() === classId
    );

    if (isEnrolled) {
      return res.status(400).json({ message: 'Already enrolled in this class' });
    }

    // Handle payment for paid classes
    if (!classDoc.pricing.isFree) {
      // TODO: Implement Stripe payment processing
      // For now, just check if user has sufficient subscription
      const user = await User.findById(userId);
      if (user.subscription.plan === 'free') {
        return res.status(402).json({ 
          message: 'Payment required',
          price: classDoc.pricing.price,
          currency: classDoc.pricing.currency
        });
      }
    }

    // Add to completed classes (enrollment)
    user.progress.classesCompleted.push({
      classId: classId,
      completedAt: new Date()
    });

    await user.save();

    // Update class enrollment count
    classDoc.enrollment.totalEnrolled += 1;
    await classDoc.save();

    res.json({ 
      message: 'Successfully enrolled in class',
      classId: classId
    });
  } catch (error) {
    console.error('Enroll error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/classes/:id/complete
// @desc    Mark class as completed
// @access  Private
router.post('/:id/complete', auth, async (req, res) => {
  try {
    const classId = req.params.id;
    const userId = req.user._id;
    const { score } = req.body;

    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const user = await User.findById(userId);
    const enrollment = user.progress.classesCompleted.find(
      completed => completed.classId.toString() === classId
    );

    if (!enrollment) {
      return res.status(400).json({ message: 'Not enrolled in this class' });
    }

    // Update completion with score
    enrollment.score = score || 100;
    enrollment.completedAt = new Date();

    // Update user progress
    user.progress.totalClassesCompleted += 1;
    user.progress.totalTimeSpent += classDoc.estimatedDuration;

    // Check for achievements
    if (user.progress.totalClassesCompleted === 1) {
      user.progress.achievements.push('first_class');
    }

    if (score === 100) {
      user.progress.achievements.push('perfect_score');
    }

    await user.save();

    res.json({ 
      message: 'Class completed successfully',
      score: enrollment.score,
      achievements: user.progress.achievements
    });
  } catch (error) {
    console.error('Complete class error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/classes/:id/review
// @desc    Add review to class
// @access  Private
router.post('/:id/review', [
  auth,
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isLength({ max: 1000 }).withMessage('Comment too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const classId = req.params.id;
    const { rating, comment } = req.body;
    const userId = req.user._id;

    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if user has completed the class
    const user = await User.findById(userId);
    const hasCompleted = user.progress.classesCompleted.some(
      completed => completed.classId.toString() === classId
    );

    if (!hasCompleted) {
      return res.status(400).json({ message: 'Must complete class before reviewing' });
    }

    await classDoc.addReview(userId, rating, comment);

    res.json({ 
      message: 'Review added successfully',
      rating: classDoc.ratings.average,
      totalReviews: classDoc.ratings.total
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/classes/generate-ai
// @desc    Generate AI-powered class content
// @access  Private (Admin)
router.post('/generate-ai', [
  adminAuth,
  body('topic').notEmpty().withMessage('Topic is required'),
  body('difficulty').isIn(['beginner', 'intermediate', 'advanced', 'expert']).withMessage('Invalid difficulty'),
  body('category').notEmpty().withMessage('Category is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { topic, difficulty, category, lessonCount = 5 } = req.body;

    // Generate AI content
    const aiContent = await generateAIContent({
      topic,
      difficulty,
      category,
      lessonCount
    });

    res.json({
      message: 'AI content generated successfully',
      content: aiContent
    });
  } catch (error) {
    console.error('AI generation error:', error);
    res.status(500).json({ message: 'Failed to generate AI content' });
  }
});

// @route   POST /api/classes/:id/personalize
// @desc    Generate personalized lesson content
// @access  Private
router.post('/:id/personalize', auth, async (req, res) => {
  try {
    const classId = req.params.id;
    const userId = req.user._id;
    const { lessonIndex, userResponse } = req.body;

    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const user = await User.findById(userId);
    const isEnrolled = user.progress.classesCompleted.some(
      completed => completed.classId.toString() === classId
    );

    if (!isEnrolled && !classDoc.pricing.isFree) {
      return res.status(403).json({ message: 'Must be enrolled to access personalized content' });
    }

    if (lessonIndex >= classDoc.lessons.length) {
      return res.status(400).json({ message: 'Invalid lesson index' });
    }

    const lesson = classDoc.lessons[lessonIndex];
    
    if (!lesson.aiFeatures?.personalizedContent) {
      return res.status(400).json({ message: 'This lesson does not support personalization' });
    }

    // Generate personalized content
    const personalizedContent = await generatePersonalizedLesson({
      originalContent: lesson.content,
      userProfile: user.profile,
      userProgress: user.progress,
      userResponse,
      difficulty: classDoc.difficulty
    });

    res.json({
      message: 'Personalized content generated',
      content: personalizedContent
    });
  } catch (error) {
    console.error('Personalization error:', error);
    res.status(500).json({ message: 'Failed to generate personalized content' });
  }
});

// @route   GET /api/classes/categories
// @desc    Get all available categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = [
      { id: 'beginner-basics', name: 'Beginner Basics', description: 'Essential foundations for feminization' },
      { id: 'intermediate-skills', name: 'Intermediate Skills', description: 'Advanced techniques and practices' },
      { id: 'advanced-techniques', name: 'Advanced Techniques', description: 'Expert-level feminization methods' },
      { id: 'fashion-style', name: 'Fashion & Style', description: 'Clothing, accessories, and personal style' },
      { id: 'makeup-beauty', name: 'Makeup & Beauty', description: 'Cosmetics, skincare, and beauty routines' },
      { id: 'voice-training', name: 'Voice Training', description: 'Voice feminization and speech patterns' },
      { id: 'behavior-mannerisms', name: 'Behavior & Mannerisms', description: 'Feminine gestures and social behavior' },
      { id: 'confidence-building', name: 'Confidence Building', description: 'Self-esteem and mental transformation' },
      { id: 'relationship-dynamics', name: 'Relationship Dynamics', description: 'Navigating relationships and dating' },
      { id: 'bdsm-kink', name: 'BDSM & Kink', description: 'Power dynamics and fetish exploration' },
      { id: 'roleplay-scenarios', name: 'Roleplay Scenarios', description: 'Fantasy and scenario-based learning' },
      { id: 'mental-conditioning', name: 'Mental Conditioning', description: 'Psychological transformation techniques' },
      { id: 'physical-training', name: 'Physical Training', description: 'Body modification and fitness' },
      { id: 'social-skills', name: 'Social Skills', description: 'Communication and social interaction' },
      { id: 'self-acceptance', name: 'Self-Acceptance', description: 'Embracing your feminine identity' }
    ];

    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 