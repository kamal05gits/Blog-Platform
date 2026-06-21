import express from 'express';
import {
  changePassword,
  changePasswordRules,
  getProfile,
  login,
  loginRules,
  register,
  registerRules,
  updateProfile,
  updateProfileRules
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = express.Router();

router.post('/register', registerRules, validateRequest, register);
router.post('/login', loginRules, validateRequest, login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfileRules, validateRequest, updateProfile);
router.put('/change-password', protect, changePasswordRules, validateRequest, changePassword);

export default router;
