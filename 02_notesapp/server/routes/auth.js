const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const jwt = require('jsonwebtoken');

// Import the User model directly
const User = require('../models/User');

// Import  custom middleware
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

router.post('/register',
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate,
  async (req, res) => {
    try {
      const { name, email, password } = req.body;
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ message: 'Email already registered' });
      
      const user = await User.create({ name, email, password });
      const token = signToken(user._id);
      res.status(201).json({ token, user: user.toSafeObject() });
    } catch (error) {
      res.status(500).json({ message: 'Registration failed' });
    }
  }
);

router.post('/login',
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });
      
      const match = await user.comparePassword(password);
      if (!match) return res.status(401).json({ message: 'Invalid credentials' });
      
      const token = signToken(user._id);
      res.json({ token, user: user.toSafeObject() });
    } catch (error) {
      res.status(500).json({ message: 'Login failed' });
    }
  }
);

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/me', auth,
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('newPassword').optional().isLength({ min: 6 }).withMessage('New password must be 6+ characters'),
  validate,
  async (req, res) => {
    try {
      const { name, currentPassword, newPassword } = req.body;
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      
      if (name) user.name = name;
      if (newPassword) {
        if (!currentPassword) return res.status(400).json({ message: 'Current password required' });
        const match = await user.comparePassword(currentPassword);
        if (!match) return res.status(400).json({ message: 'Current password is incorrect' });
        user.password = newPassword;
      }
      await user.save();
      res.json(user.toSafeObject());
    } catch (error) {
      res.status(500).json({ message: 'Update failed' });
    }
  }
);

module.exports = router;