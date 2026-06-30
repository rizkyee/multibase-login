import { Router } from 'express';
import { 
  register, 
  login, 
  refresh, 
  logout, 
  getProfile, 
  updateProfile 
} from './auth.controller.js';
import { verifyToken } from '../../core/middleware/auth.middleware.js';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);

// Protected routes (user must be logged in)
router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, updateProfile);

export default router;
