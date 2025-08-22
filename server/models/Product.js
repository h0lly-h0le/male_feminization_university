const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  shortDescription: {
    type: String,
    maxlength: 300
  },
  category: {
    type: String,
    required: true,
    enum: [
      'clothing',
      'lingerie',
      'shoes',
      'accessories',
      'makeup',
      'skincare',
      'toys',
      'books',
      'courses',
      'consultations',
      'memberships',
      'digital-content',
      'other'
    ]
  },
  subcategory: {
    type: String,
    enum: [
      // Clothing
      'dresses',
      'skirts',
      'tops',
      'pants',
      'outerwear',
      'sleepwear',
      'swimwear',
      'costumes',
      
      // Lingerie
      'bras',
      'panties',
      'garters',
      'stockings',
      'corsets',
      'bodysuits',
      
      // Shoes
      'heels',
      'flats',
      'boots',
      'sandals',
      'platforms',
      
      // Accessories
      'jewelry',
      'bags',
      'wigs',
      'wigs',
      'purses',
      'belts',
      'scarves',
      
      // Makeup
      'foundation',
      'concealer',
      'powder',
      'blush',
      'bronzer',
      'eyeshadow',
      'eyeliner',
      'mascara',
      'lipstick',
      'lip-gloss',
      'makeup-tools',
      
      // Skincare
      'cleansers',
      'moisturizers',
      'serums',
      'masks',
      'sunscreen',
      
      // Toys
      'vibrators',
      'plugs',
      'cages',
      'restraints',
      'paddles',
      'other-toys',
      
      // Digital
      'ebooks',
      'videos',
      'audio',
      'software',
      'subscriptions'
    ]
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  pricing: {
    price: {
      type: Number,
      required: true,
      min: 0
    },
    comparePrice: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD'
    },
    stripeProductId: String,
    stripePriceId: String
  },
  inventory: {
    sku: {
      type: String,
      unique: true,
      sparse: true
    },
    quantity: {
      type: Number,
      default: 0,
      min: 0
    },
    lowStockThreshold: {
      type: Number,
      default: 5
    },
    trackInventory: {
      type: Boolean,
      default: true
    },
    allowBackorders: {
      type: Boolean,
      default: false
    }
  },
  specifications: {
    brand: String,
    material: String,
    size: [String],
    color: [String],
    weight: Number,
    dimensions: {
      length: Number,
      width: Number,
      height: Number
    },
    care: String
  },
  tags: [{
    type: String,
    maxlength: 50
  }],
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
    title: {
      type: String,
      maxlength: 200
    },
    comment: {
      type: String,
      maxlength: 1000
    },
    images: [String],
    verified: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  shipping: {
    weight: Number,
    dimensions: {
      length: Number,
      width: Number,
      height: Number
    },
    freeShipping: {
      type: Boolean,
      default: false
    },
    shippingCost: {
      type: Number,
      default: 0
    },
    estimatedDelivery: {
      min: Number, // days
      max: Number  // days
    }
  },
  contentWarnings: [{
    type: String,
    enum: [
      'explicit-content',
      'adult-only',
      'bdsm',
      'latex',
      'leather',
      'silicone',
      'other'
    ]
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isDigital: {
    type: Boolean,
    default: false
  },
  digitalContent: {
    downloadUrl: String,
    accessDuration: Number, // days, 0 = lifetime
    maxDownloads: Number
  },
  relatedProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  viewCount: {
    type: Number,
    default: 0
  },
  salesCount: {
    type: Number,
    default: 0
  },
  seo: {
    metaTitle: String,
    metaDescription: String,
    slug: {
      type: String,
      unique: true,
      sparse: true
    }
  }
}, {
  timestamps: true
});

// Indexes
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, subcategory: 1 });
productSchema.index({ 'pricing.price': 1 });
productSchema.index({ isActive: 1, isFeatured: 1 });
productSchema.index({ 'ratings.average': -1 });
productSchema.index({ salesCount: -1 });

// Virtual for discount percentage
productSchema.virtual('discountPercentage').get(function() {
  if (!this.pricing.comparePrice || this.pricing.comparePrice <= this.pricing.price) {
    return 0;
  }
  return Math.round(((this.pricing.comparePrice - this.pricing.price) / this.pricing.comparePrice) * 100);
});

// Virtual for in stock status
productSchema.virtual('inStock').get(function() {
  if (!this.inventory.trackInventory) return true;
  return this.inventory.quantity > 0 || this.inventory.allowBackorders;
});

// Update average rating
productSchema.methods.updateAverageRating = function() {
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
productSchema.methods.addReview = function(userId, rating, title, comment, images = []) {
  // Remove existing review by this user
  this.reviews = this.reviews.filter(review => review.user.toString() !== userId.toString());
  
  // Add new review
  this.reviews.push({ 
    user: userId, 
    rating, 
    title, 
    comment, 
    images,
    verified: true // Assuming verified purchase
  });
  
  // Update rating distribution
  this.ratings.distribution[rating]++;
  this.ratings.total++;
  
  // Update average
  this.updateAverageRating();
  
  return this.save();
};

// Generate slug from name
productSchema.methods.generateSlug = function() {
  return this.name
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim('-');
};

module.exports = mongoose.model('Product', productSchema); 