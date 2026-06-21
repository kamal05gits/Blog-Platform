import { body } from 'express-validator';
import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import { canModifyComment } from '../middleware/ownershipMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sanitizeText } from '../utils/sanitize.js';

export const commentRules = [
  body('post').isMongoId(),
  body('content').trim().isLength({ min: 1, max: 1500 }),
  body('parentComment').optional({ values: 'falsy' }).isMongoId()
];

export const updateCommentRules = [
  body('content').optional().trim().isLength({ min: 1, max: 1500 }),
  body('status').optional().isIn(['visible', 'hidden'])
];

const populateComment = (query) => query
  .populate('user', 'name username profileImage role')
  .populate('parentComment', 'content user');

export const getCommentsByPost = asyncHandler(async (req, res) => {
  const comments = await populateComment(
    Comment.find({ post: req.params.postId, status: 'visible' }).sort('createdAt')
  );

  res.json(comments);
});

export const createComment = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.body.post);
  if (!post || post.status !== 'published') {
    res.status(404);
    throw new Error('Published post not found');
  }

  if (req.body.parentComment) {
    const parent = await Comment.findOne({ _id: req.body.parentComment, post: post._id });
    if (!parent) {
      res.status(400);
      throw new Error('Parent comment not found for this post');
    }
  }

  const comment = await Comment.create({
    post: post._id,
    user: req.user._id,
    content: sanitizeText(req.body.content),
    parentComment: req.body.parentComment || null
  });

  res.status(201).json(await populateComment(Comment.findById(comment._id)));
});

export const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  if (!canModifyComment(comment, req.user)) {
    res.status(403);
    throw new Error('You can only modify your own comments');
  }

  if (req.body.content !== undefined) {
    comment.content = sanitizeText(req.body.content);
    comment.editedAt = new Date();
  }

  if (req.body.status !== undefined) {
    if (req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Only admins can moderate comments');
    }
    comment.status = req.body.status;
  }

  await comment.save();
  res.json(await populateComment(Comment.findById(comment._id)));
});

export const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  if (!canModifyComment(comment, req.user)) {
    res.status(403);
    throw new Error('You can only delete your own comments');
  }

  await Comment.deleteMany({ $or: [{ _id: comment._id }, { parentComment: comment._id }] });
  res.json({ message: 'Comment deleted successfully' });
});

export const getAllComments = asyncHandler(async (req, res) => {
  const comments = await populateComment(Comment.find().sort('-createdAt')).populate('post', 'title slug');
  res.json(comments);
});
