import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  TrashIcon, 
  ShoppingBagIcon,
  ArrowLeftIcon,
  TruckIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore';
import { CartItem } from '../types';
import axios from 'axios';

const CartPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await axios.get('/api/store/cart');
      setCartItems(response.data.data.items || []);
    } catch (error) {
      toast.error('Failed to load cart');
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity < 1) return;
    
    setIsUpdating(true);
    try {
      await axios.put('/api/store/cart/update', { productId, quantity });
      await fetchCart(); // Refresh cart data
      toast.success('Cart updated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update cart');
    } finally {
      setIsUpdating(false);
    }
  };

  const removeItem = async (productId: string) => {
    try {
      await axios.delete(`/api/store/cart/remove/${productId}`);
      await fetchCart(); // Refresh cart data
      toast.success('Item removed from cart');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete('/api/store/cart/clear');
      setCartItems([]);
      toast.success('Cart cleared');
    } catch (error: any) {
      toast.error('Failed to clear cart');
    }
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.product.salePrice || item.product.price;
      return total + (price * item.quantity);
    }, 0);
  };

  const calculateShipping = () => {
    const subtotal = calculateSubtotal();
    return subtotal >= 50 ? 0 : 5.99; // Free shipping over $50
  };

  const calculateTax = () => {
    const subtotal = calculateSubtotal();
    return subtotal * 0.08; // 8% tax rate
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateShipping() + calculateTax();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading cart...</p>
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
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <Link
                  to="/store"
                  className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
                >
                  <ArrowLeftIcon className="w-5 h-5" />
                  <span>Continue Shopping</span>
                </Link>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
            </div>

            {cartItems.length === 0 ? (
              /* Empty Cart */
              <div className="text-center py-16">
                <div className="text-6xl mb-6">🛒</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
                <p className="text-gray-600 mb-8">
                  Looks like you haven't added any items to your cart yet.
                </p>
                <Link
                  to="/store"
                  className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  <ShoppingBagIcon className="w-5 h-5 mr-2" />
                  Start Shopping
                </Link>
              </div>
            ) : (
              /* Cart Items */
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cart Items List */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">
                        Cart Items ({cartItems.length})
                      </h2>
                      <button
                        onClick={clearCart}
                        className="text-red-600 hover:text-red-700 text-sm font-medium"
                      >
                        Clear Cart
                      </button>
                    </div>

                    <div className="space-y-6">
                      {cartItems.map((item, index) => (
                        <motion.div
                          key={item.product._id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.1 }}
                          className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg"
                        >
                          {/* Product Image */}
                          <div className="flex-shrink-0">
                            <img
                              src={item.product.thumbnail}
                              alt={item.product.name}
                              className="w-20 h-20 object-cover rounded-lg"
                            />
                          </div>

                          {/* Product Info */}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 mb-1">
                              {item.product.name}
                            </h3>
                            <p className="text-sm text-gray-500 mb-2 line-clamp-2">
                              {item.product.description}
                            </p>
                            <div className="flex items-center space-x-4">
                              <span className="text-sm text-gray-500">
                                Stock: {item.product.stockQuantity}
                              </span>
                              {!item.product.inStock && (
                                <span className="text-sm text-red-500 font-medium">
                                  Out of Stock
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Price */}
                          <div className="text-right">
                            <div className="mb-2">
                              {item.product.salePrice ? (
                                <div>
                                  <span className="text-lg font-bold text-gray-900">
                                    ${item.product.salePrice}
                                  </span>
                                  <span className="text-sm text-gray-500 line-through ml-2">
                                    ${item.product.price}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-lg font-bold text-gray-900">
                                  ${item.product.price}
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-gray-500">
                              Total: ${((item.product.salePrice || item.product.price) * item.quantity).toFixed(2)}
                            </div>
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                              disabled={isUpdating || item.quantity <= 1}
                              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              -
                            </button>
                            <span className="w-12 text-center font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                              disabled={isUpdating || !item.product.inStock || item.quantity >= item.product.stockQuantity}
                              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              +
                            </button>
                          </div>

                          {/* Remove Button */}
                          <button
                            onClick={() => removeItem(item.product._id)}
                            className="text-red-600 hover:text-red-700 p-2"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h2>

                    {/* Summary Details */}
                    <div className="space-y-4 mb-6">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subtotal</span>
                        <span className="font-medium">${calculateSubtotal().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Shipping</span>
                        <span className="font-medium">
                          {calculateShipping() === 0 ? 'Free' : `$${calculateShipping().toFixed(2)}`}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tax</span>
                        <span className="font-medium">${calculateTax().toFixed(2)}</span>
                      </div>
                      <div className="border-t border-gray-200 pt-4">
                        <div className="flex justify-between">
                          <span className="text-lg font-semibold text-gray-900">Total</span>
                          <span className="text-lg font-bold text-gray-900">
                            ${calculateTotal().toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Shipping Info */}
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                      <div className="flex items-center space-x-2 mb-2">
                        <TruckIcon className="w-5 h-5 text-green-500" />
                        <span className="font-medium text-gray-900">Free Shipping</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Orders over $50 ship free. Standard delivery 3-5 business days.
                      </p>
                    </div>

                    {/* Security Info */}
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                      <div className="flex items-center space-x-2 mb-2">
                        <ShieldCheckIcon className="w-5 h-5 text-green-500" />
                        <span className="font-medium text-gray-900">Secure Checkout</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Your payment information is encrypted and secure.
                      </p>
                    </div>

                    {/* Checkout Button */}
                    <Link
                      to="/checkout"
                      className="w-full bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-primary-700 hover:to-secondary-700 transition-all duration-200 text-center block"
                    >
                      Proceed to Checkout
                    </Link>

                    {/* Continue Shopping */}
                    <Link
                      to="/store"
                      className="w-full border-2 border-primary-600 text-primary-600 py-3 px-6 rounded-lg font-semibold hover:bg-primary-50 transition-colors text-center block mt-4"
                    >
                      Continue Shopping
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default CartPage; 