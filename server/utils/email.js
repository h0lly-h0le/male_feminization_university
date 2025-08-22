const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Email templates
const emailTemplates = {
  'email-verification': {
    subject: 'Welcome to Male Feminization University - Verify Your Email',
    html: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Welcome to Male Feminization University</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ff69b4, #ff1493); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #ff1493; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Male Feminization University</h1>
            <p>Your journey to self-discovery begins here</p>
          </div>
          <div class="content">
            <h2>Hello ${data.username}!</h2>
            <p>Welcome to Male Feminization University! We're excited to have you join our community of learners and explorers.</p>
            <p>To complete your registration and start your journey, please verify your email address by clicking the button below:</p>
            <div style="text-align: center;">
              <a href="${data.verificationUrl}" class="button">Verify Email Address</a>
            </div>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #666;">${data.verificationUrl}</p>
            <p>This link will expire in 24 hours for your security.</p>
            <p>Once verified, you'll have access to:</p>
            <ul>
              <li>Educational classes and courses</li>
              <li>Community forums and support</li>
              <li>Personalized learning paths</li>
              <li>Exclusive content and resources</li>
            </ul>
            <p>If you didn't create an account with us, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>© 2024 Male Feminization University. All rights reserved.</p>
            <p>This email was sent to you because you registered for an account.</p>
          </div>
        </div>
      </body>
      </html>
    `
  },
  'password-reset': {
    subject: 'Password Reset - Male Feminization University',
    html: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ff69b4, #ff1493); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #ff1493; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
            <p>Male Feminization University</p>
          </div>
          <div class="content">
            <h2>Hello ${data.username}!</h2>
            <p>We received a request to reset your password for your Male Feminization University account.</p>
            <p>Click the button below to create a new password:</p>
            <div style="text-align: center;">
              <a href="${data.resetUrl}" class="button">Reset Password</a>
            </div>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #666;">${data.resetUrl}</p>
            <p>This link will expire in 1 hour for your security.</p>
            <p>If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>
            <p>For security reasons, this link can only be used once.</p>
          </div>
          <div class="footer">
            <p>© 2024 Male Feminization University. All rights reserved.</p>
            <p>This email was sent to you because you requested a password reset.</p>
          </div>
        </div>
      </body>
      </html>
    `
  },
  'welcome': {
    subject: 'Welcome to Male Feminization University!',
    html: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Welcome!</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ff69b4, #ff1493); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #ff1493; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Male Feminization University!</h1>
            <p>Your journey begins now</p>
          </div>
          <div class="content">
            <h2>Hello ${data.username}!</h2>
            <p>Congratulations! Your email has been verified and your account is now active.</p>
            <p>You're now ready to explore our comprehensive platform designed to help you on your feminization journey.</p>
            <div style="text-align: center;">
              <a href="${process.env.CLIENT_URL}/dashboard" class="button">Start Your Journey</a>
            </div>
            <h3>What's Next?</h3>
            <ul>
              <li><strong>Complete Your Profile:</strong> Add your interests, goals, and preferences</li>
              <li><strong>Browse Classes:</strong> Explore our educational content across all difficulty levels</li>
              <li><strong>Join the Community:</strong> Connect with like-minded individuals in our forums</li>
              <li><strong>Visit the Store:</strong> Discover products to enhance your journey</li>
            </ul>
            <h3>Recommended for Beginners</h3>
            <ul>
              <li>Beginner Basics Course</li>
              <li>Introduction to Crossdressing</li>
              <li>Basic Makeup Techniques</li>
              <li>Building Confidence</li>
            </ul>
            <p>Remember, this is a safe and supportive environment. Take your time, ask questions, and enjoy your journey of self-discovery.</p>
          </div>
          <div class="footer">
            <p>© 2024 Male Feminization University. All rights reserved.</p>
            <p>Need help? Contact us at support@feminizationuniversity.com</p>
          </div>
        </div>
      </body>
      </html>
    `
  },
  'class-enrollment': {
    subject: 'Class Enrollment Confirmation',
    html: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Class Enrollment</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ff69b4, #ff1493); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #ff1493; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Class Enrollment Confirmation</h1>
            <p>You're all set!</p>
          </div>
          <div class="content">
            <h2>Hello ${data.username}!</h2>
            <p>You have successfully enrolled in <strong>${data.classTitle}</strong>.</p>
            <div style="text-align: center;">
              <a href="${data.classUrl}" class="button">Start Learning</a>
            </div>
            <h3>Class Details:</h3>
            <ul>
              <li><strong>Title:</strong> ${data.classTitle}</li>
              <li><strong>Instructor:</strong> ${data.instructor}</li>
              <li><strong>Duration:</strong> ${data.duration} minutes</li>
              <li><strong>Lessons:</strong> ${data.lessonCount}</li>
            </ul>
            <p>You can access this class anytime from your dashboard. Take your time and enjoy the learning process!</p>
          </div>
          <div class="footer">
            <p>© 2024 Male Feminization University. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  },
  'order-confirmation': {
    subject: 'Order Confirmation - Male Feminization University',
    html: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Order Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ff69b4, #ff1493); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .order-item { background: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #ff1493; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Confirmation</h1>
            <p>Thank you for your purchase!</p>
          </div>
          <div class="content">
            <h2>Hello ${data.username}!</h2>
            <p>Thank you for your order. Here are your order details:</p>
            <div class="order-item">
              <h3>Order #${data.orderId}</h3>
              <p><strong>Date:</strong> ${data.orderDate}</p>
              <p><strong>Total:</strong> $${data.total}</p>
            </div>
            <h3>Items Ordered:</h3>
            ${data.items.map(item => `
              <div class="order-item">
                <h4>${item.name}</h4>
                <p>Quantity: ${item.quantity}</p>
                <p>Price: $${item.price}</p>
              </div>
            `).join('')}
            <p>Your order will be processed and shipped soon. You'll receive tracking information once it's on its way.</p>
            <p>If you have any questions about your order, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>© 2024 Male Feminization University. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }
};

// Send email function
const sendEmail = async ({ to, subject, template, data }) => {
  try {
    if (!emailTemplates[template]) {
      throw new Error(`Email template '${template}' not found`);
    }

    const templateData = emailTemplates[template];
    const html = templateData.html(data);

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@feminizationuniversity.com',
      to: to,
      subject: subject || templateData.subject,
      html: html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
};

// Send welcome email
const sendWelcomeEmail = async (user) => {
  try {
    await sendEmail({
      to: user.email,
      template: 'welcome',
      data: {
        username: user.username
      }
    });
  } catch (error) {
    console.error('Welcome email failed:', error);
  }
};

// Send class enrollment email
const sendEnrollmentEmail = async (user, classData) => {
  try {
    await sendEmail({
      to: user.email,
      template: 'class-enrollment',
      data: {
        username: user.username,
        classTitle: classData.title,
        instructor: classData.instructor,
        duration: classData.estimatedDuration,
        lessonCount: classData.totalLessons,
        classUrl: `${process.env.CLIENT_URL}/classes/${classData._id}`
      }
    });
  } catch (error) {
    console.error('Enrollment email failed:', error);
  }
};

// Send order confirmation email
const sendOrderConfirmationEmail = async (user, orderData) => {
  try {
    await sendEmail({
      to: user.email,
      template: 'order-confirmation',
      data: {
        username: user.username,
        orderId: orderData.orderId,
        orderDate: orderData.createdAt.toLocaleDateString(),
        total: orderData.total,
        items: orderData.items
      }
    });
  } catch (error) {
    console.error('Order confirmation email failed:', error);
  }
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendEnrollmentEmail,
  sendOrderConfirmationEmail
}; 