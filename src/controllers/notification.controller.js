const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send order confirmation email
exports.sendOrderConfirmation = async (order, user) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Order Confirmation - Flipkart Clone',
      html: `
        <h1>Order Confirmed!</h1>
        <p>Dear ${user.name},</p>
        <p>Your order #${order.id} has been placed successfully.</p>
        <p>Total Amount: $${order.totalAmount}</p>
        <p>Status: ${order.status}</p>
        <p>Thank you for shopping with us!</p>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Email send error:', err);
  }
};

// Send order status update email
exports.sendOrderStatusUpdate = async (order, user) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: `Order Status Update - Flipkart Clone`,
      html: `
        <h1>Order Status Updated</h1>
        <p>Dear ${user.name},</p>
        <p>Your order #${order.id} status has been updated to: ${order.status}</p>
        <p>Thank you for shopping with us!</p>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Email send error:', err);
  }
};

// Send welcome email to new user
exports.sendWelcomeEmail = async (user) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Welcome to Flipkart Clone',
      html: `
        <h1>Welcome ${user.name}!</h1>
        <p>Thank you for registering with Flipkart Clone.</p>
        <p>Start shopping now!</p>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Email send error:', err);
  }
};

// Send password reset email
exports.sendPasswordResetEmail = async (user, resetToken) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Password Reset - Flipkart Clone',
      html: `
        <h1>Password Reset</h1>
        <p>Dear ${user.name},</p>
        <p>Click the link below to reset your password:</p>
        <a href="${process.env.FRONTEND_URL}/reset-password?token=${resetToken}">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Email send error:', err);
  }
};