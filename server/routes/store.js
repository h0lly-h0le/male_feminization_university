const express = require('express');
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const User = require('../models/User');
const { auth, optionalAuth, adminAuth } = require('../middleware/auth');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const router = express.Router();

// @route   GET /api/store/products
// @desc    Get all active products with filtering and pagination
// @access  Public
router.get('/products', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      subcategory,
      search,
      sort = 'newest',
      minPrice,
      maxPrice,
      inStock = false,
      featured = false
    } = req.query;

    const query = { isActive: true };

    // Apply filters
    if (category) query.category = category;
    if (subcategory) query.subcategory = subcategory;
    if (minPrice || maxPrice) {
      query['pricing.price'] = {};
      if (minPrice) query['pricing.price'].$gte = parseFloat(minPrice);
      if (maxPrice) query['pricing.price'].$lte = parseFloat(maxPrice);
    }
    if (inStock === 'true') query['inventory.quantity'] = { $gt: 0 };
    if (featured === 'true') query.isFeatured = true;

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    // Sorting
    let sortOption = {};
    switch (sort) {
      case 'price-low':
        sortOption = { 'pricing.price': 1 };
        break;
      case 'price-high':
        sortOption = { 'pricing.price': -1 };
        break;
      case 'popular':
        sortOption = { salesCount: -1 };
        break;
      case 'rating':
        sortOption = { 'ratings.average': -1 };
        break;
      case 'newest':
      default:
        sortOption = { createdAt: -1 };
    }

    const skip = (page - 1) * limit;

    const products = await Product.find(query)
      .sort(sortOption)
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

// @route   GET /api/store/products/:id
// @desc    Get specific product
// @access  Public
router.get('/products/:id', optionalAuth, async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId)
      .populate('reviews.user', 'username profile.displayName profile.avatar')
      .populate('relatedProducts', 'name pricing.price images thumbnail');

    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Increment view count
    product.viewCount += 1;
    await product.save();

    res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/store/products/:id/review
// @desc    Add review to product
// @access  Private
router.post('/products/:id/review', [
  auth,
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('title').optional().isLength({ max: 200 }).withMessage('Title too long'),
  body('comment').optional().isLength({ max: 1000 }).withMessage('Comment too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const productId = req.params.id;
    const { rating, title, comment } = req.body;
    const userId = req.user._id;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // TODO: Check if user has purchased the product
    // For now, allow all authenticated users to review

    await product.addReview(userId, rating, title, comment);

    res.json({ 
      message: 'Review added successfully',
      rating: product.ratings.average,
      totalReviews: product.ratings.total
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/store/cart
// @desc    Get user's shopping cart
// @access  Private
router.get('/cart', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // For now, we'll use a simple cart structure
    // In a real app, you might want a separate Cart model
    const cart = user.cart || { items: [], total: 0 };
    
    // Populate product details
    const populatedCart = await Promise.all(
      cart.items.map(async (item) => {
        const product = await Product.findById(item.productId);
        return {
          ...item.toObject(),
          product: product ? {
            _id: product._id,
            name: product.name,
            images: product.images,
            pricing: product.pricing,
            inStock: product.inStock
          } : null
        };
      })
    );

    const total = populatedCart.reduce((sum, item) => {
      return sum + (item.product ? item.product.pricing.price * item.quantity : 0);
    }, 0);

    res.json({
      items: populatedCart,
      total: total
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/store/cart/add
// @desc    Add item to cart
// @access  Private
router.post('/cart/add', [
  auth,
  body('productId').notEmpty().withMessage('Product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { productId, quantity } = req.body;
    const userId = req.user._id;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (!product.inStock) {
      return res.status(400).json({ message: 'Product is out of stock' });
    }

    const user = await User.findById(userId);
    
    // Initialize cart if it doesn't exist
    if (!user.cart) {
      user.cart = { items: [], total: 0 };
    }

    // Check if item already in cart
    const existingItem = user.cart.items.find(
      item => item.productId.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      user.cart.items.push({
        productId: productId,
        quantity: quantity,
        price: product.pricing.price
      });
    }

    await user.save();

    res.json({ 
      message: 'Item added to cart',
      cartItemCount: user.cart.items.length
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/store/cart/update
// @desc    Update cart item quantity
// @access  Private
router.put('/cart/update', [
  auth,
  body('productId').notEmpty().withMessage('Product ID is required'),
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be 0 or greater')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { productId, quantity } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    
    if (!user.cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    if (quantity === 0) {
      // Remove item
      user.cart.items = user.cart.items.filter(
        item => item.productId.toString() !== productId
      );
    } else {
      // Update quantity
      const item = user.cart.items.find(
        item => item.productId.toString() === productId
      );
      
      if (!item) {
        return res.status(404).json({ message: 'Item not found in cart' });
      }
      
      item.quantity = quantity;
    }

    await user.save();

    res.json({ 
      message: 'Cart updated successfully',
      cartItemCount: user.cart.items.length
    });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/store/cart/clear
// @desc    Clear shopping cart
// @access  Private
router.delete('/cart/clear', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (user.cart) {
      user.cart.items = [];
      user.cart.total = 0;
      await user.save();
    }

    res.json({ message: 'Cart cleared successfully' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/store/checkout
// @desc    Create checkout session
// @access  Private
router.post('/checkout', auth, async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;
    const userId = req.user._id;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items in cart' });
    }

    // Validate items and calculate total
    let total = 0;
    const lineItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return res.status(400).json({ message: `Product ${item.productId} not found` });
      }

      if (!product.inStock) {
        return res.status(400).json({ message: `Product ${product.name} is out of stock` });
      }

      const itemTotal = product.pricing.price * item.quantity;
      total += itemTotal;

      lineItems.push({
        price_data: {
          currency: product.pricing.currency.toLowerCase(),
          product_data: {
            name: product.name,
            images: product.images.map(img => img.url),
            description: product.shortDescription
          },
          unit_amount: Math.round(product.pricing.price * 100) // Stripe expects cents
        },
        quantity: item.quantity
      });
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/checkout/cancel`,
      customer_email: req.user.email,
      metadata: {
        userId: userId.toString(),
        items: JSON.stringify(items.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })))
      }
    });

    res.json({
      sessionId: session.id,
      url: session.url
    });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ message: 'Failed to create checkout session' });
  }
});

// @route   POST /api/store/webhook
// @desc    Stripe webhook handler
// @access  Public
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSuccess(event.data.object);
        break;
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        await handlePaymentFailure(event.data.object);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

// Handle successful checkout
const handleCheckoutSuccess = async (session) => {
  try {
    const { userId, items } = session.metadata;
    const user = await User.findById(userId);
    
    if (!user) {
      console.error('User not found for checkout success:', userId);
      return;
    }

    // Create order
    const order = {
      orderId: session.id,
      items: JSON.parse(items),
      total: session.amount_total / 100, // Convert from cents
      status: 'paid',
      paymentIntentId: session.payment_intent,
      createdAt: new Date()
    };

    // Add order to user
    if (!user.orders) user.orders = [];
    user.orders.push(order);

    // Clear cart
    if (user.cart) {
      user.cart.items = [];
      user.cart.total = 0;
    }

    await user.save();

    // Update product inventory
    for (const item of order.items) {
      const product = await Product.findById(item.productId);
      if (product && product.inventory.trackInventory) {
        product.inventory.quantity -= item.quantity;
        product.salesCount += item.quantity;
        await product.save();
      }
    }

    console.log('Order processed successfully:', session.id);
  } catch (error) {
    console.error('Checkout success handler error:', error);
  }
};

// Handle payment success
const handlePaymentSuccess = async (paymentIntent) => {
  console.log('Payment succeeded:', paymentIntent.id);
};

// Handle payment failure
const handlePaymentFailure = async (paymentIntent) => {
  console.log('Payment failed:', paymentIntent.id);
};

// @route   GET /api/store/orders
// @desc    Get user's orders
// @access  Private
router.get('/orders', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.orders) {
      return res.json({ orders: [] });
    }

    // Populate product details for each order
    const populatedOrders = await Promise.all(
      user.orders.map(async (order) => {
        const populatedItems = await Promise.all(
          order.items.map(async (item) => {
            const product = await Product.findById(item.productId);
            return {
              ...item,
              product: product ? {
                _id: product._id,
                name: product.name,
                images: product.images
              } : null
            };
          })
        );

        return {
          ...order.toObject(),
          items: populatedItems
        };
      })
    );

    res.json({ orders: populatedOrders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/store/categories
// @desc    Get all product categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = [
      { id: 'clothing', name: 'Clothing', description: 'Feminine clothing and apparel' },
      { id: 'lingerie', name: 'Lingerie', description: 'Intimate apparel and undergarments' },
      { id: 'shoes', name: 'Shoes', description: 'Feminine footwear and heels' },
      { id: 'accessories', name: 'Accessories', description: 'Jewelry, bags, and accessories' },
      { id: 'makeup', name: 'Makeup', description: 'Cosmetics and beauty products' },
      { id: 'skincare', name: 'Skincare', description: 'Skincare and beauty treatments' },
      { id: 'toys', name: 'Toys', description: 'Adult toys and accessories' },
      { id: 'books', name: 'Books', description: 'Educational books and guides' },
      { id: 'courses', name: 'Courses', description: 'Online courses and training' },
      { id: 'consultations', name: 'Consultations', description: 'Personal consultations' },
      { id: 'memberships', name: 'Memberships', description: 'Premium memberships' },
      { id: 'digital-content', name: 'Digital Content', description: 'Digital downloads and content' },
      { id: 'other', name: 'Other', description: 'Miscellaneous products' }
    ];

    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 