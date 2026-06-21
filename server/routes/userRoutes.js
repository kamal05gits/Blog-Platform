import express from 'express';
import {
  getAuthorProfile,
  getUser,
  getUsers,
  updateUser,
  updateUserRules
} from '../controllers/userController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = express.Router();

router.get('/authors/:username', getAuthorProfile);
router.get('/', protect, authorize('admin'), getUsers);
router.get('/:id', protect, getUser);
router.put('/:id', protect, authorize('admin'), updateUserRules, validateRequest, updateUser);

export default router;
