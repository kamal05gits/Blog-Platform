import express from 'express';
import {
  createPost,
  deletePost,
  getPost,
  getPosts,
  postRules,
  updatePost
} from '../controllers/postController.js';
import { authorize, optionalAuth, protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = express.Router();

router.get('/', optionalAuth, getPosts);
router.get('/:identifier', optionalAuth, getPost);
router.post('/', protect, authorize('admin', 'author'), postRules, validateRequest, createPost);
router.put('/:id', protect, authorize('admin', 'author'), postRules, validateRequest, updatePost);
router.delete('/:id', protect, authorize('admin', 'author'), deletePost);

export default router;
