import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

const Navigation: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { name: 'Home', path: '/', icon: '🏠' },
    { name: 'Classes', path: '/classes', icon: '📚', requiresAuth: true },
    { name: 'Store', path: '/store', icon: '🛍️' },
    { name: 'Community', path: '/community', icon: '👥' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="hidden md:flex items-center space-x-1">
      {navItems.map((item) => {
        if (item.requiresAuth && !isAuthenticated) return null;
        
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
              isActive(item.path)
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-md'
                : 'text-gray-600 hover:text-pink-500 hover:bg-pink-50'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default Navigation; 