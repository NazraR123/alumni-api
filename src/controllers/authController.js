const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Profile = require('../models/Profile');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/emailSender');

// ── REGISTER ──────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check university email domain
    if (!email.endsWith('@iit.ac.lk') && !email.endsWith('@eastminster.ac.uk')) {
      return res.status(400).json({ error: 'Must use a university email address' });
    }

    // 2. Check if already registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // 3. Check password strength
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters with uppercase, lowercase, number and special character'
      });
    }

    // 4. Hash the password - never store plain text!
    const hashedPassword = await bcrypt.hash(password, 12);

    // 5. Generate secure random verification token
    const verifyToken = crypto.randomBytes(32).toString('hex');
    const verifyTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // 6. Save user to database
    const user = await User.create({
      email,
      password: hashedPassword,
      verifyToken,
      verifyTokenExpiry
    });

    // 7. Create empty profile for this user
    await Profile.create({ user: user._id });

    // 8. Try to send verification email
    // If email fails, we still register but show the token for manual testing
    try {
      await sendVerificationEmail(email, verifyToken);
      res.status(201).json({
        message: 'Registration successful! Please check your email to verify your account.'
      });
    } catch (emailError) {
      // Email sending failed - for development, auto verify and return token
      console.warn('Email sending failed, auto-verifying for development:', emailError.message);
      user.isVerified = true;
      await user.save();
      res.status(201).json({
        message: 'Registration successful! Email service not configured, account auto-verified for development.',
        verifyToken // shown only when email fails, remove in production
      });
    }

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

// ── VERIFY EMAIL ──────────────────────────────────────────────
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    // Find user with matching token that hasnt expired
    const user = await User.findOne({
      verifyToken: token,
      verifyTokenExpiry: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired verification link' });
    }

    // Mark verified and clear token (single use only!)
    user.isVerified = true;
    user.verifyToken = undefined;
    user.verifyTokenExpiry = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully! You can now log in.' });

  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ error: 'Server error during email verification' });
  }
};

// ── LOGIN ─────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    // Same error for wrong email or wrong password (security best practice)
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Block unverified users
    if (!user.isVerified) {
      return res.status(401).json({ error: 'Please verify your email before logging in' });
    }

    // Compare password with stored hash
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token - expires in 7 days
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
};

// ── FORGOT PASSWORD ───────────────────────────────────────────
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    // Always same message - dont reveal if email exists
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    try {
      await sendPasswordResetEmail(email, resetToken);
      res.json({ message: 'If that email exists, a reset link has been sent.' });
    } catch (emailError) {
      console.warn('Email sending failed:', emailError.message);
      res.json({
        message: 'If that email exists, a reset link has been sent.',
        resetToken // shown only when email fails, remove in production
      });
    }

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// ── RESET PASSWORD ────────────────────────────────────────────
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // Find user with valid unexpired token
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    // Validate new password strength
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({ error: 'Password too weak' });
    }

    // Hash new password and clear token (single use!)
    user.password = await bcrypt.hash(newPassword, 12);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ message: 'Password reset successful! You can now log in.' });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { register, verifyEmail, login, forgotPassword, resetPassword };