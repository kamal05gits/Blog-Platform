import express from 'express';
import {
  categoryRules,
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory
} from '../controllers/categoryController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = express.Router();

router.get('/', getCategories);
router.post('/', protect, authorize('admin'), categoryRules, validateRequest, createCategory);
router.put('/:id', protect, authorize('admin'), categoryRules, validateRequest, updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

export default router;
