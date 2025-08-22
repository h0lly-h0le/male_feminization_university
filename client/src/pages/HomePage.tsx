import React from 'react';
import { Link } from 'react-router-dom';

const HomePage: React.FC = () => {
  const features = [
    {
      icon: '🎓',
      title: 'Expert Classes',
      description: 'Learn from experienced instructors with AI-powered personalized lessons'
    },
    {
      icon: '👗',
      title: 'Fashion & Style',
      description: 'Discover the latest trends in feminine fashion and beauty'
    },
    {
      icon: '💄',
      title: 'Makeup Mastery',
      description: 'Master the art of makeup application and beauty techniques'
    },
    {
      icon: '🎭',
      title: 'Behavior & Mannerisms',
      description: 'Develop feminine posture, voice, and social skills'
    },
    {
      icon: '👥',
      title: 'Community Support',
      description: 'Connect with like-minded individuals in a safe, supportive environment'
    },
    {
      icon: '🛍️',
      title: 'Premium Products',
      description: 'Access exclusive products and resources for your journey'
    }
  ];

  const testimonials = [
    {
      name: 'Alex',
      avatar: '/avatars/alex.jpg',
      text: 'This platform has completely transformed my journey. The classes are amazing!',
      rating: 5
    },
    {
      name: 'Sam',
      avatar: '/avatars/sam.jpg',
      text: 'The community here is so supportive and the instructors are incredibly knowledgeable.',
      rating: 5
    },
    {
      name: 'Jordan',
      avatar: '/avatars/jordan.jpg',
      text: 'I\'ve learned so much about myself and my femininity. Highly recommended!',
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-pink-100 via-purple-100 to-indigo-100 py-20">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-200/20 to-purple-200/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Male Feminization
              </span>
              <br />
              <span className="text-gray-800">University</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Your premier destination for male feminization education, community, and resources. 
              Embark on your journey to femininity with expert guidance and support. ✨
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-4 rounded-full text-lg font-semibold hover:from-pink-600 hover:to-purple-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Start Your Journey ✨
              </Link>
              <Link
                to="/classes"
                className="border-2 border-pink-500 text-pink-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-pink-500 hover:text-white transition-all duration-200"
              >
                Explore Classes 📚
              </Link>
            </div>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mt-16">
            <div className="text-center">
              <div className="text-4xl font-bold text-pink-600 mb-2">500+</div>
              <div className="text-gray-600">Happy Students</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600 mb-2">50+</div>
              <div className="text-gray-600">Expert Classes</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-indigo-600 mb-2">24/7</div>
              <div className="text-gray-600">Community Support</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-pink-600 mb-2">100%</div>
              <div className="text-gray-600">Safe & Secure</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need for Your Journey
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From beginner basics to advanced techniques, we provide comprehensive resources 
              to help you embrace your femininity with confidence and grace.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-pink-50 to-purple-50 p-8 rounded-2xl border border-pink-200 hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              What Our Students Say
            </h2>
            <p className="text-xl text-gray-600">
              Join thousands of satisfied students who have transformed their lives with us.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-2xl shadow-lg border border-pink-200"
              >
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full border-2 border-pink-200"
                  />
                  <div className="ml-4">
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <div className="flex text-yellow-400">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <span key={i}>⭐</span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 italic">"{testimonial.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-pink-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Begin Your Transformation?
          </h2>
          <p className="text-xl mb-8 text-pink-100">
            Join our community today and take the first step towards embracing your true self. 
            Your journey to femininity starts here! ✨
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="bg-white text-pink-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-gray-100 transition-all duration-200 shadow-lg"
            >
              Get Started Now
            </Link>
            <Link
              to="/classes"
              className="border-2 border-white text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-white hover:text-pink-600 transition-all duration-200"
            >
              Browse Classes
            </Link>
          </div>
        </div>
      </section>

      {/* Age Warning */}
      <div className="bg-yellow-50 border-t border-yellow-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-yellow-800 text-sm">
            ⚠️ This website contains adult content and is intended for individuals 18 years or older. 
            By accessing this site, you confirm that you are of legal age.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage; 