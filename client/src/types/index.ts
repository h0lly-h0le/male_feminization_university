export interface User {
  _id: string;
  username: string;
  email: string;
  profile: {
    displayName?: string;
    avatar?: string;
    bio?: string;
    age?: number;
    location?: string;
    pronouns: 'he/him' | 'she/her' | 'they/them' | 'he/they' | 'she/they' | 'other';
    experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
    interests: string[];
    goals: string[];
    isPublic: boolean;
  };
  preferences: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    adultContent: boolean;
    explicitContent: boolean;
  };
  subscription: {
    plan: 'free' | 'basic' | 'premium' | 'vip';
    startDate?: Date;
    endDate?: Date;
  };
  progress: {
    classesCompleted: Array<{
      classId: string;
      completedAt: Date;
      score?: number;
    }>;
    totalClassesCompleted: number;
    totalTimeSpent: number;
    achievements: string[];
  };
  social: {
    followers: string[];
    following: string[];
    isVerified: boolean;
    posts?: string[];
  };
  isAdmin: boolean;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Class {
  _id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // in minutes
  lessons: Array<{
    title: string;
    content: string;
    duration: number;
    videoUrl?: string;
    attachments?: string[];
  }>;
  instructor: {
    name: string;
    avatar: string;
    bio: string;
  };
  thumbnail: string;
  tags: string[];
  price: number;
  isPremium: boolean;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  enrolledCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  salePrice?: number;
  images: string[];
  thumbnail: string;
  tags: string[];
  inStock: boolean;
  stockQuantity: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  _id: string;
  user: string;
  items: Array<{
    product: Product;
    quantity: number;
    price: number;
  }>;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: {
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  paymentStatus: 'pending' | 'paid' | 'failed';
  stripePaymentIntentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
} 