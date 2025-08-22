# Male Feminization University

A comprehensive platform for male feminization education, community, and resources. Built with modern web technologies to provide a safe, supportive environment for individuals on their feminization journey.

## 🌟 Features

### For Students
- **Expert Classes**: AI-powered personalized lessons from experienced instructors
- **Fashion & Style**: Latest trends in feminine fashion and beauty
- **Makeup Mastery**: Professional makeup application techniques
- **Behavior & Mannerisms**: Posture, voice, and social skills development
- **Community Support**: Connect with like-minded individuals
- **Premium Products**: Access to exclusive resources and products

### For Administrators
- **User Management**: Complete user administration and verification
- **Content Management**: Class and product management system
- **Analytics Dashboard**: Comprehensive statistics and insights
- **System Settings**: Platform configuration and customization

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Zustand** for state management
- **React Router** for navigation
- **Axios** for API communication
- **React Hook Form** for form handling
- **React Hot Toast** for notifications

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose
- **JWT** for authentication
- **Stripe** for payment processing
- **Socket.io** for real-time features
- **OpenAI** for AI-powered features
- **Nodemailer** for email functionality
- **Multer** for file uploads

## 📁 Project Structure

```
male_feminization_university/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── stores/        # State management
│   │   ├── types/         # TypeScript type definitions
│   │   └── utils/         # Utility functions
│   └── public/            # Static assets
├── server/                # Node.js backend
│   ├── routes/            # API route handlers
│   ├── models/            # MongoDB models
│   ├── middleware/        # Express middleware
│   └── utils/             # Utility functions
└── README.md             # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd male_feminization_university
   ```

2. **Install dependencies**
   ```bash
   # Install frontend dependencies
   cd client
   npm install

   # Install backend dependencies
   cd ../server
   npm install
   ```

3. **Environment Setup**
   ```bash
   # Copy environment example files
   cd server
   cp env.example .env
   ```

   Update the `.env` file with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/feminization-university
   JWT_SECRET=your-jwt-secret
   STRIPE_SECRET_KEY=your-stripe-secret-key
   OPENAI_API_KEY=your-openai-api-key
   EMAIL_USER=your-email
   EMAIL_PASS=your-email-password
   CLIENT_URL=http://localhost:3000
   PORT=5000
   ```

4. **Start the development servers**
   ```bash
   # Start backend server (from server directory)
   npm run dev

   # Start frontend server (from client directory)
   npm start
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📱 Pages & Features

### Public Pages
- **Home Page**: Landing page with features and testimonials
- **Classes Page**: Browse available classes
- **Class Detail Page**: Detailed class information and enrollment
- **Store Page**: Product catalog with filtering and search
- **Product Detail Page**: Product information and purchase
- **Community Page**: Social features and user interactions

### Protected Pages
- **Dashboard**: User progress and enrolled classes
- **Profile Page**: User profile management
- **Cart Page**: Shopping cart management
- **Checkout Page**: Payment processing
- **Admin Dashboard**: Administrative controls (admin only)

## 🔐 Authentication & Security

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Rate limiting
- Input validation
- CORS protection
- Helmet security headers

## 💳 Payment Integration

- Stripe payment processing
- Secure checkout flow
- Order management
- Subscription handling
- Dispute resolution

## 🤖 AI Features

- Personalized learning recommendations
- Content generation assistance
- Progress tracking
- Adaptive difficulty adjustment

## 📧 Email System

- Welcome emails
- Password reset
- Order confirmations
- Newsletter subscriptions
- Community notifications

## 🎨 Design System

- Consistent color scheme (pink/purple gradient)
- Modern, inclusive design
- Responsive layout
- Accessibility features
- Dark mode support (planned)

## 🚀 Deployment

### Frontend Deployment
```bash
cd client
npm run build
# Deploy the build folder to your hosting service
```

### Backend Deployment
```bash
cd server
npm start
# Deploy to your preferred hosting service
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔮 Future Enhancements

- [ ] Mobile app development
- [ ] Video conferencing integration
- [ ] Advanced AI features
- [ ] Multi-language support
- [ ] Advanced analytics
- [ ] Community forums
- [ ] Live streaming classes
- [ ] Virtual try-on features

## 🙏 Acknowledgments

- React and the open-source community
- Tailwind CSS for the styling framework
- All contributors and supporters
- The community for feedback and suggestions

---

**Note**: This platform is designed to provide a safe, supportive environment for individuals exploring feminization. We prioritize inclusivity, respect, and privacy in all aspects of the platform. 