// authMiddleware.js - Add logging
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  try {
    let token;

    console.log('=== PROTECT MIDDLEWARE ===');
    console.log('Authorization header:', req.headers.authorization);

    // Get token from header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
      console.log('Token extracted (first 20 chars):', token.substring(0, 20) + '...');
    }

    if (!token) {
      console.log('No token found');
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route',
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Decoded token:', decoded);

    // Get user from token
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      console.log('User not found for ID:', decoded.id);
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    console.log('User found:', {
      id: req.user._id,
      email: req.user.email,
      role: req.user.role,
      isActive: req.user.isActive
    });

    if (!req.user.isActive) {
      console.log('User account is deactivated');
      return res.status(401).json({
        success: false,
        message: 'User account is deactivated',
      });
    }

    console.log('=== PROTECT MIDDLEWARE PASSED ===');
    next();
  } catch (error) {
    console.log('Error in protect middleware:', error.message);
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route',
    });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    console.log('=== AUTHORIZE MIDDLEWARE ===');
    console.log('User:', req.user);
    console.log('User role:', req.user?.role);
    console.log('Required roles:', roles);

    if (!req.user) {
      console.log('No user in request');
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    console.log('Checking if', req.user.role, 'is in', roles);
    
    if (!roles.includes(req.user.role)) {
      console.log(`User role ${req.user.role} is NOT authorized. Required: ${roles.join(', ')}`);
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route. Required roles: ${roles.join(', ')}`,
      });
    }

    console.log('=== AUTHORIZE MIDDLEWARE PASSED ===');
    next();
  };
};

// Update last login
export const updateLastLogin = async (userId) => {
  try {
    await User.findByIdAndUpdate(userId, {
      lastLogin: new Date(),
    });
  } catch (error) {
    console.error('Error updating last login:', error);
  }
};