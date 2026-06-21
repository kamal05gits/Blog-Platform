import express from 'express';
import {
  commentRules,
  createComment,
  deleteComment,
  getAllComments,
  getCommentsByPost,
  updateComment,
  updateCommentRules
} from '../controllers/commentController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = express.Router();

router.get('/', protect, authorize('admin'), getAllComments);
router.get('/post/:postId', getCommentsByPost);
router.post('/', protect, commentRules, validateRequest, createComment);
router.put('/:id', protect, updateCommentRules, validateRequest, updateComment);
router.delete('/:id', protect, deleteComment);

export default router;
