const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['text', 'video', 'audio', 'interactive', 'quiz'],
    default: 'text'
  },
  mediaUrl: String,
  duration: {
    type: Number, // in minutes
    default: 0
  },
  order: {
    type: Number,
    required: true
  },
  isRequired: {
    type: Boolean,
    default: true
  },
  quiz: {
    questions: [{
      question: String,
      options: [String],
      correctAnswer: Number,
      explanation: String
    }],
    passingScore: {
      type: Number,
      default: 70
    }
  },
  aiGenerated: {
    type: Boolean,
    default: false
  },
  aiPrompt: String
});

const classSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  shortDescription: {
    type: String,
    maxlength: 300
  },
  category: {
    type: String,
    required: true,
    enum: [
      'beginner-basics',
      'intermediate-skills',
      'advanced-techniques',
      'fashion-style',
      'makeup-beauty',
      'voice-training',
      'behavior-mannerisms',
      'confidence-building',
      'relationship-dynamics',
      'bdsm-kink',
      'roleplay-scenarios',
      'mental-conditioning',
      'physical-training',
      'social-skills',
      'self-acceptance'
    ]
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    required: true
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lessons: [lessonSchema],
  totalLessons: {
    type: Number,
    default: 0
  },
  estimatedDuration: {
    type: Number, // in minutes
    default: 0
  },
  thumbnail: {
    type: String,
    default: ''
  },
  banner: {
    type: String,
    default: ''
  },
  tags: [{
    type: String,
    maxlength: 50
  }],
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class'
  }],
  learningObjectives: [{
    type: String,
    maxlength: 200
  }],
  materials: [{
    name: String,
    description: String,
    required: Boolean,
    cost: {
      type: Number,
      default: 0
    },
    purchaseUrl: String
  }],
  pricing: {
    isFree: {
      type: Boolean,
      default: false
    },
    price: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'USD'
    },
    stripeProductId: String,
    stripePriceId: String
  },
  enrollment: {
    totalEnrolled: {
      type: Number,
      default: 0
    },
    maxStudents: {
      type: Number,
      default: 0 // 0 means unlimited
    },
    isOpen: {
      type: Boolean,
      default: true
    }
  },
  ratings: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    total: {
      type: Number,
      default: 0
    },
    distribution: {
      1: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      5: { type: Number, default: 0 }
    }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: 1000
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  aiFeatures: {
    personalizedContent: {
      type: Boolean,
      default: false
    },
    adaptiveDifficulty: {
      type: Boolean,
      default: false
    },
    aiTutor: {
      type: Boolean,
      default: false
    },
    contentGeneration: {
      type: Boolean,
      default: false
    }
  },
  contentWarnings: [{
    type: String,
    enum: [
      'explicit-language',
      'sexual-content',
      'bdsm',
      'roleplay',
      'mental-conditioning',
      'body-modification',
      'gender-dysphoria',
      'other'
    ]
  }],
  isPublished: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  publishDate: Date,
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  viewCount: {
    type: Number,
    default: 0
  },
  completionRate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

// Indexes
classSchema.index({ title: 'text', description: 'text', tags: 'text' });
classSchema.index({ category: 1, difficulty: 1 });
classSchema.index({ 'pricing.isFree': 1 });
classSchema.index({ isPublished: 1, isFeatured: 1 });
classSchema.index({ 'ratings.average': -1 });

// Virtual for total lessons count
classSchema.virtual('totalLessonsCount').get(function() {
  return this.lessons.length;
});

// Update total lessons when lessons are modified
classSchema.pre('save', function(next) {
  this.totalLessons = this.lessons.length;
  this.estimatedDuration = this.lessons.reduce((total, lesson) => total + lesson.duration, 0);
  next();
});

// Calculate average rating
classSchema.methods.updateAverageRating = function() {
  if (this.ratings.total === 0) {
    this.ratings.average = 0;
    return;
  }
  
  const total = Object.keys(this.ratings.distribution).reduce((sum, rating) => {
    return sum + (parseInt(rating) * this.ratings.distribution[rating]);
  }, 0);
  
  this.ratings.average = total / this.ratings.total;
};

// Add review and update ratings
classSchema.methods.addReview = function(userId, rating, comment) {
  // Remove existing review by this user
  this.reviews = this.reviews.filter(review => review.user.toString() !== userId.toString());
  
  // Add new review
  this.reviews.push({ user: userId, rating, comment });
  
  // Update rating distribution
  this.ratings.distribution[rating]++;
  this.ratings.total++;
  
  // Update average
  this.updateAverageRating();
  
  return this.save();
};

module.exports = mongoose.model('Class', classSchema); 